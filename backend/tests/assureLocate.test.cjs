const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const express = require("express");
const jwt = require("jsonwebtoken");
let records, calls, modify, failAudit;
const db = {
  locationCheck: { create: async ({ data }) => {
    if (failAudit) throw Error();
    records.push(data);
  } },
  user: { findUnique: async () => ({ id: "player" }) },
  redemptionRequest: { findUnique: async () => null },
};
require.cache[require.resolve("../src/lib/prisma")] = { exports: db };
const launch = (_, res) => res.sendStatus(204);
require.cache[require.resolve("../src/controllers/authController")] = {
  exports: { signin: launch, signup: launch, logout: launch, me: launch, signToken: launch, setAuthCookie: launch },
};
const passport = require("passport");
passport.authenticate = (_, options) => (req, res) => res.status(200).json({ state: options.state });
require.cache[require.resolve("../src/controllers/casinoGamesController")] = {
  exports: { getGames: launch, getGame: launch, launchGame: launch, launchDemo: launch },
};
const app = express().set("trust proxy", 1).use(express.json())
  .use(require("cookie-parser")())
  .use("/api/auth", require("../src/routes/auth"))
  .use("/api", require("../src/routes/casinoGamesApi"))
  .use("/api/redemptions", require("../src/routes/redemptions"));
const position = { latitude: 37, longitude: -85, accuracy: 15 };
let sequence = 0;
function send(path = "casino-games/launch", location = position) {
  return request(app).post("/api/" + path)
    .set("X-Forwarded-For", "192.0.2." + (++sequence))
    .set("Authorization", "Bearer " + jwt.sign({ userId: "player" }, "test"))
    .set("Idempotency-Key", "location-test-key")
    .send({ location, ipAddress: "spoofed", country: "US", game: "fixture", currency: "GC", amount: "1" });
}
beforeEach(() => {
  Object.assign(process.env, { NODE_ENV: "staging", EVS_LOCATE_ENABLED: "true", JWT_SECRET: "test",
    EVS_LOCATE_ALLOWED_STATES: "KY,NY", EVS_LOCATE_POLICY_VERSION: "fixture", EVS_VERIFICATION_ENABLED: "true",
    EVS_USERNAME: "fixture", EVS_PASSWORD: "fixture" });
  records = [];
  calls = [];
  failAudit = false;
  modify = () => {};
  global.fetch = async (url, init) => {
    const input = JSON.parse(init.body);
    calls.push(input.data);
    const result = {
      meta: { productName: "AssureLocate", transactionId: 42, customerReference: input.meta.customerReference },
      data: { workflowOutcome: { code: "P" }, assureLocate: {
        vpnProbability: { code: "L" }, spoofingTools: { code: "N" },
        deviceLocation: { province: "KY", country: "US" },
        ipLocation: { ipAddress: input.data.ipAddress, isoCountry: "USA", regionCode: "US-KY",
          torDetected: false, isVpn: false, isProxy: false, isResidentialProxy: false, isAnonymous: false,
          isRelay: false, isAppleRelay: false, isCloudProvider: false, isKnownAttacker: false, isBot: false },
      } },
    };
    modify(result.data.assureLocate, result);
    return { ok: true, json: async () => result };
  };
});

test("fresh direct uploads use server IP and omit raw location from history", async () => {
  await send().expect(204);
  await send("casino-games/launch/demo").expect(204);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].scanMode, "DirectUpload");
  assert.match(calls[0].ipAddress, /^192\.0\.2\./);
  assert.deepEqual(records.map(x => x.checkpoint), ["game", "demo"]);
  assert.doesNotMatch(JSON.stringify(records), /latitude|longitude|192\.0\.2|password/i);
});
test("restricted device state overrides configuration for games and redemption", async () => {
  modify = l => { l.deviceLocation.province = "NY"; l.ipLocation.regionCode = "US-NY"; };
  for (const path of ["casino-games/launch", "casino-games/launch/demo", "redemptions"]) {
    await send(path).expect(403);
  }
  assert.equal(records[2].decision, "jurisdiction");
});
test("conflicts, risk flags, incomplete and non-pass results block", async () => {
  for (modify of [
    l => { l.ipLocation.regionCode = "US-OH"; },
    l => { l.ipLocation.isProxy = true; },
    l => { l.vpnProbability.code = "H"; },
    l => { delete l.spoofingTools; },
    l => { l.deviceLocation.country = "CA"; },
    (_, r) => { r.data.workflowOutcome.code = "R"; },
    (_, r) => { r.data.workflowOutcome.code = "F"; },
  ]) await send().expect(403);
});
test("no verification in development, with invalid inputs or missing policy", async () => {
  await send(undefined, null).expect(403);
  await send(undefined, { ...position, latitude: 95 }).expect(403);
  process.env.NODE_ENV = "development";
  await send().expect(503);
  process.env.NODE_ENV = "staging";
  delete process.env.EVS_LOCATE_POLICY_VERSION;
  await send().expect(503);
  assert.equal(calls.length, 0);
});
test("provider, correlation and audit failures cannot permit play", async () => {
  modify = () => { throw Error(); };
  await send().expect(503);
  modify = (_, r) => { r.meta.customerReference = "other"; };
  await send().expect(503);
  modify = () => {};
  failAudit = true;
  await send().expect(503);
});
test("disabled rollout preserves existing behavior without collecting location", async () => {
  process.env.EVS_LOCATE_ENABLED = "false";
  await request(app).get("/api/location/config").expect(200, { required: false });
  await send(undefined, null).expect(204);
  assert.equal(calls.length, 0);
});

test("email sign-in and signup require fresh approved location", async () => {
  for (const action of ["signin", "signup"]) {
    await send("auth/" + action, null).expect(403);
    await send("auth/" + action).expect(204);
  }
  assert.equal(calls.length, 2);
});

test("Google callback requires valid state and an unexpired location check on the same IP", async () => {
  const origin = "http://localhost:5173";
  const url = "/api/auth/google";
  await request(app).get(url).expect(403);
  await request(app).post(url).set("Origin", origin).type("form").send({}).expect(303);
  const initial = await request(app).post(url).set("Origin", origin)
    .set("X-Forwarded-For", "192.0.2.200").type("form").send(position).expect(200);
  const cookie = initial.headers["set-cookie"][0].split(";")[0];
  const callback = (ip, value = cookie) => request(app).get(url + "/callback")
    .query({ code: "fixture", state: initial.body.state }).set("Cookie", value).set("X-Forwarded-For", ip);
  await callback("192.0.2.201").expect(302).expect("Location", /location_required/);
  const attempt = JSON.parse(decodeURIComponent(cookie.split("=")[1]).slice(2));
  const forged = "google_oauth_state=" + encodeURIComponent("j:" + JSON.stringify({ ...attempt, locationProof: "bad" }));
  await callback("192.0.2.200", forged).expect(302);
  const expired = "google_oauth_state=" + encodeURIComponent("j:" + JSON.stringify({ ...attempt, expires: 1 }));
  await callback("192.0.2.200", expired).expect(302);
  await callback("192.0.2.200").expect(200);
});

test("mapped IPv6 uses its IPv4 address and native IPv6 fails closed", async () => {
  const launchFrom = ip => request(app).post("/api/casino-games/launch/demo")
    .set("X-Forwarded-For", ip).send({ location: position });
  await launchFrom("::ffff:c000:201").expect(204);
  assert.equal(calls[0].ipAddress, "192.0.2.1");
  await launchFrom("2001:db8::1").expect(403);
  assert.equal(calls.length, 1);
  assert.equal(records[1].decision, "unsupported_ip");
});
