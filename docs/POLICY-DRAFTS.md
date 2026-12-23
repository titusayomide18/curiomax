# curioMax — Customer Policy Drafts

**Status: INTERNAL DRAFT — NOT APPROVED FOR PUBLICATION**  
Prepared: 23 December 2026  
Applies initially to: curioMax / MaxFlow Codes, Nigeria-first launch

These drafts are working material, not legal advice or a representation of regulatory compliance. The operator's legal name has now been supplied, but do not publish them until the approved address/place of business, final provider data flows, payment-provider production terms and applicable Nigerian legal requirements have been verified.

## Known operating details

- Product brand: curioMax
- Public-facing operating/brand name: MaxFlow Codes
- Legal operator: **Titus Ayomide**.
- Operating arrangement: initially under Titus Ayomide's existing personal identity; no separate registered entity is being claimed.
- Support contact: maxflowcodes@gmail.com (owner confirmed access and regular monitoring)
- Initial market: Nigeria
- Initial paid experience: The Unfiltered You
- Initial public price: NGN 200
- Payment provider: Flutterwave hosted checkout; current integration is sandbox-tested only.
- Hosting: Vercel
- Database/session storage: Supabase
- AI report processing: Groq

## Required details still missing

1. **Residence or place-of-business address:** Gwarimpa 1, Abuja, FCT, Nigeria is the approved working location descriptor. Confirm with Nigerian counsel whether this neighbourhood-level disclosure is legally sufficient. Do not invent a street address or publish a private residential address without considering privacy and safety.
3. **Provider processing and international transfers:** Supabase confirms the database is hosted in the selected AWS region (the curioMax project is eu-west-2 / London), while some support and operational processing may occur outside that region. Groq's Trust Center states data centres are in the US, Australia, Canada, Finland and Saudi Arabia and that API inputs/outputs may be retained for 30 days unless Zero Data Retention is enabled or another exception applies. Confirm the applicable Vercel, Supabase, Groq and Flutterwave contracting entities, current subprocessors, processing locations, contractual safeguards and the documented transfer basis under NDPA sections 41–42. Verify Groq Zero Data Retention configuration; do not claim it is enabled until confirmed.
4. **Final refund handling:** confirm the operational process, who executes refunds in Flutterwave, reconciliation evidence and customer response expectations.
5. **Age and eligibility:** confirm any age restrictions or parental-consent requirements applicable to this service and payment flow.

---

# Draft Privacy Policy

**Last updated:** [publication date]

## 1. Who operates this service

curioMax is an online collection of interactive digital experiences operated under the public-facing brand **MaxFlow Codes**.

**Legal data controller/operator:** Titus Ayomide  
**Residence or place of business:** Gwarimpa 1, Abuja, FCT, Nigeria (working location descriptor; legal sufficiency and precise disclosure pending confirmation)  
**Privacy and support contact:** [maxflowcodes@gmail.com]

MaxFlow Codes is the operating brand and is not represented as a separately incorporated or registered legal entity. This notice must be completed with the legally required operator details before publication.

## 2. Information we process

Depending on how you use the service, we may process:

- **Assessment information:** answers you submit, completion status, generated snapshot and any paid report.
- **Session information:** a random, server-managed session identifier stored in an HttpOnly cookie, plus its server-side hash and expiry.
- **Checkout information:** the email address you enter for a Flutterwave checkout and the payment reference, transaction ID, amount, currency, status and verification timestamps returned or recorded for reconciliation.
- **Technical and security information:** limited request metadata used to operate the service and protect it from abuse. Rate-limit identifiers are HMAC-derived rather than stored as raw IP addresses or session identifiers.
- **Support correspondence:** information you choose to include when contacting us.

Do not submit passwords, payment-card details, government identifiers or other information that the experience does not request.

## 3. Why and on what basis we process information

The proposed purposes and lawful bases, which must be confirmed in the final legal review, are:

- To create and maintain your anonymous session, store your answers and deliver the requested experience or report — performance of a contract or steps taken at your request.
- To initiate and verify payment, provide the purchased report, prevent duplicate charges and reconcile transactions — performance of a contract and, where applicable, compliance with legal obligations.
- To protect the service, prevent abuse, investigate suspicious activity and maintain system integrity — legitimate interests, subject to applicable balancing and legal requirements.
- To respond to support requests, deletion requests, disputes and legal claims — performance of a contract, legitimate interests and/or compliance with legal obligations as applicable.

We do not use assessment answers to make decisions about eligibility for employment, credit, insurance, education or other legal or similarly significant outcomes.

## 4. AI-assisted report generation

If you purchase an AI-assisted report, your assessment answers are sent to our AI service provider, Groq, for report generation. We do not intentionally include your checkout email, raw session cookie or direct account identifier in the report-generation prompt.

