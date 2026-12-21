const { randomUUID } = require("node:crypto");
const rateLimit = require("express-rate-limit");
const prisma = require("../lib/prisma");
const { checkLocation } = require("../lib/assureLocate");

const enabled = () => process.env.EVS_LOCATE_ENABLED === "true";
const limitLocation = rateLimit({
  windowMs: 60000, max: 10, skip: () => !enabled(),
  message: { message: "Too many location checks. Retry in a minute." },
});

async function allowLocation(req, res, checkpoint) {
  if (!enabled()) return true;
  const id = randomUUID();
  let decision = "unavailable";
  try {
    const result = await checkLocation(req.body?.location, req.ip, id);
    await prisma.locationCheck.create({ data: {
      id, userId: req.user?.userId ?? null, checkpoint, ...result,
      ruleVersion: "Official Rules 1.1 (2026-10-12) / " + (process.env.EVS_LOCATE_POLICY_VERSION || "unset"),
    } });
    decision = result.decision;
  } catch {
    // Never proceed without an audit record.
  }
  if (decision === "pass") return true;
  if (checkpoint === "google") {
    res.redirect(303, new URL("/login?error=location_required", res.locals.googleOrigin).toString());
    return false;
  }
  const unavailable = decision === "unavailable";
  const message = unavailable ? "Location verification is unavailable. Please retry later."
    : decision === "unsupported_ip" ? "Location checks require IPv4. Retry on an IPv4-capable network."
    : decision === "jurisdiction" ? "This location is not eligible or could not be confirmed."
    : "Unable to verify your location. Allow precise location access and retry without a VPN or proxy.";
  res.status(unavailable ? 503 : 403).json({ code: "location_required", message, error: message });
  return false;
}

function requireLocation(checkpoint) {
  return async (req, res, next) => {
    if (await allowLocation(req, res, checkpoint)) next();
  };
}

module.exports = { enabled, limitLocation, requireLocation, allowLocation };
