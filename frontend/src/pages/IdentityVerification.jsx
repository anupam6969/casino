import { useEffect, useRef, useState } from "react";
import { apiFetch } from "../api/apiClient.js";
import Navbar from "../components/Navbar.jsx";

const fields = [
  { name: "firstName", label: "Legal first name", autoComplete: "given-name" },
  { name: "lastName", label: "Legal last name", autoComplete: "family-name" },
  { name: "street", label: "Residential street address", autoComplete: "street-address", wide: true },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "state", label: "State (two-letter code)", autoComplete: "address-level1", maxLength: 2 },
  { name: "zipCode", label: "ZIP code", autoComplete: "postal-code", inputMode: "numeric", maxLength: 9 },
  { name: "dateOfBirth", label: "Date of birth", autoComplete: "bday", type: "date" },
];

const messages = {
  P: "Verification complete",
  R: "Under staff review",
  F: "Verification failed",
  pending: "Pending",
};

function abortOnTimeout(controller) {
  return setTimeout(() => controller.abort(new DOMException("Request timed out", "TimeoutError")), 12_000);
}

function wasCancelled(controller) {
  return controller.signal.aborted && controller.signal.reason?.name !== "TimeoutError";
}

function validate(identity) {
  const errors = {};
  for (const { name, label } of fields) {
    if (!identity[name]) errors[name] = `${label} is required.`;
  }
  const { dateOfBirth, state, zipCode } = identity;
  if (dateOfBirth) {
    const date = new Date(`${dateOfBirth}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [year, month, day] = dateOfBirth.split("-").map(Number);
    if (Number.isNaN(date.getTime()) || date.getFullYear() !== year ||
        date.getMonth() + 1 !== month || date.getDate() !== day || date >= today) {
      errors.dateOfBirth = "Enter a valid past date of birth.";
    }
  }
  if (state && !/^[A-Za-z]{2}$/.test(state)) errors.state = "Enter a two-letter state code.";
  if (zipCode && !/^\d{5}(?:\d{4})?$/.test(zipCode)) errors.zipCode = "Enter a 5- or 9-digit ZIP code.";
  return errors;
}

export default function IdentityVerification() {
  const [outcome, setOutcome] = useState(null);
  const [statusUnavailable, setStatusUnavailable] = useState(false);
  const [statusAttempt, setStatusAttempt] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const activeSubmit = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = abortOnTimeout(controller);
    apiFetch("/identity/status", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const { outcome } = await response.json();
        if (!controller.signal.aborted) setOutcome(outcome);
      })
      .catch(() => {
        if (!wasCancelled(controller)) setStatusUnavailable(true);
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [statusAttempt]);

  useEffect(() => () => activeSubmit.current?.abort(), []);

  async function submit(event) {
    event.preventDefault();
    if (activeSubmit.current) return;
    const form = event.currentTarget;
    const identity = Object.fromEntries(
      [...new FormData(form)].map(([name, value]) => [name, value.trim()]),
    );
    const validationErrors = validate(identity);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    const controller = new AbortController();
    activeSubmit.current = controller;
    const timeout = abortOnTimeout(controller);
    setSubmitting(true);
    try {
      const response = await apiFetch("/identity/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(identity),
        signal: controller.signal,
      });
      if (response.status === 400) {
        setErrors({ form: "Check your name, address and date of birth and try again." });
        return;
      }
      if (!response.ok) throw new Error();
      const result = await response.json();
      setOutcome(["P", "F", "R"].includes(result.outcome) ? result.outcome : "pending");
      if (["P", "F", "R"].includes(result.outcome)) form.reset();
    } catch {
      if (!wasCancelled(controller)) setOutcome("pending");
    } finally {
      clearTimeout(timeout);
      activeSubmit.current = null;
      if (!wasCancelled(controller)) setSubmitting(false);
    }
  }

  const showForm = ["unverified", "pending"].includes(outcome);

  return (
    <main className="min-h-screen bg-slate-950 px-4 pb-16 pt-28 text-white sm:px-8">
      <Navbar />
      <section className="mx-auto max-w-2xl rounded-3xl border border-yellow-500/20 bg-slate-900 p-6 shadow-2xl sm:p-10">
        <h1 className="text-3xl font-black tracking-tight text-gold-200">Verify your identity</h1>
        {statusUnavailable ? (
          <div className="mt-6">
            <p role="status">Pending</p>
            <button type="button" className="mt-3 font-semibold text-gold-200 underline" onClick={() => {
              setStatusUnavailable(false);
              setStatusAttempt((attempt) => attempt + 1);
            }}>Retry status check</button>
          </div>
        ) : outcome === null ? (
          <p role="status" className="mt-6 text-slate-300">Checking verification status…</p>
        ) : (
          <>
            {messages[outcome] && <p role="status" className="mt-4 font-semibold text-gold-200">{messages[outcome]}</p>}
            {showForm && (
              <form noValidate onSubmit={submit} className="mt-6">
                <p className="mb-5 text-sm text-slate-300">Enter your legal name, U.S. residential address and date of birth for your AssureID check.</p>
                <fieldset disabled={submitting} className="grid gap-4 sm:grid-cols-2">
                  {fields.map(({ name, label, wide, type = "text", maxLength = 120, ...input }) => (
                    <div key={name} className={wide ? "sm:col-span-2" : undefined}>
                      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold">{label}</label>
                      <input {...input} id={name} name={name} type={type} maxLength={maxLength} required
                        aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-error` : undefined}
                        className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2.5 text-white focus:border-yellow-500 focus:outline-none" />
                      {errors[name] && <p id={`${name}-error`} className="mt-1 text-sm text-red-300">{errors[name]}</p>}
                    </div>
                  ))}
                  {errors.form && <p role="alert" className="text-sm text-red-300 sm:col-span-2">{errors.form}</p>}
                  <button type="submit" className="rounded-xl bg-yellow-400 px-5 py-3 font-bold text-slate-950 disabled:opacity-60 sm:col-span-2">
                    {submitting ? "Verifying…" : outcome === "pending" ? "Retry verification" : "Verify identity"}
                  </button>
                </fieldset>
              </form>
            )}
          </>
        )}
      </section>
    </main>
  );
}
