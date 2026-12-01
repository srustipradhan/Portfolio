"use client";
import { useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { profile, enquiryOptions, services, techStackSummary } from "@/lib/data";

const ease = [0.16, 1, 0.3, 1];
const up = (d = 0) => ({ initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.7, delay: d, ease } });

const Ico = {
  mail: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M4 7l8 6 8-6" /></svg>,
  phone: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" /></svg>,
  in: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.5 8.7a1.9 1.9 0 110-3.8 1.9 1.9 0 010 3.8zM4.8 10h3.4v9.2H4.8zM10.2 10h3.2v1.3c.5-.9 1.6-1.5 3-1.5 3 0 3.6 1.9 3.6 4.4v4.9h-3.4v-4.3c0-1 0-2.4-1.5-2.4s-1.7 1.1-1.7 2.3v4.4h-3.4z" /></svg>,
  pin: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>,
};

function CopyBtn({ text }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1800); } catch {}
  };
  return <button type="button" className="copy" onClick={copy}>{done ? "Copied ✓" : "Copy"}</button>;
}

const tiles = [
  { cls: "lime", ico: "mail", label: "Email", value: profile.email, href: `mailto:${profile.email}`, copy: true },
  { cls: "orange", ico: "phone", label: "Phone", value: profile.phone, href: `tel:${profile.phone}`, copy: true },
  { cls: "white", ico: "in", label: "LinkedIn", value: "Srusti Saranjana Pradhan", href: profile.linkedin, external: true },
  { cls: "dark", ico: "pin", label: "Based in", value: profile.location },
];

const stroke = { fill: "none", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" };
const SERVICE_ICONS = [
  <svg key="phone" viewBox="0 0 24 24" {...stroke}><rect x="7" y="2.5" width="10" height="19" rx="2.2" /><path d="M11 18.5h2" /></svg>,
  <svg key="tablet" viewBox="0 0 24 24" {...stroke}><rect x="4" y="3" width="16" height="18" rx="2.4" /><path d="M10.5 18h3" /></svg>,
  <svg key="laptop" viewBox="0 0 24 24" {...stroke}><rect x="4" y="5" width="16" height="11" rx="1.6" /><path d="M2.5 19h19" /></svg>,
  <svg key="layers" viewBox="0 0 24 24" {...stroke}><path d="M12 3 3 8l9 5 9-5-9-5Z" /><path d="m3 12.5 9 5 9-5" /><path d="m3 16.5 9 5 9-5" /></svg>,
  <svg key="database" viewBox="0 0 24 24" {...stroke}><ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" /><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13" /><path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" /></svg>,
  <svg key="cloud" viewBox="0 0 24 24" {...stroke}><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.9 8.6 4.7 4.7 0 0 1 17 18H7Z" /></svg>,
  <svg key="bag" viewBox="0 0 24 24" {...stroke}><path d="M5 8h14l-1 12.5H6L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>,
];

const CODE_ICON = <svg key="code" viewBox="0 0 24 24" {...stroke}><path d="m8.5 7-5 5 5 5" /><path d="m15.5 7 5 5-5 5" /><path d="m13.5 5-3 14" /></svg>;
const buildItems = [
  { icon: SERVICE_ICONS[0], label: ["Mobile", "Apps"] },
  { icon: SERVICE_ICONS[2], label: ["Web", "Apps"] },
  { icon: SERVICE_ICONS[3], label: ["Backend", "Development"] },
  { icon: CODE_ICON, label: ["APIs & DB", "Integration"] },
  { icon: SERVICE_ICONS[5], label: ["Cloud", "Deployment"] },
  { icon: SERVICE_ICONS[6], label: ["App Store &", "Play Store"] },
];

const Sparkle = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0 14.2 9.8 24 12 14.2 14.2 12 24 9.8 14.2 0 12 9.8 9.8Z" fill="currentColor" /></svg>
);

const EMPTY = { name: "", email: "", phone: "", company: "", intent: "", company_hp: "" };

function OutlinedField({ id, label, optional, value, errorId, isInvalid, ...inputProps }) {
  const ghost = (
    <span className="ct-ghost">
      {label}
      {optional && <em>(optional)</em>}
    </span>
  );
  return (
    <div className={`ct-outlined${value ? " filled" : ""}`}>
      <label htmlFor={id}>
        {label}
        {optional && <em>(optional)</em>}
      </label>
      <input
        id={id}
        value={value}
        aria-invalid={isInvalid ? "true" : undefined}
        aria-describedby={isInvalid && errorId ? errorId : undefined}
        {...inputProps}
      />
      <span className="ct-ring" aria-hidden="true">
        <span className="ct-r-left" />
        <span className="ct-r-gap">{ghost}</span>
        <span className="ct-r-right" />
      </span>
      <span className="ct-frame" aria-hidden="true">
        <span className="ct-left" />
        <span className="ct-gap">{ghost}</span>
        <span className="ct-right" />
      </span>
    </div>
  );
}

