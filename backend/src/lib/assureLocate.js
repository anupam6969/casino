const { isIPv4, isIPv6 } = require("node:net");

function normalizeAddress(address) {
  if (!isIPv6(address) || address.includes("%")) return address;
  const canonical = new URL("http://[" + address + "]").hostname.slice(1, -1);
  const mapped = /^::ffff:([a-f0-9]+):([a-f0-9]+)$/.exec(canonical);
  if (!mapped) return canonical;
  return mapped.slice(1).flatMap(hex => [parseInt(hex, 16) >> 8, parseInt(hex, 16) & 255]).join(".");
}

// Official Sweepstakes Rules v1.1, 2026-10-12, section 5.
const restricted = new Set("CA CT DE ID IN LA ME MI MT NV NJ NY OK TN UT WA".split(" "));
const states = new Set(("AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT " +
  "NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY").split(" "));
const endpoint = "https://blueassure.evssolutions.com/WebServices/Integrated/Main/V300/AssureLocate";

function evaluate(result, reference, ipAddress, allowed) {
  const { meta, data, errors } = result || {};
  if (errors?.length || meta?.customerReference !== reference || meta.productName !== "AssureLocate" ||
      !Number.isSafeInteger(meta.transactionId) || meta.transactionId <= 0) return { decision: "unavailable" };
  const locate = data?.assureLocate;
  const device = locate?.deviceLocation;
  const ip = locate?.ipLocation;
  const jurisdiction = states.has(device?.province) && device.country === "US" ? device.province : null;
  const record = { transactionId: String(meta.transactionId), jurisdiction };
  if (!jurisdiction || restricted.has(jurisdiction) || !allowed.includes(jurisdiction)) {
    return { ...record, decision: "jurisdiction" };
  }
  const risks = ["torDetected", "isVpn", "isProxy", "isResidentialProxy", "isAnonymous", "isRelay",
    "isAppleRelay", "isCloudProvider", "isKnownAttacker", "isBot"];
  if (data.workflowOutcome?.code !== "P" || locate.vpnProbability?.code !== "L" ||
      locate.spoofingTools?.code !== "N" || ip?.ipAddress !== ipAddress || ip.isoCountry !== "USA" ||
      ip.regionCode !== "US-" + jurisdiction || risks.some(key => ip[key] !== false)) {
    return { ...record, decision: "unverified" };
  }
  return { ...record, decision: "pass" };
}

async function checkLocation(position, address, reference) {
  const { latitude, longitude, accuracy } = position || {};
  if (![latitude, longitude, accuracy].every(Number.isFinite) || Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180 || accuracy <= 0) return { decision: "missing" };
  const ipAddress = normalizeAddress(address);
  // AssureLocate v3 limits ipAddress to 15 characters. Never invent a fallback IP.
  if (isIPv6(ipAddress)) return { decision: "unsupported_ip" };
  const allowed = (process.env.EVS_LOCATE_ALLOWED_STATES || "").split(",").map(s => s.trim());
  const username = process.env.EVS_USERNAME;
  const password = process.env.EVS_PASSWORD;
  if (!isIPv4(ipAddress) || !allowed.every(state => states.has(state)) ||
      !process.env.EVS_LOCATE_POLICY_VERSION?.trim() || !username || !password ||
      !["staging", "production"].includes(process.env.NODE_ENV)) return { decision: "unavailable" };
  try {
    const result = await requestLocation({ latitude, longitude, accuracy }, ipAddress, reference);
    if (result) return evaluate(result, reference, ipAddress, allowed);
  } catch {
    // Provider errors can contain coordinates, IPs and credentials.
  }
  return { decision: "unavailable" };
}

async function requestLocation({ latitude, longitude, accuracy }, ipAddress, reference) {
    const { EVS_USERNAME: username, EVS_PASSWORD: password } = process.env;
    if (!["staging", "production"].includes(process.env.NODE_ENV) || !username || !password) {
      throw new Error("AssureLocate unavailable");
    }
    const response = await fetch(endpoint, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        meta: { credentials: { username, password }, customerReference: reference, useTestData: false },
        data: { scanMode: "DirectUpload", ipAddress, latitude: String(latitude),
          longitude: String(longitude), accuracy: String(accuracy) },
      }),
    });
    return response.ok ? response.json() : null;
}

module.exports = { checkLocation, normalizeAddress, requestLocation };