The Unfiltered You is an entertainment and self-reflection experience. It is not a clinical, medical, diagnostic or scientifically validated psychological assessment. Its generated descriptions may be incomplete or inaccurate and should not be treated as professional advice.

## 5. Service providers and recipients

We use service providers to operate the experience:

- **Vercel** — website hosting and application delivery.
- **Supabase** — database, anonymous session and report storage, and scheduled cleanup.
- **Groq** — AI report generation when a report is purchased.
- **Flutterwave** — hosted checkout and payment processing.

These providers receive or process information needed for their respective services. Their applicable terms, privacy notices, contracting entities, processing locations and any cross-border transfer safeguards must be checked before launch. We may also disclose information where required by law or necessary to establish, exercise or defend legal claims.

## 6. Retention

The current technical retention design is:

- Anonymous sessions are active for up to 24 hours unless a verified purchase extends access for the paid-report period.
- Incomplete sessions and answers are scheduled for deletion 7 days after session expiry.
- A verified purchaser can access the paid report for up to 30 days after payment.
- Paid assessment answers and report content are scheduled for deletion 30 days after verified payment.
- Minimal payment evidence may be retained separately for financial reconciliation, fraud prevention, accounting or legal obligations. Where applicable, the session association, checkout URL and customer email are scrubbed after the 30-day report period.
- Scheduled cleanup runs daily.

These periods describe the current implementation. They must be checked against actual provider backups, logs and legal retention duties before this notice is finalized. A longer legally required retention period may apply to limited transaction records.

## 7. Your rights and choices

Subject to applicable law, you may have rights to request access to your personal data, correction, erasure, restriction of processing, objection to certain processing, data portability where applicable, and withdrawal of consent where processing relies on consent. You may also have the right to complain to the Nigeria Data Protection Commission.

To make a privacy request, email **maxflowcodes@gmail.com** and describe the request. Do not send card numbers, passwords or other sensitive credentials. We may need proportionate information to locate the relevant session and verify that the request concerns your data.

You can use the **Delete my data** control on The Unfiltered You experience. Deletion may be delayed while an ambiguous payment is reconciled so that transaction evidence is not incorrectly removed. Minimal payment records may remain where a lawful retention basis applies.

## 8. Cookies and session storage

The experience uses an essential HttpOnly session cookie to reconnect your browser to saved answers and reports. It is not intended for advertising or cross-site tracking. Clearing the cookie may make your saved session inaccessible from that browser; server-side records are still removed according to the retention schedule unless you request deletion sooner.

## 9. Security

We apply technical and organisational safeguards designed to restrict access to personal data, including server-side database access controls, session ownership checks, limited retention and abuse protection. No online service can guarantee absolute security.

## 10. Children

[INSERT AGE/ELIGIBILITY RULE AFTER LEGAL REVIEW.] Do not publish an age statement until the applicable requirements and product design have been confirmed.

## 11. Changes and contact

We may update this notice when the service or its processing changes. The current version and its effective date will be published on this page.

Privacy questions and requests: **maxflowcodes@gmail.com**  
Data controller/operator: Titus Ayomide  
Residence or place of business: Gwarimpa 1, Abuja, FCT, Nigeria (working location descriptor; legal sufficiency and precise disclosure pending confirmation)

---

# Draft Terms of Service

**Last updated:** [publication date]

## 1. About these terms

These terms apply to your use of curioMax, an online collection of interactive digital experiences operated under the public-facing brand **MaxFlow Codes**.

**Legal operator:** Titus Ayomide  
**Residence or place of business:** Gwarimpa 1, Abuja, FCT, Nigeria (working location descriptor; legal sufficiency and precise disclosure pending confirmation)  
**Contact:** maxflowcodes@gmail.com

MaxFlow Codes is a public-facing operating brand, not a claim that a separate company has been incorporated or registered. Complete the operator details before publication.

By using an experience, you agree to these terms to the extent permitted by applicable law. If you do not agree, do not use the service.

## 2. What the service provides

curioMax offers interactive digital experiences. The initial paid experience, **The Unfiltered You**, uses your answers to produce an entertainment and self-reflection snapshot and, where purchased, an AI-assisted personalized report.

The experience is not a medical, mental-health, clinical, diagnostic or scientifically validated psychological assessment. It does not provide professional, legal, financial, medical or relationship advice. Do not rely on its output for consequential decisions.

We aim to describe each experience, its deliverable, price and material limitations clearly before checkout. Features may change, but changes do not remove rights you already have under applicable law.

## 3. Price and payment

The initial public price for The Unfiltered You is **NGN 200**. The price and currency shown at checkout before you pay are the terms for that purchase. Any future price change applies prospectively and will be displayed before a new purchase.

