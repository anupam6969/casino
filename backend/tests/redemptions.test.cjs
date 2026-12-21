const assert = require("node:assert/strict");
const { beforeEach, test } = require("node:test");
const express = require("express");
const jwt = require("jsonwebtoken");
const request = require("supertest");

const requests = [];
const audit = [];
let verificationOutcome;
let forceDuplicateRead;
const prisma = {
  user: { findUnique: async ({ where }) => ({ id: where.id, role: where.id === "staff-user" ? "STAFF" : "PLAYER" }) },
  identityVerification: { findFirst: async () => verificationOutcome ? { outcome: verificationOutcome } : null },
  redemptionRequest: {
    findUnique: async ({ where: { userId_idempotencyKey: key } }) => {
      if (forceDuplicateRead) {
        forceDuplicateRead = false;
        return null;
      }
      return requests.find((entry) => entry.userId === key.userId && entry.idempotencyKey === key.idempotencyKey);
    },
    create: async ({ data: { auditEvents, ...data } }) => {
      if (requests.some((entry) => entry.userId === data.userId && entry.idempotencyKey === data.idempotencyKey)) {
        throw Object.assign(new Error("Duplicate key"), { code: "P2002" });
      }
      const entry = { ...data, id: String(requests.length + 1), createdAt: new Date(), updatedAt: new Date() };
      requests.push(entry);
      audit.push({ redemptionId: entry.id, ...auditEvents.create });
      return entry;
    },
    findMany: async ({ where }) => requests.filter((entry) => Object.entries(where).every(([key, value]) => entry[key] === value)),
  },
  $transaction: async (callback) => callback(prisma),
};
require.cache[require.resolve("../src/lib/prisma")] = { exports: prisma };
global.fetch = () => { throw new Error("Unexpected external request"); };

const app = express();
app.use(express.json());
app.use("/api/redemptions", require("../src/routes/redemptions"));

function authorize(httpRequest, userId = "player-user") {
  return httpRequest.set("Authorization", `Bearer ${jwt.sign({ userId, role: "ADMIN" }, process.env.JWT_SECRET)}`);
}

function submit(key = "test-redemption-key", amount = "10.00") {
  return authorize(request(app).post("/api/redemptions"))
    .set("Idempotency-Key", key)
    .send({ amount, verificationOutcomeSnapshot: "P", status: "PAID" });
}

beforeEach(() => {
  delete process.env.EVS_SCREENING_ENABLED;
  requests.length = 0;
  audit.length = 0;
  process.env.JWT_SECRET = "test-only-redemption-secret";
  process.env.EVS_VERIFICATION_ENABLED = "true";
  verificationOutcome = null;
  forceDuplicateRead = false;
});

test("legacy passes cannot bypass screening once enabled", async () => {
  process.env.EVS_SCREENING_ENABLED = "true";
  verificationOutcome = "P";
  await submit().expect(422);
  assert.equal(requests[0].status, "BLOCKED");
});

for (const [outcome, status, httpStatus, reason] of [
  ["P", "ELIGIBILITY_CHECK", 201],
  ["R", "STAFF_REVIEW", 201],
  ["F", "BLOCKED", 422, "verification_failed"],
  ["pending", "BLOCKED", 422, "verify_first"],
  [null, "BLOCKED", 422, "verify_first"],
]) {
  test(`server-side outcome ${outcome ?? "unverified"} maps to ${status}`, async () => {
    verificationOutcome = outcome;
    const response = await submit().expect(httpStatus);
    assert.equal(response.body.status, status);
    assert.equal(response.body.blockReason, reason);
    assert.equal(requests[0].verificationOutcomeSnapshot, outcome ?? "pending");
    assert.deepEqual(audit, [{ redemptionId: "1", actorUserId: "player-user", toStatus: status }]);
  });
}

test("disabled EVS blocks a request even when the player passed", async () => {
  process.env.EVS_VERIFICATION_ENABLED = "false";
  verificationOutcome = "P";
  const response = await submit().expect(422);
  assert.equal(response.body.status, "BLOCKED");
  assert.equal(response.body.blockReason, "verification_disabled");
});

test("duplicate and concurrent-key conflict return the original request with one audit event", async () => {
  verificationOutcome = "P";
  const first = await submit().expect(201);
  const repeat = await submit().expect(200);
  forceDuplicateRead = true;
  const race = await submit().expect(200);
  assert.equal(repeat.body.id, first.body.id);
  assert.equal(race.body.id, first.body.id);
  await submit("test-redemption-key", "20").expect(409);
  assert.equal(requests.length, 1);
  assert.equal(audit.length, 1);
});

test("former staff endpoints cannot read or override EVS decisions", async () => {
  verificationOutcome = "R";
  await submit().expect(201);
  for (const user of ["player-user", "staff-user"]) {
    await authorize(request(app).get("/api/redemptions/staff/queue"), user).expect(404);
    for (const action of ["approve", "reject"]) {
      await authorize(request(app).post("/api/redemptions/staff/1/review"), user)
        .send({ action, note: "Identity confirmed through staff review" }).expect(404);
    }
  }
  const history = await authorize(request(app).get("/api/redemptions")).expect(200);
  assert.deepEqual(Object.keys(history.body), ["requests"]);
  assert.equal(history.body.requests[0].status, "STAFF_REVIEW");
  assert.equal(audit.length, 1);
});
