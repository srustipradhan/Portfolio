// Receives contact enquiries and delivers them to Google Sheets (via GOOGLE_SCRIPT_URL)
// and/or email (via WEB3FORMS_ACCESS_KEY). Returns 501 if neither is configured so the
// browser falls back to opening the visitor's email app.
import { enquiryOptions } from "@/lib/data";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const allowedIntents = new Set(enquiryOptions);
const bad = (error, status = 400) => Response.json({ ok: false, error }, { status });
const str = (v, max) => String(v ?? "").trim().slice(0, max);

async function sendToSheet(url, payload) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    redirect: "follow",
    signal: AbortSignal.timeout(10000),
  });
  const text = await res.text();
  const emptyScriptReturn = /script completed but did not return anything/i.test(text);
  // Apps Script returns HTML pages on auth redirects or uncaught script errors even with HTTP 200
  if (!res.ok || res.url.includes("accounts.google.com") || (/^\s*</.test(text) && !emptyScriptReturn)) {
    throw new Error(`Sheet webhook error (${res.status})`);
  }
  try {
    const parsed = JSON.parse(text);
    if (parsed?.ok === false || parsed?.status === "error" || parsed?.result === "error") {
      throw new Error(parsed?.error || "Sheet script error");
    }
  } catch (e) {
    if (e instanceof Error && e.name !== "SyntaxError") throw e;
  }
}

async function sendToWeb3Forms(key, { name, email, phone, company, intent }) {
  const lines = [`What they want: ${intent}`, `Name: ${name}`, `Email: ${email}`, `Phone number: ${phone}`];
  if (company) lines.push(`Company name: ${company}`);

  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: key,
      name,
      email,
      subject: `New contact enquiry: ${intent} (${name})`,
      message: lines.join("\n"),
      from_name: "Portfolio contact",
    }),
    signal: AbortSignal.timeout(10000),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error("Web3Forms delivery error");
}

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return bad("Invalid request"); }
  if (body.company_hp) return Response.json({ ok: true }); // honeypot

  const name = str(body.name, 100);
  const email = str(body.email, 200);
  const phone = str(body.phone, 40);
  const company = str(body.company, 150);
  const intent = str(body.intent, 80);

  if (!name) return bad("Please enter your name.");
  if (!emailRe.test(email)) return bad("Please enter a valid email.");
  if (phone.replace(/\D/g, "").length < 7) return bad("Please enter a valid phone number.");
  if (!allowedIntents.has(intent)) return bad("Please select one option for what you're looking for.");

  const sheetUrl = process.env.GOOGLE_SCRIPT_URL?.trim();
  const web3Key = process.env.WEB3FORMS_ACCESS_KEY?.trim();
  if (!sheetUrl && !web3Key) {
    return Response.json({ ok: false, reason: "not-configured" }, { status: 501 });
  }

  const jobs = [];
  if (sheetUrl) {
    const now = new Date();
    const date = now.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    jobs.push(sendToSheet(sheetUrl, {
      name,
      email,
      phone,
      company,
      intent,
      date,
      submittedAt: now.toISOString(),
    }));
  }
  if (web3Key) {
    jobs.push(sendToWeb3Forms(web3Key, { name, email, phone, company, intent }));
  }

  const results = await Promise.allSettled(jobs);
  if (results.some((r) => r.status === "fulfilled")) {
    return Response.json({ ok: true });
  }
  for (const r of results) {
    if (r.status === "rejected") {
      console.error("Contact delivery failed:", r.reason?.message || r.reason);
    }
  }
  return bad("Could not send right now.", 502);
}
