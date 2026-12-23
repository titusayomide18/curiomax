"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, LoaderCircle, ShieldCheck } from "lucide-react";
import { experiences, formatPrice } from "@/products/catalog";

type Report = {
  identity: {
    title: string;
    subtitle: string;
    dimensions: Array<{
      key: "socialEnergy" | "decisionStyle" | "processingStyle" | "adaptability";
      low: string;
      high: string;
      score: number;
      description: string;
    }>;
  };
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
      } else if (payload.status === "failed" || !response.ok) {
        setRetry(true);
        setStatus(payload.error ?? "Your purchase is safe. Please wait a moment and retry report generation.");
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
        <header className="paid-report-header">
          <div className="panel-eyebrow">YOUR PERSONAL REPORT</div>
          <h2>{report.identity.title}</h2>
          <p>{report.identity.subtitle}</p>
        </header>

        <section className="paid-report-summary">
          <div className="panel-eyebrow">THE SHORT VERSION</div>
          <h3>{report.corePattern.heading}</h3>
          <p>{report.corePattern.narrative}</p>
        </section>

        <section className="paid-report-dimensions">
          <h3>Your four dimensions</h3>
          <p className="paid-report-section-intro">A snapshot of the tendencies reflected in your answers.</p>
          {report.identity.dimensions.map((dimension) => (
            <div className="paid-dimension" key={dimension.key}>
              <div className="paid-dimension-heading">
                <strong>{dimension.key === "socialEnergy" ? "Social energy" : dimension.key === "decisionStyle" ? "Decision style" : dimension.key === "processingStyle" ? "Processing style" : "Adaptability"}</strong>
                <span>{dimension.score}%</span>
              </div>
              <div className="paid-dimension-track">
                <span style={{ width: dimension.score + "%" }} />
              </div>
              <div className="paid-dimension-labels"><span>{dimension.low}</span><span>{dimension.high}</span></div>
            </div>
          ))}
        </section>

        <section className="paid-report-playbook">
          <div className="panel-eyebrow">PUT IT INTO PRACTICE</div>
          <h3>Four things worth trying</h3>
          <div className="paid-playbook-grid">
            {report.playbook.map((item) => (
              <article key={item.area}>
                <span>{item.area}</span>
                <h4>{item.action}</h4>
                <p>{item.reason}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="paid-report-explore">
          <div className="panel-eyebrow">EXPLORE THE DETAILS</div>
          <p className="paid-report-section-intro">The deeper explanations are here when you want them. Open only the sections that interest you.</p>
          <details>
            <summary>How you communicate</summary>
            <p>{report.communication.narrative}</p>
            <p><strong>What helps:</strong> {report.communication.helpfulApproach}</p>
            <p><strong>What may be misread:</strong> {report.communication.possibleMisread}</p>
            <p><strong>A useful adjustment:</strong> {report.communication.practicalAdjustment}</p>
          </details>
          <details>
            <summary>How you make decisions</summary>
            <p>{report.decisionMaking.narrative}</p>
            <p><strong>Ask yourself:</strong> {report.decisionMaking.balancingQuestion}</p>
          </details>
          <details>
            <summary>Your strengths in practice</summary>
            {report.strengthsInPractice.map((item) => (
              <article key={item.strength}>
                <h4>{item.strength}</h4>
                <p>{item.explanation}</p>
                <p><strong>For example:</strong> {item.everydayIllustration}</p>
                <p><strong>Keep in balance:</strong> {item.overuseRisk}</p>
              </article>
            ))}
          </details>
          <details>
            <summary>Friction points to watch</summary>
            {report.frictionPoints.map((item) => (
              <article key={item.pattern}>
                <h4>{item.pattern}</h4>
                <p>{item.whyItMayAppear}</p>
                <p><strong>Try this:</strong> {item.counterMove}</p>
              </article>
            ))}
          </details>
        </section>

        <section className="paid-report-reminder">
          <div className="panel-eyebrow">A NOTE TO REMEMBER</div>
          <p>{report.identityCard.atYourBestWhen}</p>
          <p>{report.identityCard.remember}</p>
          <p className="paid-report-disclaimer">This is a reflection based on your answers, not a clinical or scientifically validated assessment.</p>
        </section>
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
      <div className="unlock-trust"><Link href="/privacy">Privacy and data retention</Link></div>
      {status && <p className="privacy-note" role="status">{busy && <LoaderCircle size={14} />} {status}</p>}
      {retry && <button className="assessment-back" onClick={generateReport}>Retry report generation</button>}
      <div className="unlock-trust"><CheckCircle2 size={14} /> Your report is unlocked only after payment verification. A report-generation retry never charges you again.</div>
    </div>
  );
}
