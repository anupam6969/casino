const express = require("express");
const prisma = require("../lib/prisma");
const Decimal = require("../lib/decimal");
const { effectiveOutcome } = require("../lib/screening");
const authMiddleware = require("../middleware/authMiddleware");
const { limitLocation, allowLocation } = require("../middleware/location");

const router = express.Router();
const blockMessages = {
  verification_disabled: "Redemptions are unavailable while identity verification is disabled.",
  verification_failed: "Identity verification failed. Contact support for help.",
  verify_first: "Verify your identity before requesting a redemption.",
};
const publicFields = { id: true, amount: true, status: true, blockReason: true, createdAt: true, updatedAt: true };

router.use(authMiddleware, async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (typeof req.user?.userId !== "string" || !req.user.userId) {
    return res.status(401).json({ error: "Authentication required." });
  }
  try {
    const account = await prisma.user.findUnique({ where: { id: req.user.userId }, select: { id: true } });
    if (!account) return res.status(401).json({ error: "Authentication required." });
    req.redemptionAccount = account;
    next();
  } catch {
    return res.status(500).json({ error: "Unable to load redemption permissions." });
  }
});

function toPlayerRequest(request) {
  return {
    id: request.id,
    amount: String(request.amount),
    status: request.status,
    blockReason: request.blockReason,
    message: blockMessages[request.blockReason] ?? null,
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
  };
}

router.get("/", async (req, res) => {
  try {
    const requests = await prisma.redemptionRequest.findMany({
      where: { userId: req.redemptionAccount.id },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 50,
      select: publicFields,
    });
    return res.json({ requests: requests.map(toPlayerRequest) });
  } catch {
    return res.status(500).json({ error: "Unable to load redemption requests." });
  }
});

function verificationGate(outcome, enabled) {
  // Fail closed when EVS is disabled, even for players with a stored Pass.
  if (!enabled) return { status: "BLOCKED", blockReason: "verification_disabled" };
  if (outcome === "P") return { status: "ELIGIBILITY_CHECK" };
  if (outcome === "R") return { status: "STAFF_REVIEW" };
  if (outcome === "F") return { status: "BLOCKED", blockReason: "verification_failed" };
  return { status: "BLOCKED", blockReason: "verify_first" };
}

router.post("/", limitLocation, async (req, res) => {
  const amount = req.body?.amount;
  if (typeof amount !== "string" || !/^\d{1,12}(?:\.\d{1,8})?$/.test(amount) || !new Decimal(amount).gt(0)) {
    return res.status(400).json({ error: "Enter a positive Sweeps Coins amount with at most eight decimal places." });
  }
  const idempotencyKey = req.get("Idempotency-Key");
  if (!idempotencyKey || !/^[a-zA-Z0-9_-]{16,128}$/.test(idempotencyKey)) {
    return res.status(400).json({ error: "A valid Idempotency-Key is required." });
  }
  const userId = req.redemptionAccount.id;
  const enabled = process.env.EVS_VERIFICATION_ENABLED === "true";
  const where = { userId_idempotencyKey: { userId, idempotencyKey } };

  function replay(existing) {
    if (!new Decimal(amount).eq(String(existing.amount))) {
      return res.status(409).json({ error: "This submission key was already used for a different amount." });
    }
    if (!enabled && existing.status !== "BLOCKED") {
      return res.status(503).json({ error: blockMessages.verification_disabled });
    }
    return res.status(existing.status === "BLOCKED" ? 422 : 200).json(toPlayerRequest(existing));
  }

  try {
    const existing = await prisma.redemptionRequest.findUnique({ where });
    if (existing) return replay(existing);
    if (enabled && !(await allowLocation(req, res, "redemption"))) return;

    const request = await prisma.$transaction(async (tx) => {
      const verification = await tx.identityVerification.findFirst({
        where: { userId },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: { id: true, outcome: true, watchStatus: true, pepStatus: true },
      });
      const result = effectiveOutcome(verification);
      const outcome = ["P", "R", "F"].includes(result) ? result : "pending";
      const gate = verificationGate(outcome, enabled);
      return tx.redemptionRequest.create({
        data: {
          userId, amount, idempotencyKey, ...gate,
          verificationOutcomeSnapshot: outcome,
          verificationId: verification?.id,
          auditEvents: { create: { actorUserId: userId, toStatus: gate.status } },
        },
      });
    }, { isolationLevel: "Serializable" });
    return res.status(request.status === "BLOCKED" ? 422 : 201).json(toPlayerRequest(request));
  } catch (error) {
    if (error.code === "P2002") {
      const existing = await prisma.redemptionRequest.findUnique({ where }).catch(() => null);
      if (existing) return replay(existing);
    }
    return res.status(500).json({ error: "Unable to submit the redemption request." });
  }
});

module.exports = router;
