const { screening, effectiveOutcome } = require("../lib/screening");
const express = require("express");
const { createHash, timingSafeEqual } = require("node:crypto");
const prisma = require("../lib/prisma");
const router = express.Router();

function digest(value) {
  return createHash("sha256").update(value).digest();
}

function authenticate(req, res, next) {
  res.set("Cache-Control", "no-store");
  const { EVS_WEBHOOK_USERNAME: username, EVS_WEBHOOK_PASSWORD: password } = process.env;
  if (process.env.EVS_VERIFICATION_ENABLED !== "true" || process.env.EVS_WEBHOOK_ENABLED !== "true" ||
      !username?.trim() || !password?.trim()) return res.sendStatus(503);
  const expected = Buffer.from(username + ":" + password).toString("base64");
  const supplied = /^Basic +([\w+/]+=*)$/i.exec(req.get("Authorization") || "")?.[1];
  if (!supplied || !timingSafeEqual(digest(expected), digest(supplied))) return res.sendStatus(401);
  next();
}

async function applyAdjustment(tx, id, transactionId, outcome, adjustedAt, data) {
  const attempt = await tx.identityVerification.findUnique({
    where: { id },
    include: { adjustments: { orderBy: { adjustedAt: "desc" }, take: 1 } },
  });
  if (!attempt) return 404;
  if (!attempt.transactionId) return 503;
  if (attempt.transactionId !== transactionId) return 409;
  const last = attempt.adjustments[0];
  if (last && last.adjustedAt >= adjustedAt) {
    return +last.adjustedAt === +adjustedAt && last.outcome !== outcome ? 409 : 200;
  }
  const latest = await tx.identityVerification.findFirst({
    where: { userId: attempt.userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true },
  });
  // Never let a superseded attempt release a hold.
  if (latest?.id !== id) return 200;
  // A workflow override alone cannot clear a screening alert.
  const checks = screening(data);
  for (const [key, field] of [["watchStatus", "assureWatch"], ["pepStatus", "pep"]]) {
    if (attempt[key] === "match" || !Object.hasOwn(data, field)) checks[key] = attempt[key] ?? "unknown";
  }
  const effective = effectiveOutcome({ outcome, ...checks });
  await tx.identityVerification.update({
    where: { id },
    data: { outcome, ...checks, adjustments: { create: { previousOutcome: attempt.outcome, outcome, adjustedAt } } },
  });
  // Preserve the original snapshot. A later reversal can stop an in-flight check.
  const status = { P: "ELIGIBILITY_CHECK", R: "STAFF_REVIEW", F: "BLOCKED", pending: "STAFF_REVIEW" }[effective];
  const active = await tx.redemptionRequest.findMany({
    where: { verificationId: id, userId: attempt.userId,
      status: { in: effective === "P" ? ["STAFF_REVIEW"] : ["STAFF_REVIEW", "ELIGIBILITY_CHECK", "APPROVED"] } },
    select: { id: true, status: true },
  });
  for (const item of active) {
    if (item.status === status) continue;
    await tx.redemptionRequest.update({
      where: { id: item.id, status: item.status },
      data: { status, blockReason: outcome === "F" ? "verification_failed" : null,
        auditEvents: { create: { actorUserId: "system:evs", fromStatus: item.status, toStatus: status } } },
    });
  }
  return 200;
}

router.post("/", authenticate, express.json({ limit: "1mb" }), async (req, res) => {
  const { meta, data, errors } = req.body || {};
  const id = meta?.customerReference;
  const adjustment = data?.workflowOutcomeAdjustment;
  const outcome = adjustment?.adjustedWorkflowOutcome?.code;
  const time = adjustment?.timeAdjusted;
  // EVS also sends offset-free wall times. Use a fixed ordering key so
  // the server's local timezone cannot change replay detection.
  const match = typeof time === "string" &&
    /^(\d{4}-\d\d-\d\d)T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(Z|[+-]\d\d:\d\d)?$/.exec(time);
  if (!match || new Date(match[1] + "T00:00:00Z").toJSON()?.slice(0, 10) !== match[1]) {
    return res.sendStatus(400);
  }
  const adjustedAt = new Date(match[3] ? time : time + "Z");
  if (errors?.length || typeof id !== "string" || !id || id.length > 128 ||
      !Number.isSafeInteger(meta?.transactionId) || meta.transactionId <= 0 ||
      !["P", "R", "F"].includes(outcome) || !Number.isFinite(adjustedAt.getTime())) return res.sendStatus(400);
  try {
    const code = await prisma.$transaction(
      tx => applyAdjustment(tx, id, String(meta.transactionId), outcome, adjustedAt, data),
      { isolationLevel: "Serializable", maxWait: 750, timeout: 3500 },
    );
    return res.sendStatus(code);
  } catch {
    return res.sendStatus(503);
  }
});

// Parser errors may contain the full identity payload. Never forward them to logs.
router.use((err, req, res, next) => res.sendStatus(err.status === 413 ? 413 : 400));
module.exports = router;