Payments are processed through Flutterwave hosted checkout. curioMax does not ask you to provide your card number or payment PIN directly to the curioMax website. A payment is treated as successful only after server-side verification with the payment provider. A browser redirect or screenshot alone does not establish payment.

Enter an email address you can access so the payment provider can send relevant checkout or receipt information. This does not create a curioMax account.

If your payment remains pending or unconfirmed, do not repeatedly attempt payment. Contact **maxflowcodes@gmail.com** with the checkout email, approximate transaction time and provider reference if available. Never email your card number, PIN or password.

## 4. Delivery

After successful server-side payment verification, we make the purchased report available through the anonymous browser session used for the experience. Report generation may take a short time. If the report is not immediately available, use the on-page retry/recovery option or contact support rather than paying again.

We will make reasonable efforts to recover a report-generation failure without charging you again. If we cannot deliver the purchased report after reasonable recovery attempts, the approved policy is to refund the verified payment, subject to applicable law and the payment provider's process.

## 5. Refunds, cancellations and consumer rights

Our refund approach is:

- **Report cannot be delivered:** if a verified payment has been received but we cannot deliver the purchased report after reasonable recovery attempts, we will arrange a full refund.
- **Duplicate successful charge:** we will arrange a refund of the duplicate charge.
- **Pending or unconfirmed payment:** we will first reconcile the transaction with Flutterwave. A pending status is not treated as proof that payment failed or succeeded.
- **Successfully delivered report:** a change of mind alone does not create an automatic blanket refund under our voluntary policy. This does not limit any mandatory rights or remedies you have under applicable consumer-protection law, including remedies for a service that fails to meet required standards or was misrepresented.

To request help or a refund, email **maxflowcodes@gmail.com**. Include the checkout email, transaction reference or provider transaction ID if available, the date and amount, and a concise description of the issue. Do not include payment-card details or PINs.

We will review the provider transaction and delivery records before confirming the outcome. Any refund timing depends on verification and the payment provider and receiving financial institution. We will communicate the outcome and any available processing information. We will not promise a fixed refund-processing period until the provider's current process has been confirmed.

This section is not intended to exclude, restrict or waive rights that cannot lawfully be excluded.

## 6. Your use of the service

You agree not to misuse the service, interfere with its operation, attempt unauthorised access, submit malicious content, abuse payment or report-generation flows, or use the service in violation of applicable law.

You are responsible for using a browser and device that can access the experience and for keeping access to your browser session private. The initial experience does not require a registered curioMax account.

## 7. Intellectual property

The curioMax name, branding, website design, software, question sets and report presentation are owned by or licensed to the operator, except for third-party materials identified as such. You may use your personal result for private purposes and share it using the sharing features provided. You may not copy, resell, redistribute or commercially exploit the service or its materials without permission, except where applicable law allows.

## 8. Availability and changes

We may maintain, update or temporarily suspend parts of the service for security, maintenance, provider outages or operational reasons. We will not use this clause to avoid obligations relating to a purchase already accepted. If a purchased report cannot be delivered after reasonable recovery attempts, the refund approach in section 5 applies.

## 9. Disclaimers and liability

The experiences are provided for entertainment and self-reflection. We do not guarantee that an AI-generated report is complete, error-free or suitable for a particular purpose. Nothing in these terms excludes liability or consumer rights that cannot lawfully be excluded or limited.

## 10. Privacy

Our processing of personal data is described in the Privacy Policy at **/privacy**. Read it before using the service.

## 11. Complaints and support

Contact **maxflowcodes@gmail.com** first so we can investigate and attempt to resolve the issue. You may also have the right to approach the relevant Nigerian regulator or dispute-resolution body. Nothing in these terms prevents you from exercising that right.

## 12. Governing law

These terms are intended to be governed by the laws of the Federal Republic of Nigeria, subject to mandatory consumer protections and any applicable rules on jurisdiction.

## 13. Updates

We may revise these terms as the service develops. The current version and effective date will be published on this page. Material changes will not retrospectively remove rights already accrued.

---

# Draft Refund and Cancellation Policy

**Status: proposed customer-facing wording, pending legal and operational review.**

For support or refund requests, email **maxflowcodes@gmail.com**.

1. **We cannot deliver your paid report:** after a verified payment, we will make reasonable attempts to recover or generate the report. If we cannot deliver it, we will arrange a full refund.
2. **You were charged twice:** we will verify the transactions and arrange a refund of the duplicate successful charge.
3. **Your payment is pending:** we will check the transaction with Flutterwave before deciding whether a payment was successful, failed or needs further investigation. Please do not make repeated payments while the status is unclear.
4. **You received the report but changed your mind:** our voluntary policy does not promise an automatic change-of-mind refund for a successfully delivered report. This does not affect any rights or remedies that applicable law gives you.
5. **How to contact us:** send the checkout email, transaction reference or provider transaction ID if available, payment date and amount, and a short description of the issue. Never send your card number, PIN or password.
6. **Processing:** we will review the transaction and report-delivery records, explain the outcome and initiate any approved refund through the applicable payment-provider process. The time for funds to appear may depend on Flutterwave and the receiving financial institution; no fixed timeline is promised until confirmed.

