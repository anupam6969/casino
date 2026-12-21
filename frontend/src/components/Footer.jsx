import { Link } from "react-router-dom";
import { CheckCircle2, MapPin, Phone } from "lucide-react";
import logoImg from "../data/images/logo.png";

const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/1BSDn4Zd4V/",
    icon: FacebookIcon,
    colorClass: "text-[#1877F2]",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/goldensweepcasino",
    icon: InstagramIcon,
    colorClass: "",
  },
  {
    label: "Telegram",
    href: "https://t.me/goldensweep",
    icon: TelegramIcon,
    colorClass: "text-[#26A5E4]",
  },
];

const linkGroups = [
  {
    title: "Explore",
    links: [
      { label: "Home", to: "/" },
      { label: "About Us", to: "/about-us" },
      { label: "Games", href: "/#games" },
      { label: "Login", to: "/sign-in" },
      { label: "Sign Up", to: "/sign-up" },
    ],
  },
  {
    title: "Legal & Privacy",
    links: [
      { label: "Terms of Use", to: "/terms-and-conditions" },
      { label: "Privacy Policy", to: "/privacy-policy" },
      { label: "SSL Policy", to: "/ssl-policy" },
    ],
  },
  {
    title: "Gaming & Promotions",
    links: [
      { label: "Responsible Gaming", to: "/responsible-gaming" },
      { label: "Promotion Policy", to: "/promotion-policy" },
      { label: "Official Rules", to: "/official-rules" },
      { label: "Sweepstakes Rules", to: "/sweepstakes-rules" },
    ],
  },
  {
    title: "Payments & Compliance",
    links: [
      {
        label: "Refund & Cancellation",
        to: "/refund-cancellation-policy",
      },
      { label: "AML, CFT and Sanctions Policy", to: "/aml-policy" },
      { label: "Records Retention Policy", to: "/records-retention-policy" },
    ],
  },
];

const contactInfo = {
  address: {
    line1: "Gameverse LLC",
    line2: "16192 Coastal Highway",
    line3: "Lewes, Delaware 19958, United States",
  },
  phone: "+1 (972) 535-9119",
};

function FooterHeading({ children }) {
  return (
    <h3 className="flex items-center justify-start gap-3 text-xs font-semibold uppercase tracking-wide text-white">
      <span
        className="h-4 w-1 rounded-full bg-yellow-500"
        aria-hidden="true"
      />
      {children}
    </h3>
  );
}

function FooterLink({ link }) {
  const className =
    "inline-flex min-h-10 items-center justify-start text-gray-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500";

  if (link.to || link.href?.startsWith("/")) {
    return (
      <Link to={link.to || link.href} className={className}>
        {link.label}
      </Link>
    );
  }

  return (
    <a href={link.href} className={className}>
      {link.label}
    </a>
  );
}

function FacebookIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M14.2 8.5h2.5V4.4A18.8 18.8 0 0 0 13.1 4c-3.6 0-6 2.2-6 6.2V14H3v4.6h4.1V24h5v-5.4H16l.7-4.6h-4.6v-3.3c0-1.3.4-2.2 2.1-2.2Z" />
    </svg>
  );
}

function InstagramIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient
          id="instagram-icon-gradient"
          x1="4"
          y1="20"
          x2="20"
          y2="4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FEDA75" />
          <stop offset="0.28" stopColor="#FA7E1E" />
          <stop offset="0.52" stopColor="#D62976" />
          <stop offset="0.76" stopColor="#962FBF" />
          <stop offset="1" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <rect
        x="3.2"
        y="3.2"
        width="17.6"
        height="17.6"
        rx="5.2"
        stroke="url(#instagram-icon-gradient)"
        strokeWidth="1.8"
      />
      <circle
        cx="12"
        cy="12"
        r="4.2"
        stroke="url(#instagram-icon-gradient)"
        strokeWidth="1.8"
      />
      <circle
        cx="17.4"
        cy="6.7"
        r="1.1"
        fill="url(#instagram-icon-gradient)"
      />
    </svg>
  );
}

function TelegramIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M21.7 4.6 18.5 20c-.2 1.1-.9 1.4-1.9.8l-5.1-3.8-2.4 2.4c-.3.3-.6.6-1.2.6l.4-5.2L17.7 7c.4-.4-.1-.6-.7-.3L5.5 13.9.5 12.3c-1.1-.3-1.1-1.1.2-1.6L20.2 3.2c.9-.3 1.7.2 1.5 1.4Z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer id="support" className="w-full bg-slate-950 text-white">
      <div className="flex h-[3px] w-full" aria-hidden="true">
        <div className="h-full flex-1 bg-gradient-to-r from-teal-400 to-emerald-400" />
        <div className="h-full flex-1 bg-gradient-to-r from-purple-500 to-blue-500" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        {/* Brand */}
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <Link
            to="/"
            aria-label="GoldenSweep home"
            className="inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500"
          >
            <img
              src={logoImg}
              alt="GoldenSweep Casino"
              className="h-24 w-auto max-w-[240px] object-contain sm:h-32 lg:h-36"
              loading="lazy"
            />
          </Link>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-gray-300">
            <CheckCircle2 className="h-4 w-4 text-gray-100" />
            Official Platform
          </div>

          <p className="mt-6 max-w-md text-sm leading-7 text-gray-400">
            Play for free. No purchase is necessary to enter or win.
            Eligible players can redeem qualifying Redeemable Credits (RC) for prizes
            under the Official Sweepstakes Rules.
          </p>

          {/* Social links */}
          <div className="mt-7 flex items-center justify-center gap-3">
            {socialLinks.map(
              ({ label, href, icon: Icon, colorClass }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`GoldenSweep on ${label}`}
                  className={`grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.05] transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 ${colorClass}`}
                >
                  <Icon className="h-5 w-5" />
                </a>
              )
            )}
          </div>
        </div>

        {/* Organized footer categories */}
        <div className="mt-10 grid grid-cols-1 gap-8 text-left sm:grid-cols-2 md:mt-14 md:grid-cols-3 lg:grid-cols-5">
          {linkGroups.map((group) => {
            const headingId = `${group.title
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")}-footer-heading`;

            return (
              <section key={group.title} aria-labelledby={headingId}>
                <FooterHeading>
                  <span id={headingId}>{group.title}</span>
                </FooterHeading>

                <ul className="mt-4 space-y-1 text-[13px] leading-5 sm:text-sm md:mt-5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <FooterLink link={link} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}

          {/* Contact */}
          <section aria-labelledby="contact-footer-heading">
            <FooterHeading>
              <span id="contact-footer-heading">Contact</span>
            </FooterHeading>

            <ul className="mt-4 space-y-2 text-[12px] leading-5 sm:text-[13px] md:mt-5">
              <li className="flex items-start gap-1.5 text-gray-400">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Operating address</strong><br />
                  {contactInfo.address.line1}
                  <br />
                  {contactInfo.address.line2}
                  <br />
                  {contactInfo.address.line3}
                </span>
              </li>

              <li>
                <a
                  href={`tel:${contactInfo.phone.replace(/[^+\d]/g, "")}`}
                  className="inline-flex min-h-10 items-center justify-start gap-1.5 text-gray-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500"
                >
                  <Phone className="h-4 w-4 shrink-0" />
                  {contactInfo.phone}
                </a>
              </li>
            </ul>
          </section>
        </div>

        {/* Disclaimer and copyright */}
        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 py-6 text-center text-xs leading-6 text-gray-500 md:mt-14 md:flex-row md:items-center md:justify-between md:text-left">
          <p className="max-w-3xl">
            No purchase necessary. Void where prohibited. Must be 18+ to
            play. Bonus and coin availability may vary by account and
            jurisdiction.
          </p>

          <p className="shrink-0">
            &copy; 2026{" "}
            <span className="font-bold text-white">
              GOLDENSWEEP CASINO.
            </span>{" "}
            All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
