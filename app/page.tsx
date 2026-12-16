import BookForm from "@/components/BookForm";
import DepthScene, { type DepthShot } from "@/components/DepthScene";
import Experiences from "@/components/Experiences";
import Header from "@/components/Header";
import Motion from "@/components/Motion";
import RockCore from "@/components/RockCore";
import Trek from "@/components/Trek";
import { FAQ, PARTNERS, SITE, VISIT } from "@/lib/data";

const HERO: DepthShot[] = [{ src: "s-slot", aspect: 1242 / 1551, focus: [0.5, 0.42], alt: "Two visitors resting on water-carved stone inside the tall, narrow canyon" }];

const FACTS = [
  ["15 m", "cliff height"],
  ["3", "canyon sections"],
  ["2 hr", "guided trek"],
  ["4.8", "Google rating"],
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "TouristAttraction",
  name: "Hidden Canyon Beji Guwang",
  url: SITE.url,
  telephone: SITE.phone,
  email: SITE.email,
  image: `${SITE.url}/img/s-two.webp`,
  address: { "@type": "PostalAddress", streetAddress: "Jl. Sahadewa, Banjar Wangbung, Guwang", addressLocality: "Sukawati, Gianyar", addressRegion: "Bali", postalCode: "80582", addressCountry: "ID" },
  openingHours: "Mo-Su 08:30-16:30",
};

const out = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <section id="top" className="hero dark" tabIndex={-1} aria-labelledby="hero-h">
          <div className="hero-copy">
            <h1 id="hero-h" className="slot-type">
              <span>Some places</span> <span className="tight">are meant to</span> <span>be felt</span>
            </h1>
            <p className="lead">Sculpted stone and flowing water, hidden in a Balinese village.</p>
            <div className="row">
              <a className="btn" href="#book">Book your trek</a>
              <a className="btn ghost" href="#experiences">See experiences</a>
            </div>
          </div>
          <div className="hero-view cv-left cvm-top" data-carve="left" data-carve-m="top">
            <DepthScene shots={HERO} priority />
          </div>
        </section>

        <section id="canyon" className="walls ash" tabIndex={-1} aria-labelledby="canyon-h">
          <div className="wall cv-right cvm-bottom" data-carve="right" data-carve-m="bottom">
            <img data-drift src="/img/p-light.webp" alt="Visitor standing in a shaft of sunlight between the canyon walls" width={1100} height={1375} loading="lazy" decoding="async" />
          </div>
          <div className="walls-copy">
            <h2 id="canyon-h" className="slot-type"><span>Leave the ordinary.</span> <span className="tight">Follow the river.</span></h2>
            <p>A sacred place the village of Guwang kept to itself for centuries.</p>
            <dl className="facts">
              {FACTS.map(([n, l]) => <div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}
            </dl>
          </div>
          <div className="wall cv-left cvm-top" data-carve="left" data-carve-m="top">
            <img data-drift src="/img/p-swim.webp" alt="Swimmer in the blue river below the canyon&rsquo;s hanging rock" width={1100} height={1345} loading="lazy" decoding="async" />
          </div>
        </section>

        <section id="trek" className="trek dark" tabIndex={-1} aria-labelledby="trek-h"><Trek /></section>

        <section id="stone" className="stone ash" tabIndex={-1} aria-labelledby="stone-h">
          <div className="stone-copy">
            <h2 id="stone-h" className="slot-type"><span>Walls made</span> <span className="tight">by an eruption</span></h2>
            <p>Ash from Mount Batur set into rock about 10,000 years ago. The Oos River has been carving it ever since.</p>
          </div>
          <RockCore />
        </section>

        <section id="experiences" className="dark" tabIndex={-1} aria-labelledby="exp-h"><Experiences /></section>

        <section id="visit" className="visit ash" tabIndex={-1} aria-labelledby="visit-h">
          <div className="visit-pic">
            <div className="cv-bottom cvm-bottom" data-carve="bottom" data-phase="1.9"><img data-drift src="/img/p-group.webp" alt="A group of friends cheering on the rocks inside the canyon" width={816} height={1020} loading="lazy" decoding="async" /></div>
            <div className="cv-bottom cvm-bottom" data-carve="bottom" data-phase="0"><img data-drift src="/img/s-two.webp" srcSet="/img/s-two-sm.webp 820w, /img/s-two.webp 1600w" sizes="50vw" alt="River rushing past boulders beneath amber canyon walls" width={1600} height={900} loading="lazy" decoding="async" /></div>
            <div className="cv-bottom cvm-bottom" data-carve="bottom" data-phase="3.6"><img data-drift src="/img/p-river.webp" alt="The river leaving the canyon through dense jungle" width={1050} height={1400} loading="lazy" decoding="async" /></div>
          </div>
          <div className="visit-copy">
            <div className="visit-head">
              <h2 id="visit-h" className="slot-type"><span>A little preparation,</span> <span className="tight">a deeper experience</span></h2>
              <div className="row">
                <a className="btn" href={SITE.maps} {...out}>Get directions</a>
                <a className="btn ghost" href="/img/trekking-map.webp" {...out}>Trail map</a>
              </div>
            </div>
            <dl className="visit-grid">
              {VISIT.map((v) => <div key={v.title}><dt>{v.title}</dt><dd>{v.text}</dd></div>)}
            </dl>
          </div>
        </section>

        <section id="questions" className="ask dark" tabIndex={-1} aria-labelledby="ask-h">
          <div className="ask-copy">
            <h2 id="ask-h" className="slot-type"><span>Common questions</span></h2>
            <div className="faq">
              {FAQ.map((f, i) => (
                <details key={f.q} name="faq" open={i === 0}>
                  <summary>{f.q}<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <div className="trust cv-left cvm-top" data-carve="left" data-carve-m="top">
            <div className="trust-in">
              <h3>Visitor reviews</h3>
              <ul>
                {PARTNERS.map((p) => (
                  <li key={p.name}><a href={p.href} {...out}><img src={`/img/${p.img}.webp`} alt={`${p.name} (opens in a new tab)`} width={p.w} height={p.h} loading="lazy" decoding="async" /></a></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="book" className="book ash" tabIndex={-1} aria-labelledby="book-h">
          <div className="book-main">
            <div className="book-pic cv-right cvm-bottom" data-carve="right" data-carve-m="bottom">
              <img data-drift src="/img/p-arms.webp" alt="Visitor raising both arms in the river beneath the towering canyon walls" width={1100} height={1372} loading="lazy" decoding="async" />
            </div>
            <div className="book-copy">
              <h2 id="book-h" className="slot-type"><span>Your journey begins</span> <span className="tight">with a conversation</span></h2>
              <BookForm />
            </div>
          </div>
          <footer className="foot">
            <img src="/img/logo-white.png" alt="Hidden Canyon Beji Guwang" width={612} height={169} loading="lazy" />
            <address>
              <a href={SITE.maps} {...out}>{SITE.address}</a>
              <span><a href={`https://wa.me/${SITE.wa}`} {...out}>{SITE.phone}</a><a href={`mailto:${SITE.email}`}>{SITE.email}</a></span>
            </address>
            <small>© 2026 Bali Hidden Canyon Beji Guwang</small>
          </footer>
        </section>
      </main>
      <Motion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
