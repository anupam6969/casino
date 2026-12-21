const express = require("express");
const rateLimit = require("express-rate-limit");
const prisma = require("../lib/prisma");
const { verifyIdentity } = require("../lib/assureId");
const { effectiveOutcome } = require("../lib/screening");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
const limitVerification = rateLimit({ windowMs: 15 * 60 * 1_000, max: 5, standardHeaders: true, legacyHeaders: false });

router.use(authMiddleware, (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (process.env.EVS_VERIFICATION_ENABLED !== "true") {
    return res.status(503).json({ error: "Identity verification is unavailable." });
  }
  const userId = req.user?.userId;
  if (typeof userId !== "string" || !userId) {
    return res.status(401).json({ error: "Authentication required." });
  }
  next();
});

async function latestVerification(userId) {
  const row = await prisma.identityVerification.findFirst({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, outcome: true, watchStatus: true, pepStatus: true },
  });
  return row && { id: row.id, outcome: effectiveOutcome(row) };
}

router.get("/status", async (req, res) => {
  try {
    const latest = await latestVerification(req.user.userId);
    return res.json(latest || { outcome: "unverified" });
  } catch {
    return res.status(500).json({ error: "Unable to read identity verification." });
  }
});

router.post("/verify", limitVerification, async (req, res) => {
  if (!["production", "staging"].includes(process.env.NODE_ENV)) {
    return res.status(503).json({ error: "Live identity verification is unavailable in this environment." });
  }
  const { userId } = req.user;
  const acceptedFields = ["firstName", "lastName", "street", "city", "state", "zipCode", "dateOfBirth"];
  const identity = {};
  for (const field of acceptedFields) {
    const value = req.body?.[field];
    if (typeof value !== "string" || !value.trim() || value.trim().length > 120) {
      return res.status(400).json({ error: `Provide a valid ${field}.` });
    }
    identity[field] = value.trim();
  }
  identity.state = identity.state.toUpperCase();
  const birthDate = new Date(identity.dateOfBirth);
  if (!/^[A-Z]{2}$/.test(identity.state) || !/^\d{5}(?:\d{4})?$/.test(identity.zipCode) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(identity.dateOfBirth) || Number.isNaN(birthDate.getTime()) ||
      birthDate.toISOString().slice(0, 10) !== identity.dateOfBirth || birthDate >= new Date()) {
    return res.status(400).json({ error: "Provide a valid U.S. address and date of birth." });
  }

  try {
    const previous = await latestVerification(userId);
    if (previous && ["P", "R"].includes(previous.outcome)) return res.json(previous);
    const attempt = await prisma.identityVerification.create({ data: { userId } });
    let decision;
    try {
      decision = await verifyIdentity(identity, attempt.id, false);
    } catch {
      return res.status(202).json({ id: attempt.id, outcome: "pending" });
    }
    await prisma.identityVerification.update({ where: { id: attempt.id }, data: decision });
    return res.json({ id: attempt.id, outcome: effectiveOutcome(decision) });
  } catch {
    return res.status(500).json({ error: "Unable to record identity verification." });
  }
});

module.exports = router;
