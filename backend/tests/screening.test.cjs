const test = require("node:test");
const assert = require("node:assert/strict");
const { screening, effectiveOutcome } = require("../src/lib/screening");
const { verifyIdentity } = require("../src/lib/assureId");
process.env.EVS_SCREENING_ENABLED = "true";
function fixture() {
  const assureWatch = {};
  for (const key of "ofac epls ldp eusl uksl osfi dpl el ul tel unsl".split(" ")) {
    assureWatch[key + "Watchlist"] = { [key + "Records"]: [] };
  }
  return { assureWatch, pep: { pepMatchResult: { code: "N" } }, workflowOutcome: { code: "P" } };
}
const outcome = data => effectiveOutcome({ outcome: "P", ...screening(data) });
test("complete clear screening allows a pass and partial data cannot", () => {
  const data = fixture();
  assert.equal(outcome(data), "P");
  delete data.assureWatch.ofacWatchlist;
  assert.equal(outcome(data), "pending");
  assert.equal(outcome({}), "pending");
  assert.equal(outcome({ ...fixture(), pep: { pepMatchResult: { code: "?" } } }), "pending");
});
test("N accepts empty profiles, never overrides a profile or malformed data", () => {
  const data = fixture();
  data.pep.pepProfiles = [];
  assert.equal(outcome(data), "P");
  data.pep.pepProfiles = [{}];
  assert.equal(outcome(data), "R");
  data.pep.pepProfiles = null;
  assert.equal(outcome(data), "pending");
});
test("each bundled list requires an explicit empty record array for clearance", () => {
  for (const name of Object.keys(fixture().assureWatch)) {
    const data = fixture();
    const list = data.assureWatch[name];
    const key = Object.keys(list)[0];
    list[key] = [{}];
    assert.equal(outcome(data), "R");
    delete list[key];
    assert.equal(outcome(data), "pending");
  }
});
test("PEP records or match code trigger review and never reverse failure", () => {
  for (const pep of [{ pepProfiles: [{}] }, { pepMatchResult: { code: "M" } }]) {
    const data = { ...fixture(), pep };
    assert.equal(outcome(data), "R");
    assert.equal(effectiveOutcome({ outcome: "F", ...screening(data) }), "F");
  }
});
test("bundled screening uses one mocked request and discards watch records", async t => {
  process.env.EVS_USERNAME = process.env.EVS_PASSWORD = "fixture";
  const data = fixture();
  data.assureWatch.ofacWatchlist.ofacRecords.push({ name: "private" });
  const mock = t.mock.method(global, "fetch", async () => ({ ok: true, json: async () =>
    ({ meta: { transactionId: 123, customerReference: "ref" }, data }) }));
  const result = await verifyIdentity({}, "ref", true);
  assert.equal(mock.mock.callCount(), 1);
  assert.deepEqual(result, { transactionId: "123", outcome: "P", watchStatus: "match", pepStatus: "clear" });
  assert.equal(effectiveOutcome(result), "R");
});