This policy does not exclude or limit any mandatory rights under Nigerian consumer-protection law.

---

## Publication checklist

- [x] Insert legal operator name: Titus Ayomide.
- [ ] Confirm whether the working location descriptor Gwarimpa 1, Abuja, FCT, Nigeria is legally sufficient, or obtain an appropriate more precise public business address without exposing a private residential address unnecessarily.
- [ ] Obtain Nigerian legal review of the Privacy Policy, Terms and refund language.
- [ ] Confirm age/eligibility rules.
- [ ] Confirm actual provider contracting entities, data processing locations, international transfers and current privacy terms.
- [ ] Confirm Flutterwave production refund workflow, settlement and realistic refund-processing expectations.
- [ ] Confirm the curioMax Vercel project is on a plan permitted for commercial use. The currently surfaced Vercel team is Hobby and no curiomax project appeared in the connected project listing; verify the actual deployment/account scope. Vercel's Hobby terms restrict use to personal/non-commercial use.
- [ ] Verify that the retention periods match production database, backups, logs and provider retention, including Groq's stated 30-day API input/output retention unless ZDR or another exception applies.
- [ ] Confirm the data-subject request and complaint handling process, including NDPC escalation information.
- [ ] Add public navigation links to Terms, Privacy and Refunds only after the pages are complete and approved.
- [ ] Record the approved effective date and retain a copy of each published version.


---

## Verification addendum — 23 December 2026

This addendum records current provider-documentation checks. It does not convert the drafts into approved legal notices.

### Vercel plan restriction

Vercel's current Terms of Service state that Hobby-plan use is limited to personal or non-commercial use. Its pricing page likewise describes Hobby as personal/non-commercial and Pro as the plan for professional developers, freelancers and businesses. Because curioMax sells digital reports, do not deploy or operate its commercial production service on Hobby. The currently connected account/team is Hobby, and the user confirms curioMax has not been deployed. No project creation, deployment, plan change or billing action is authorized by this note. Before production deployment, either obtain a Vercel plan that permits commercial use or select another host whose current terms permit this use. The current listed Vercel Pro price is USD 20/month before applicable taxes; verify price and terms again at the time of purchase.

### Groq data retention

Groq's Trust Center states that API inputs and outputs may be stored for 30 days unless Zero Data Retention (ZDR) is enabled, or another stated exception applies. Groq states customers can enable ZDR in the console's Data Controls page, and Global ZDR prevents customer-data retention across GroqCloud. The curioMax account's actual ZDR setting has not yet been inspected. Until verified, describe the provider's 30-day retention possibility accurately and do not claim ZDR is enabled. Reconcile this provider retention with the site's own 30-day deletion schedule and document the actual prompt fields sent to Groq.

### Flutterwave refunds

Flutterwave's current refund documentation says a refund API response may indicate that a refund was initiated; the status and disbursement destination must be tracked to determine the final outcome. The documented statuses include processing, pending payment-method-specific states, completed, and payment-method-specific completed states. A generic completed response is not necessarily proof that the customer has received the funds. The documentation currently lists indicative completion periods by payment method, but curioMax should not publish a fixed promise until its production account, payment methods and refund workflow are confirmed. Refunds below NGN 100 are not accepted by the documented API; curioMax's NGN 200 product price is above that minimum, but confirm the exact transaction/refund behavior in the production account. Card refunds are not reliable to test in Flutterwave Test Mode; a controlled production test is required before making customer-facing timing claims.

### NDPA notice and cross-border processing

The Nigeria Data Protection Act 2023 section 27 requires information including the controller's identity and residence/place of business, contact details, processing purposes/lawful basis, recipients, rights, retention period, complaint rights and automated decision-making/profiling information. Sections 41–42 govern transfers of personal data outside Nigeria and require an appropriate transfer basis and recorded assessment. The neighbourhood-level descriptor Gwarimpa 1, Abuja, FCT, Nigeria remains subject to legal sufficiency review. Do not invent a more precise address. Confirm provider contracting entities, subprocessors, processing locations, transfer safeguards and the basis recorded for each relevant transfer before publication.

### Publication status

The Privacy Policy, Terms and Refund Policy remain internal drafts. Do not link them as final customer-facing legal terms or describe the service as legally cleared until the address, age/eligibility, provider transfer, ZDR, refund-operation and legal-review gates are closed.
