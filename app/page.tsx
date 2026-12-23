import Link from "next/link";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
import { experiences, formatPrice } from "@/products/catalog";

export default function HomePage() {
  return (
    <main className="site-shell">
      <header className="container nav">
        <Link href="/" className="brand" aria-label="curioMax home">curio<span>Max.</span></Link>
        <div className="nav-note">A little curiosity goes a long way</div>
        <a className="nav-link" href="#experiences">Explore experiences <ArrowRight size={13} style={{ display: "inline", verticalAlign: "middle", marginLeft: 5 }} /></a>
      </header>

      <section className="container hero">
        <div className="hero-kicker"><span className="kicker-dot" /> YOUR NEXT LITTLE DISCOVERY</div>
        <h1>There&apos;s more to <span className="gradient-text">discover.</span></h1>
        <p className="hero-copy">Curious about yourself? Your patterns? Your personal kind of magic? Step into a small experience and leave with something interesting.</p>
        <div className="hero-actions">
          <a href="#experiences" className="primary-button">Find your experience <ArrowRight size={15} /></a>
          <a href="#how-it-works" className="secondary-button">How it works <ArrowDown size={13} style={{ display: "inline", verticalAlign: "middle", marginLeft: 5 }} /></a>
        </div>
        <div className="hero-orbit" aria-hidden="true"><div className="orbit-ring" /><div className="orbit-ring two" /><div className="orb" /></div>
      </section>

      <section className="container experiences" id="experiences">
        <div className="section-head">
          <div><div className="section-eyebrow">THE EXPERIENCE COLLECTION</div><h2 className="section-title">Pick a curiosity.</h2></div>
          <div className="section-caption">Short, personal, and made to be shared.</div>
        </div>
        <div className="experience-grid">
          {experiences.map((experience) => (
            <article className={`experience-card ${experience.status === "coming-soon" ? "card-disabled" : "card-live"}`} key={experience.slug} aria-label={experience.title + (experience.status === "live" ? ", available now" : ", coming soon")}>
              <div className="card-top"><span className="card-number">{experience.number} / 12</span><span className="card-tag">{experience.eyebrow}</span></div>
              <span className={`card-status ${experience.status === "live" ? "live" : ""}`}>{experience.status === "live" ? "Try it now" : "Coming soon"}</span>
              <div className="card-art" aria-hidden="true"><div className={"art-shape art-" + experience.accent} /></div>
              {experience.status === "live" ? <Link className="card-title card-title-link" href={`/experiences/${experience.slug}`}>{experience.title} <ArrowRight size={15} /></Link> : <div className="card-title">{experience.title}</div>}
              <p className="card-description">{experience.description}</p>
              <div className="card-bottom"><span className="card-meta">{experience.duration}</span><span className="card-price">{experience.status === "live" ? "Free preview" : formatPrice(experience.price, experience.currency)}</span></div>
            </article>
          ))}
        </div>
      </section>

      <section className="how" id="how-it-works">
        <div className="container">
          <div className="section-eyebrow"><Sparkles size={12} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} /> SIMPLE BY DESIGN</div>
          <h2 className="section-title">Curiosity first. The rest follows.</h2>
          <div className="steps">
            <div><div className="step-number">01 — EXPLORE</div><h3 className="step-title">Choose what calls you.</h3><p className="step-copy">Find an experience that catches your attention. No account or lengthy setup.</p></div>
            <div><div className="step-number">02 — EXPERIENCE</div><h3 className="step-title">Take a few moments.</h3><p className="step-copy">Answer, explore, and complete your experience at your own pace.</p></div>
            <div><div className="step-number">03 — DISCOVER</div><h3 className="step-title">Unlock your full result.</h3><p className="step-copy">See a clear one-time price, unlock your personalized report, and share what you like.</p></div>
          </div>
        </div>
      </section>

      <footer className="container footer"><div className="footer-brand">curio<span>Max.</span></div><div>Small discoveries. Interesting results.</div><div>© {new Date().getFullYear()} curioMax</div></footer>
    </main>
  );
}
