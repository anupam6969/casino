import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import "./PolicyLayout.css";

export function ApprovalLine({ label, date, signature }) {
  return (
    <p className="flex flex-wrap items-end gap-x-3 gap-y-1">
      <span>{label}</span>
      <span className="inline-flex min-h-6 min-w-28 flex-wrap items-end gap-2 border-b border-cream/50">
        {signature && <img className="w-36 rounded bg-white px-2" src={signature} alt="Compliance Officer signature" />}
        {date && <time dateTime="2026-12-09">{date}</time>}
        {!date && !signature && <span className="sr-only">Blank</span>}
      </span>
    </p>
  );
}

export default function PolicyLayout({ title, version, description, children }) {
  const location = useLocation();

  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]');
    const previousTitle = document.title;
    const previousDescription = meta.content;
    document.title = title + " | Golden Sweep";
    meta.content = description;
    return () => {
      document.title = previousTitle;
      meta.content = previousDescription;
    };
  }, [title, description]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.key]);

  return (
    <div className="min-h-screen bg-background text-cream">
      <Navbar />
      <main className="bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.14),transparent_36rem)] px-4 pb-20 pt-32 sm:px-6 lg:px-8">
        <article className="mx-auto max-w-[900px] rounded-3xl border border-gold-200/30 bg-black/55 p-5 shadow-luxury sm:p-8 lg:p-10">
          <header className="mb-10 text-center">
            <p className="mb-3 text-sm font-semibold tracking-wide text-gold-200">Gameverse LLC</p>
            <h1 className="font-heading text-3xl font-black text-white sm:text-4xl md:text-5xl">{title}</h1>
            <p className="mt-4 text-sm text-cream/80">GoldenSweep.ai, version {version}</p>
          </header>
          <div className="policy-document">{children}</div>
          <div className="mt-10 text-center">
            <Link to="/" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-300 via-gold-200 to-gold-400 px-6 py-3 text-sm font-semibold text-black shadow-gold focus-visible:ring-2 focus-visible:ring-gold-200">
              <ArrowLeft size={17} aria-hidden="true" /> Back to Home
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
