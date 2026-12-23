"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, LoaderCircle, ShieldCheck } from "lucide-react";
import { experiences, formatPrice } from "@/products/catalog";

type Report = {
  identity: { title: string; subtitle: string };
  corePattern: { heading: string; narrative: string };
  communication: { narrative: string; helpfulApproach: string; possibleMisread: string; practicalAdjustment: string };
  decisionMaking: { narrative: string; balancingQuestion: string };
  strengthsInPractice: Array<{ strength: string; explanation: string; everydayIllustration: string; overuseRisk: string }>;
  frictionPoints: Array<{ pattern: string; whyItMayAppear: string; counterMove: string }>;
  playbook: Array<{ area: string; action: string; reason: string }>;
  identityCard: { atYourBestWhen: string; remember: string };
};

export default function PaidUnlock() {
  const product = experiences.find((item) => item.slug === "the-unfiltered-you")!;
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [retry, setRetry] = useState(false);

  useEffect(() => {
    const payment = new URLSearchParams(window.location.search).get("payment");
    if (payment === "verified") void generateReport();
    if (payment === "pending" || payment === "cancelled" || payment === "unverified" || payment === "failed") {
      void Promise.resolve().then(() => {
        setStatus(payment === "pending"
          ? "We're still confirming your payment. Refresh this page shortly."
          : "Payment was not confirmed. You can try checkout again.");
      });
    }
  }, []);

  async function generateReport() {
    setBusy(true);
    setRetry(false);
    setStatus("Payment verified. Preparing your personalised report...");
    try {
      const response = await fetch("/api/experiences/the-unfiltered-you/report", { method: "POST" });
      const payload = await response.json();
      if (payload.status === "completed" && payload.report) {
        setReport(payload.report as Report);
        setStatus("Your report is ready.");
      } else if (payload.status === "failed") {
        setRetry(true);
        setStatus(payload.error ?? "Your purchase is safe. Please retry report generation.");
      } else {
        setStatus("Your payment is confirmed. Your report is being prepared. Refresh shortly.");
      }
    } catch {
      setRetry(true);
      setStatus("Your payment is confirmed. We couldn't prepare the report yet. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  async function checkout() {
    setBusy(true);
    setStatus("");
    try {
      const response = await fetch("/api/experiences/the-unfiltered-you/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() })
      });
      const payload = await response.json();
      if (!response.ok || !payload.checkoutUrl) throw new Error(payload.error ?? "Unable to start checkout.");
      window.location.assign(payload.checkoutUrl as string);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to start checkout. Please try again.");
      setBusy(false);
    }
  }

  if (report) {
    return (
      <div className="paid-report">
        <div className="panel-eyebrow">YOUR PERSONAL REPORT</div>
        <h2>{report.identity.title}</h2>
        <p>{report.identity.subtitle}</p>
        <section><h3>{report.corePattern.heading}</h3><p>{report.corePattern.narrative}</p></section>
        <section><h3>How you communicate</h3><p>{report.communication.narrative}</p><p><strong>What helps:</strong> {report.communication.helpfulApproach}</p><p><strong>What may be misread:</strong> {report.communication.possibleMisread}</p><p><strong>A useful adjustment:</strong> {report.communication.practicalAdjustment}</p></section>
        <section><h3>How you make decisions</h3><p>{report.decisionMaking.narrative}</p><p><strong>Ask yourself:</strong> {report.decisionMaking.balancingQuestion}</p></section>
        <section><h3>Your strengths in practice</h3>{report.strengthsInPractice.map((item) => <article key={item.strength}><h4>{item.strength}</h4><p>{item.explanation}</p><p>{item.everydayIllustration}</p><p><strong>Watch the balance:</strong> {item.overuseRisk}</p></article>)}</section>
        <section><h3>Friction points to watch</h3>{report.frictionPoints.map((item) => <article key={item.pattern}><h4>{item.pattern}</h4><p>{item.whyItMayAppear}</p><p><strong>Try this:</strong> {item.counterMove}</p></article>)}</section>
        <section><h3>Your personal playbook</h3>{report.playbook.map((item) => <article key={item.area}><h4>{item.area}</h4><p>{item.action}</p><p>{item.reason}</p></article>)}</section>
        <section><h3>A note to remember</h3><p>{report.identityCard.atYourBestWhen}</p><p>{report.identityCard.remember}</p></section>
      </div>
    );
  }

  return (
    <div className="unlock-card">
      <div className="panel-eyebrow">YOUR PERSONAL REPORT</div>
      <h3>Go a little deeper.</h3>
      <p>Get your full personalised report: communication insights, strengths in practice, friction points and a practical playbook.</p>
      <label className="unlock-label" htmlFor="curiomax-checkout-email">Email for your payment receipt</label>
      <input id="curiomax-checkout-email" className="unlock-input" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
      <button className="assessment-primary unlock-button" disabled={busy || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())} onClick={checkout}>
        {busy ? "Please wait..." : "Unlock my report · " + formatPrice(product.price, product.currency)} <ArrowRight size={16} />
      </button>
      <div className="unlock-trust"><ShieldCheck size={15} /> Secure checkout hosted by Flutterwave. No curioMax account or subscription.</div>
      {status && <p className="privacy-note" role="status">{busy && <LoaderCircle size={14} />} {status}</p>}
      {retry && <button className="assessment-back" onClick={generateReport}>Retry report generation</button>}
      <div className="unlock-trust"><CheckCircle2 size={14} /> Your report is unlocked only after payment verification. A report-generation retry never charges you again.</div>
    </div>
  );
}
