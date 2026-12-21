const { screening } = require("./screening");
const endpoint = "https://blueassure.evssolutions.com/WebServices/Integrated/Main/V300/AssureId";

async function verifyIdentity(identity, customerReference, useTestData) {
  const username = process.env.EVS_USERNAME?.trim();
  const password = process.env.EVS_PASSWORD;
  if (!username || !password || typeof useTestData !== "boolean") {
    throw new Error("AssureID configuration is incomplete.");
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
    body: JSON.stringify({
      meta: { credentials: { username, password }, customerReference, useTestData },
      data: identity,
    }),
  });
  if (!response.ok) throw new Error("AssureID request failed.");

  const result = await response.json();
  const outcome = result?.data?.workflowOutcome?.code;
  const transactionId = result?.meta?.transactionId;
  if (result?.errors?.length || !["P", "F", "R"].includes(outcome) || !/^\d+$/.test(String(transactionId))) {
    throw new Error("AssureID did not return a verification decision.");
  }
  if (result.meta.customerReference !== customerReference) throw new Error("AssureID reference mismatch.");
  return { outcome, transactionId: String(transactionId), ...screening(result.data) };
}

module.exports = { verifyIdentity };