function Form() {
  const baseId = useId();
  const formRef = useRef(null);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | mailto | error
  const [err, setErr] = useState("");
  const [invalid, setInvalid] = useState("");
  const [d, setD] = useState(EMPTY);
  const set = (k, v) => {
    setD((x) => ({ ...x, [k]: v }));
    setErr("");
    setInvalid((cur) => (cur === k ? "" : cur));
  };

  const validate = () => {
    if (!d.name.trim()) return { field: "name", msg: "Please enter your name." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) return { field: "email", msg: "Please enter a valid email." };
    if (d.phone.replace(/\D/g, "").length < 7) return { field: "phone", msg: "Please enter a valid phone number." };
    if (!d.intent) return { field: "intent", msg: "Please select one option for what you're looking for." };
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    const issue = validate();
    if (issue) {
      setInvalid(issue.field);
      setErr(issue.msg);
      const target = formRef.current?.querySelector(`[name="${issue.field}"], [data-field="${issue.field}"] [role="radio"]`);
      target?.focus();
      return;
    }
    setInvalid("");
    setStatus("sending"); setErr("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(d),
      });
      if (res.status === 501) {
        const subject = encodeURIComponent(`New enquiry: ${d.intent} (${d.name.trim()})`);
        const lines = [
          `What I'm looking for: ${d.intent}`,
          `Name: ${d.name.trim()}`,
          `Email: ${d.email.trim()}`,
          `Phone number: ${d.phone.trim()}`,
        ];
        if (d.company.trim()) lines.push(`Company name: ${d.company.trim()}`);
        window.location.href = `mailto:${profile.email}?subject=${subject}&body=${encodeURIComponent(lines.join("\n"))}`;
        return setStatus("mailto");
      }
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "Something went wrong.");
      setStatus("sent");
    } catch (e) {
      setErr(e.message || "Something went wrong.");
      setStatus("error");
    }
  };

  const reset = () => { setD(EMPTY); setStatus("idle"); setErr(""); setInvalid(""); };
  const done = status === "sent" || status === "mailto";
  const first = d.name.trim().split(" ")[0];
  const errId = `${baseId}-err`;

  return (
    <motion.div className="form-card" id="start-project" data-scroll-offset="112" {...up(0.15)}>
      <AnimatePresence mode="wait">
        {done ? (
          <motion.div key="ok" className="form-ok" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 160, damping: 16 }}>
            <div className="ok-ring">
              <svg viewBox="0 0 80 80" width="60" height="60"><motion.path d="M20 42 L34 56 L60 26" fill="none" stroke="var(--black)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.25 }} /></svg>
            </div>
            <h3>{status === "sent" ? `Thanks${first ? `, ${first}` : ""}!` : "Almost there!"}</h3>
            <p>{status === "sent" ? `I've received your details (${d.intent}) and will reply to ${d.email} shortly.` : "Your email app should have opened with your details. Just press send."}</p>
            <button type="button" className="again" onClick={reset}>Send another message</button>
          </motion.div>
        ) : (
          <motion.div key="form" exit={{ opacity: 0 }} className="ct-form-wrap">
            <div className="form-head">
              <h3 id={`${baseId}-head`}>Get in touch</h3>
              <p>Fill in your contact details and choose what you need.</p>
            </div>

            <form ref={formRef} onSubmit={submit} className="ct-form" aria-labelledby={`${baseId}-head`} noValidate>
              <div className="row2">
                <OutlinedField
                  id={`${baseId}-name`}
                  name="name"
                  label="Your name"
                  value={d.name}
                  onChange={(e) => set("name", e.target.value)}
                  maxLength={100}
                  placeholder="Jane Doe"
                  autoComplete="name"
                  isInvalid={invalid === "name"}
                  errorId={errId}
                  required
                />
                <OutlinedField
                  id={`${baseId}-email`}
                  name="email"
                  type="email"
                  label="Email"
                  value={d.email}
                  onChange={(e) => set("email", e.target.value)}
                  maxLength={200}
                  placeholder="jane@company.com"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  isInvalid={invalid === "email"}
                  errorId={errId}
                  required
                />
              </div>

              <div className="row2">
                <OutlinedField
                  id={`${baseId}-phone`}
                  name="phone"
                  type="tel"
                  label="Phone number"
                  value={d.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  maxLength={40}
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                  isInvalid={invalid === "phone"}
                  errorId={errId}
                  required
                />
                <OutlinedField
                  id={`${baseId}-company`}
                  name="company"
                  label="Company name"
                  optional
                  value={d.company}
                  onChange={(e) => set("company", e.target.value)}
                  maxLength={150}
                  placeholder="Company name"
                  autoComplete="organization"
                />
              </div>

              <div className="field" data-field="intent">
                <span id={`${baseId}-intent`}>What are you looking for? <em>(select one)</em></span>
                <div className="chips" role="radiogroup" aria-labelledby={`${baseId}-intent`} aria-describedby={invalid === "intent" && err ? errId : undefined}>
                  {enquiryOptions.map((o) => {
                    const on = d.intent === o;
                    return (
                      <motion.button
                        type="button"
                        key={o}
                        role="radio"
                        aria-checked={on}
                        className={on ? "chip on" : "chip"}
                        onClick={() => set("intent", o)}
                        whileTap={{ scale: 0.95 }}
                      >
                        {on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="tick">✓</motion.span>}
                        {o}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <input tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" value={d.company_hp} onChange={(e) => set("company_hp", e.target.value)} />

              <AnimatePresence>
                {err && <motion.p id={errId} role="alert" className="form-err" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>{err}{status === "error" && <> You can also email <a href={`mailto:${profile.email}`}>{profile.email}</a>.</>}</motion.p>}
              </AnimatePresence>

              <motion.button type="submit" className="send" disabled={status === "sending"} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                {status === "sending" ? <span className="spin" /> : <>Send message <span>↗</span></>}
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Contact() {
  return (
    <>
      <section className="contact" id="contact">
        <div className="inner">
          <div className="label">( 05 ) Contact</div>
          <div className="ct-head">
            <motion.h2 className="ct-title" {...up()}>Let&apos;s work<br /><span>together.</span></motion.h2>
            <motion.div className="ct-avail" {...up(0.1)}><i /> Open to roles &amp; opportunities</motion.div>
          </div>

          <div className="ct-grid">
            <div className="ct-tiles">
              <motion.p className="ct-intro" {...up()}>Looking to hire, collaborate, or work together? Leave your details or reach me directly.</motion.p>
              <div className="ct-rows">
                {[tiles.slice(0, 2), tiles.slice(2, 4)].map((row, r) => (
                  <div className="ct-row" key={r}>
                    {row.map((t, i) => {
                      const inner = (
                        <>
                          <div className="tile-ico">{Ico[t.ico]}</div>
                          <div className="tile-text"><small>{t.label}</small><b>{t.value}</b></div>
                        </>
                      );
                      return (
                        <motion.div key={t.label} className={`tile ${t.cls}`} {...up(0.08 * (r * 2 + i))} whileHover={t.href ? { y: -6 } : undefined} whileTap={t.href ? { scale: 0.97 } : undefined}>
                          {t.href ? (
                            <a className="tile-main" href={t.href} target={t.external ? "_blank" : undefined} rel="noreferrer">{inner}<span className="go">↗</span></a>
                          ) : <div className="tile-main">{inner}</div>}
                          {t.copy && <CopyBtn text={t.value} />}
                        </motion.div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
            <Form />
          </div>

          <motion.div className="cap" {...up(0.1)}>
            <svg className="cap-deco" viewBox="0 0 1200 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <ellipse cx="900" cy="150" rx="330" ry="150" fill="none" stroke="rgba(244,241,234,.035)" strokeWidth="1.5" transform="rotate(-18 900 150)" />
              <ellipse cx="930" cy="160" rx="300" ry="120" fill="none" stroke="rgba(244,241,234,.02)" strokeWidth="1.5" transform="rotate(-18 930 160)" />
            </svg>
            <div className="cap-grid">
              <div className="cap-intro">
                <div className="cap-label">What I can build for you</div>
                <h3>From concept to launch,<em>across every layer.</em></h3>
              </div>

              <ul className="cap-services">
                {buildItems.map((b) => (
                  <li key={b.label.join(" ")} className="cap-item">
                    {b.icon}
                    <span>{b.label[0]}<br />{b.label[1]}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="cap-bottom">
              <span className="cap-stack-title">Tech Stack</span>
              <span className="cap-stack-line" aria-hidden="true" />
              <ul className="cap-stack">
                {techStackSummary.split(" · ").map((t) => <li key={t}>{t}</li>)}
              </ul>
              <a href="#start-project" className="cap-go" aria-label="Start a project">
                <Sparkle className="cap-go-star" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>
      <footer className="foot"><span>© {profile.name}</span><span>Built with Next.js &amp; Framer Motion</span></footer>
    </>
  );
}
