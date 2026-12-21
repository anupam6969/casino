const express = require("express");
const { randomBytes, createHmac } = require("node:crypto");
const { enabled, limitLocation, requireLocation } = require("../middleware/location");
const { normalizeAddress } = require("../lib/assureLocate");
const passport = require("passport");
const { signup, signin, me, logout, signToken, setAuthCookie } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const { signinRateLimiter, signupRateLimiter } = require("../middleware/rateLimiter");
const { defaultFrontendOrigin, allowedFrontendOrigins } = require("../config/frontendOrigins");

const router = express.Router();
const GOOGLE_STATE_COOKIE = "google_oauth_state";
const googleStateCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api/auth/google/callback",
};

router.post("/signup", signupRateLimiter, limitLocation, requireLocation("signup"), signup);
router.post("/signin", signinRateLimiter, limitLocation, requireLocation("signin"), signin);

function proof(state, origin, expires, ip) {
  return createHmac("sha256", process.env.JWT_SECRET)
    .update(JSON.stringify(["google-location", state, origin, expires, normalizeAddress(ip)])).digest("hex");
}
function startGoogle(req, res, next) {
  const origin = res.locals.googleOrigin || (allowedFrontendOrigins.has(req.query.origin) ? req.query.origin : defaultFrontendOrigin);
  const state = randomBytes(32).toString("hex");
  const expires = Date.now() + 10 * 60 * 1000;
  const locationProof = enabled() ? proof(state, origin, expires, req.ip) : undefined;
  res.cookie(GOOGLE_STATE_COOKIE, { state, origin, expires, locationProof }, { ...googleStateCookieOptions, maxAge: 10 * 60 * 1000 });
  passport.authenticate("google", { scope: ["profile", "email"], session: false, state })(req, res, next);
}
router.get("/google", (req, res, next) => {
  if (enabled()) return res.status(403).json({ error: "Start Google sign-in from the login page." });
  return startGoogle(req, res, next);
});
router.post("/google", limitLocation, express.urlencoded({ extended: false, limit: "2kb" }), (req, res, next) => {
  if (!allowedFrontendOrigins.has(req.headers.origin)) return res.sendStatus(403);
  res.locals.googleOrigin = req.headers.origin;
  const location = {};
  for (const key of ["latitude", "longitude", "accuracy"]) {
    const value = req.body?.[key];
    if (typeof value === "string" && value.trim()) location[key] = Number(value);
  }
  req.body = { location };
  next();
}, requireLocation("google"), startGoogle);
router.get("/google/callback", (req, res, next) => {
  const attempt = req.cookies?.[GOOGLE_STATE_COOKIE];
  res.clearCookie(GOOGLE_STATE_COOKIE, googleStateCookieOptions);
  const validState = typeof req.query.state === "string" && req.query.state === attempt?.state;
  const origin = validState && allowedFrontendOrigins.has(attempt.origin) ? attempt.origin : defaultFrontendOrigin;
  const failureUrl = new URL("/login?error=google_auth_failed", origin).toString();

  if (!validState || typeof req.query.code !== "string" || !req.query.code || req.query.error) {
    return res.redirect(failureUrl);
  }

  if (enabled() && (!Number.isSafeInteger(attempt.expires) || attempt.expires <= Date.now() ||
      attempt.locationProof !== proof(attempt.state, origin, attempt.expires, req.ip))) {
    return res.redirect(new URL("/login?error=location_required", origin).toString());
  }
  passport.authenticate("google", { session: false }, (err, user) => {
    if (err || !user) {
      if (err) console.error("Google OAuth callback failed", err.name);
      return res.redirect(failureUrl);
    }

    const token = signToken(user.id);
    setAuthCookie(res, token);
    return res.redirect(origin);
  })(req, res, next);
});
router.get("/me", authMiddleware, me);
router.post("/logout", logout);

module.exports = router;
