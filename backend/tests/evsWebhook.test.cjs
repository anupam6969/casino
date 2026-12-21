const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const request = require("supertest");
let attempt, items, latest, audit;
const db = {
  $transaction: async run => run(db),
  identityVerification: {
    findUnique: async ({ where }) => where.id === attempt.id ? attempt : null,
    findFirst: async () => ({ id: latest }),
    update: async ({ data }) => {
      attempt.outcome = data.outcome;
      attempt.adjustments.unshift(data.adjustments.create);
    },
  },
  redemptionRequest: {
    findMany: async ({ where }) => items.filter(x => x.verificationId === where.verificationId &&
      x.userId === where.userId && where.status.in.includes(x.status)),
    update: async ({ where, data }) => {
      const row = items.find(x => x.id === where.id && x.status === where.status);
      row.status = data.status;
      audit.push(data.auditEvents.create);
    },
  },
};
require.cache[require.resolve("../src/lib/prisma")] = { exports: db };
const app = express().use("/api/webhooks/evs", require("../src/routes/evsWebhook"));
beforeEach(() => {
  delete process.env.EVS_SCREENING_ENABLED;
  Object.assign(process.env, { EVS_VERIFICATION_ENABLED: "true", EVS_WEBHOOK_ENABLED: "true",
    EVS_WEBHOOK_USERNAME: "mock", EVS_WEBHOOK_PASSWORD: "fixture" });
  latest = "ref";
  attempt = { id: latest, transactionId: "42", userId: "player", outcome: "R", adjustments: [] };
  audit = [];
  items = ["STAFF_REVIEW", "PAID", "REJECTED", "STAFF_REVIEW"].map((status, id) =>
    ({ id, status, verificationId: id === 3 ? "different" : latest, userId: "player" }));
});
function payload(code = "P", second = 1) {
  return { meta: { transactionId: 42, customerReference: "ref" },
    data: { workflowOutcome: { code: "R" }, workflowOutcomeAdjustment: {
      adjustedWorkflowOutcome: { code }, timeAdjusted: "2026-12-16T11:00:0" + second + "Z",
      comment: "never store this", userName: "reviewer",
    } } };
}
const post = () => request(app).post("/api/webhooks/evs");
const send = body => post().auth("mock", "fixture").send(body);

test("manual pass cannot release a stored watch alert or an incomplete screen", async () => {
  process.env.EVS_SCREENING_ENABLED = "true";
  await send(payload()).expect(200);
  attempt.watchStatus = "match";
  attempt.pepStatus = "clear";
  await send(payload("P", 2)).expect(200);
  assert.equal(items[0].status, "STAFF_REVIEW");
  assert.equal(audit.length, 0);
});

test("new PEP match overrides a pass for an active redemption", async () => {
  process.env.EVS_SCREENING_ENABLED = "true";
  attempt.watchStatus = attempt.pepStatus = "clear";
  await send(payload()).expect(200);
  assert.equal(items[0].status, "ELIGIBILITY_CHECK");
  const body = payload("P", 2);
  body.data.pep = { pepMatchResult: { code: "M" } };
  await send(body).expect(200);
  assert.equal(items[0].status, "STAFF_REVIEW");
});

test("offset-free EVS timestamps are stable on replay and invalid dates fail", async () => {
  const body = payload();
  const adjustment = body.data.workflowOutcomeAdjustment;
  adjustment.timeAdjusted = "2026-02-30T09:11:01";
  await send(body).expect(400);
  adjustment.timeAdjusted = "2026-12-16T09:11:01.1234567";
  await send(body).expect(200);
  await send(body).expect(200);
  assert.equal(attempt.adjustments.length, 1);
  assert.equal(attempt.adjustments[0].adjustedAt.toISOString(), "2026-12-16T09:11:01.123Z");
});

test("adjusted pass advances only linked holds and replay is harmless", async () => {
  await send(payload()).expect(200);
  await send(payload()).expect(200);
  assert.equal(attempt.outcome, "P");
  assert.deepEqual(items.map(x => x.status), ["ELIGIBILITY_CHECK", "PAID", "REJECTED", "STAFF_REVIEW"]);
  assert.deepEqual(audit, [{ actorUserId: "system:evs", fromStatus: "STAFF_REVIEW", toStatus: "ELIGIBILITY_CHECK" }]);
  assert.equal(attempt.adjustments.length, 1);
  assert.equal(JSON.stringify(attempt).includes("never store"), false);
});
test("review holds, failure blocks and stale pass cannot reverse failure", async () => {
  await send(payload()).expect(200);
  await send(payload("R", 2)).expect(200);
  assert.equal(items[0].status, "STAFF_REVIEW");
  await send(payload("F", 3)).expect(200);
  await send(payload()).expect(200);
  await send(payload("P", 3)).expect(409);
  assert.equal(items[0].status, "BLOCKED");
  assert.equal(attempt.outcome, "F");
});
test("reject missing or incorrect credentials and fail closed on disabled flags", async () => {
  await post().send(payload()).expect(401);
  await post().auth("mock", "wrong").send(payload()).expect(401);
  for (const key of ["EVS_VERIFICATION_ENABLED", "EVS_WEBHOOK_ENABLED", "EVS_WEBHOOK_PASSWORD"]) {
    const value = process.env[key];
    delete process.env[key];
    await send(payload()).expect(503);
    process.env[key] = value;
  }
  assert.equal(attempt.outcome, "R");
});
test("reject invalid data and mismatched references", async () => {
  await send(payload("X")).expect(400);
  await send({ meta: payload().meta, data: { workflowOutcome: { code: "P" } } }).expect(400);
  await post().auth("mock", "fixture").type("json").send("{").expect(400);
  const p = payload();
  p.meta.transactionId++;
  await send(p).expect(409);
  p.meta.customerReference = "unknown";
  await send(p).expect(404);
  latest = "newer";
  await send(payload()).expect(200);
  assert.equal(attempt.outcome, "R");
  assert.equal(audit.length, 0);
});
