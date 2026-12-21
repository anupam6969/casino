import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/apiClient.js";
import { currentLocation } from "../api/location.js";
import Navbar from "../components/Navbar.jsx";

const statusLabels = {
  PENDING_VERIFICATION: "Verification pending",
  ELIGIBILITY_CHECK: "Eligibility checks pending",
  STAFF_REVIEW: "Under staff review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  BLOCKED: "Blocked",
  PAID: "Paid",
};
const inputStyle = "w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white";
const buttonStyle = "rounded-xl bg-yellow-400 px-4 py-3 font-bold text-slate-950 disabled:opacity-50";
const linkStyle = "font-semibold text-gold-200 underline underline-offset-4";

function RedemptionLayout({ title, children }) {
  return (
    <main className="min-h-screen bg-slate-950 px-4 pb-16 pt-28 text-white sm:px-8">
      <Navbar />
      <section className="mx-auto max-w-4xl rounded-3xl border border-yellow-500/20 bg-slate-900 p-6 shadow-xl sm:p-10">
        <h1 className="mb-6 text-3xl font-black text-gold-200">{title}</h1>
        {children}
      </section>
    </main>
  );
}

export default function Redemptions() {
  const [account, setAccount] = useState(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [latest, setLatest] = useState(null);
  const activeRequest = useRef(false);
  const pendingKey = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    apiFetch("/redemptions", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        setAccount(await response.json());
      })
      .catch(() => {
        if (!controller.signal.aborted) setHistoryError("Unable to load redemption history.");
      });
    return () => controller.abort();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (activeRequest.current) return;
    const value = amount.trim();
    if (!/^\d{1,12}(?:\.\d{1,8})?$/.test(value) || !/[1-9]/.test(value)) {
      setError("Enter a positive SC amount with up to eight decimal places.");
      return;
    }
    if (pendingKey.current?.amount !== value) {
      pendingKey.current = { amount: value, key: crypto.randomUUID() };
    }
    activeRequest.current = true;
    setSubmitting(true);
    setError("");
    let location;
    try {
      location = await currentLocation();
    } catch (error) {
      setError(error.message);
      activeRequest.current = false;
      setSubmitting(false);
      return;
    }
    try {
      const response = await apiFetch("/redemptions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": pendingKey.current.key },
        body: JSON.stringify({ amount: value, location }),
      });
      const result = await response.json();
      if (response.ok || response.status === 422) {
        pendingKey.current = null;
        setLatest(result);
        setAccount((current) => ({
          requests: [result, ...(current?.requests ?? []).filter((request) => request.id !== result.id)].slice(0, 50),
        }));
        if (response.ok) setAmount("");
      } else {
        setError(result.error || "Unable to submit your redemption request.");
      }
    } catch {
      setError("Could not confirm submission. Retry the same amount to check the request.");
    } finally {
      activeRequest.current = false;
      setSubmitting(false);
    }
  }

  return (
    <RedemptionLayout title="Prize redemption">
      <form onSubmit={submit} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="redemption-amount" className="mb-2 block font-semibold">Amount in Sweeps Coins (SC)</label>
          <input id="redemption-amount" className={inputStyle} inputMode="decimal" required maxLength={21}
            value={amount} disabled={submitting} onChange={(event) => setAmount(event.target.value)} />
        </div>
        <button type="submit" className={buttonStyle} disabled={submitting || (!account && !historyError)}>{submitting ? "Submitting…" : "Request redemption"}</button>
      </form>
      {error && <p role="alert" className="mt-3 text-red-300">{error}</p>}
      {latest && <p role="status" className="mt-3 text-gold-200">{latest.message ?? statusLabels[latest.status]}</p>}
      <h2 className="mb-3 mt-8 text-xl font-bold">Your requests</h2>
      {historyError && <p role="alert" className="text-red-300">{historyError}</p>}
      {!account && !historyError && <p role="status">Loading requests…</p>}
      {account?.requests.length === 0 && <p className="text-slate-300">No redemption requests yet.</p>}
      <ul className="divide-y divide-white/10">
        {account?.requests.map((request) => (
          <li key={request.id} className="py-3">
            <p className="font-semibold">{request.amount} SC · {statusLabels[request.status]}</p>
            {request.message && <p className="text-sm text-slate-300">{request.message}</p>}
            {(request.blockReason === "verify_first" || request.status === "PENDING_VERIFICATION") &&
              <Link to="/verify-identity" className={linkStyle}>Verify identity</Link>}
          </li>
        ))}
      </ul>
    </RedemptionLayout>
  );
}
