// AssureID plan lists. Only store classifications, never profiles or records.
const lists = "ofac epls ldp eusl uksl osfi dpl el ul tel unsl".split(" ");

function screening(data) {
  const watch = data?.assureWatch;
  const records = lists.map(key => watch?.[key + "Watchlist"]?.[key + "Records"]);
  const custom = watch?.customList?.customLists;
  if (watch?.customList !== undefined) {
    if (Array.isArray(custom)) records.push(...custom.map(list => list?.customRecords));
    else records.push(undefined);
  }
  const watchStatus = records.some(items => Array.isArray(items) && items.length) ? "match"
    : records.every(Array.isArray) ? "clear" : "unknown";

  const code = data?.pep?.pepMatchResult?.code;
  const profiles = data?.pep?.pepProfiles;
  // EVS JSON v3 Appendix F. Positive records take precedence over a no-match code.
  const pepStatus = code === "M" || (Array.isArray(profiles) && profiles.length) ? "match"
    : code === "N" && (profiles === undefined || Array.isArray(profiles)) ? "clear" : "unknown";
  return { watchStatus, pepStatus };
}

function effectiveOutcome(attempt) {
  const outcome = attempt?.outcome;
  if (process.env.EVS_SCREENING_ENABLED !== "true" || outcome !== "P") return outcome;
  const statuses = [attempt.watchStatus, attempt.pepStatus];
  if (statuses.includes("match")) return "R";
  return statuses.every(status => status === "clear") ? "P" : "pending";
}

module.exports = { screening, effectiveOutcome };
