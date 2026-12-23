import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="assessment-shell">
      <header className="container assessment-nav">
        <Link href="/" className="brand">curio<span>Max.</span></Link>
        <span className="assessment-nav-label">PRIVACY</span>
        <Link href="/experiences/the-unfiltered-you" className="exit-link">Back to experience</Link>
      </header>

      <article className="assessment-wrap" style={{ maxWidth: 760 }}>
        <div className="assessment-eyebrow"><span /> YOUR DATA, YOUR CHOICE</div>
        <h1>Privacy <span>Policy.</span></h1>
        <p>Last updated: 23 December 2026</p>

        <section className="assessment-panel">
          <h2>What we collect</h2>
          <p>curioMax does not require an account for The Unfiltered You. We store your assessment answers, the free snapshot generated from them, and—if you purchase it—the personalised report. We use a random, server-managed session cookie to reconnect your browser to that data. The cookie is HttpOnly and is not used for advertising or cross-site tracking.</p>

          <h2>Payments</h2>
          <p>If you unlock a report, your email address and payment details are submitted to Flutterwave through its hosted checkout. curioMax does not collect or store your card number or payment PIN. We receive transaction verification details so we can confirm payment and provide the report.</p>

          <h2>AI-generated reports</h2>
          <p>If you purchase a report, your assessment answers are processed by our AI service provider to generate the personalised report. We do not send your checkout email, session cookie or direct account identifiers as part of that report-generation request. The report is for entertainment and self-reflection, not clinical or scientifically validated assessment.</p>

          <h2>How long we keep data</h2>
          <ul>
            <li>Anonymous sessions remain active for up to 24 hours.</li>
            <li>Incomplete sessions and answers are deleted 7 days after session expiry.</li>
            <li>After a verified purchase, the paid report remains accessible for up to 30 days.</li>
            <li>Paid assessment answers and report content are deleted 30 days after verified payment.</li>
            <li>Payment transaction records may be retained separately for financial reconciliation, fraud prevention and legal or accounting obligations. After the 30-day report period, we remove the session association, checkout URL and customer email from the retained payment record where applicable.</li>
          </ul>
          <p>Scheduled database cleanup runs daily. Deletion windows are maximum retention periods; a customer-requested deletion can happen sooner.</p>

          <h2>Delete your data</h2>
          <p>You can request deletion using the <strong>Delete my data</strong> control on The Unfiltered You page. This removes your assessment answers, free snapshot and paid report, and clears the session cookie. Minimal payment transaction evidence may remain where it is needed for financial records. If a payment is still being confirmed, deletion may be delayed briefly so we do not lose or misclassify a transaction.</p>

          <h2>Service providers and security</h2>
          <p>We use Vercel to host the site, Supabase to store session and report data, Groq to process report-generation requests, and Flutterwave to handle hosted payments. These providers process information as needed to provide their services. Access to assessment and payment records is restricted to server-side operations; the database is not directly accessible to public browser roles. No security measure can guarantee absolute security, but we apply safeguards designed to protect the information we process.</p>

          <h2>Your choices</h2>
          <p>You may stop using the experience at any time. You can also clear the session cookie through your browser, though doing so may make your saved session inaccessible until it expires and is cleaned up.</p>
          <p>Questions about this policy or a deletion request can be raised through the Delete my data control on the experience page.</p>
        </section>
        <footer className="assessment-disclaimer"><Link href="/experiences/the-unfiltered-you">Return to The Unfiltered You</Link></footer>
      </article>
    </main>
  );
}
