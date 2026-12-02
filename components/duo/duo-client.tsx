import Link from "next/link";
import { PressBar } from "components/press-bar";

// /duo after Black Friday 2026. The Daily Ritual Duo offer ran November 26 to
// 30; four sent emails still link here, so the page stays and says the offer
// has ended, with both products at their normal prices. Nothing here touches
// the cart or the checkout.

const HERO =
  "/images/responsive/products/protein-powder/powder-iced-ritual-2026-09";

const TASTES = [
  {
    name: "The Ritual",
    like: "Tastes like a smooth mocha.",
    how: "Peruvian cacao, sweetened with monk fruit.",
    img: "/images/responsive/lifestyle/ritual-latte-glass-hero-2026-10-4x5",
    alt: "A steaming Ritual latte with a thick layer of foam in a glass mug, with the pouch beside it",
  },
  {
    name: "Protein Powder",
    like: "Tastes like smooth vanilla.",
    how: "Real Madagascar vanilla bean. No artificial aftertaste.",
    img: "/images/responsive/products/protein-powder/powder-shake-2026-09",
    alt: "A glass of creamy vanilla protein shake beside the Protein Powder pouch",
  },
  {
    name: "Together",
    like: "An iced mocha under vanilla cold foam.",
    how: "The Ritual over ice, topped with blended Protein Powder.",
    img: "/images/responsive/lifestyle/world-iced-ritual-cold-foam-2026-10-4x5",
    alt: "A hand pouring vanilla protein cold foam over an iced Ritual in a tall glass",
  },
];

export function DuoClient() {
  return (
    <section className="duo">
      <div className="duo-grid">
        <div className="duo-media">
          <picture>
            <source
              type="image/avif"
              srcSet={`${HERO}-800.avif 800w, ${HERO}-1200.avif 1200w`}
              sizes="(max-width: 860px) 100vw, 560px"
            />
            <img
              src={`${HERO}-800.webp`}
              srcSet={`${HERO}-800.webp 800w, ${HERO}-1200.webp 1200w`}
              sizes="(max-width: 860px) 100vw, 560px"
              alt="Vanilla protein cold foam being poured over an iced Ritual, with the Protein Powder and The Ritual pouches behind the glass"
              width={800}
              height={800}
              fetchPriority="high"
            />
          </picture>
        </div>

        <div className="duo-info">
          <p className="duo-eyebrow">Black Friday 2026</p>
          <h1 className="duo-h1">
            The Daily Ritual Duo has <em>ended.</em>
          </h1>
          <p className="duo-lead">
            The offer closed on November 30. Both are still here, any day of the
            year, and they still go very well together.
          </p>

          <ul className="duo-list">
            <li>
              <span>
                <strong>The Ritual</strong>, 25 servings. Tastes like a smooth
                mocha, with under 5mg of caffeine.
              </span>
              <span className="duo-val">$60, or $50 when you subscribe</span>
            </li>
            <li>
              <span>
                <strong>Protein Powder</strong>, 15 servings. Tastes like smooth
                vanilla, with no artificial aftertaste. 22g of protein.
              </span>
              <span className="duo-val">$45, or $40 when you subscribe</span>
            </li>
          </ul>

          <div className="duo-ended-links">
            <Link
              className="duo-btn duo-btn-primary"
              href="/products/mujo-ritual"
            >
              Shop The Ritual
            </Link>
            <Link
              className="duo-btn duo-btn-primary"
              href="/products/protein-powder"
            >
              Shop Protein Powder
            </Link>
          </div>
        </div>
      </div>

      <div className="duo-press">
        <PressBar />
      </div>

      <div className="duo-taste">
        <h2 className="duo-h2">
          What they <em>taste like</em>
        </h2>
        <ul className="duo-taste-grid">
          {TASTES.map((t) => (
            <li key={t.name}>
              <picture>
                <source
                  type="image/avif"
                  srcSet={`${t.img}-800.avif 800w, ${t.img}-1200.avif 1200w`}
                  sizes="(max-width: 860px) 120px, 240px"
                />
                <img
                  src={`${t.img}-800.webp`}
                  srcSet={`${t.img}-800.webp 800w, ${t.img}-1200.webp 1200w`}
                  sizes="(max-width: 860px) 120px, 240px"
                  alt={t.alt}
                  width={800}
                  height={1000}
                  loading="lazy"
                />
              </picture>
              <p className="duo-taste-name">{t.name}</p>
              <p className="duo-taste-like">{t.like}</p>
              <p className="duo-taste-how">{t.how}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="duo-diff">
        <h2 className="duo-h2">
          What makes Mujo <em>different</em>
        </h2>
        <ul className="duo-diff-grid">
          <li>
            <strong>Under 5mg of caffeine</strong>
            <span>
              The Ritual has about a twentieth of the caffeine in a cup of
              coffee.
            </span>
          </li>
          <li>
            <strong>Real mushroom extracts</strong>
            <span>Four of them. Never mycelium on grain.</span>
          </li>
          <li>
            <strong>A complete protein from a leaf</strong>
            <span>
              Lemna leaf protein has all nine essential amino acids on its own.
              22g of protein a serving.
            </span>
          </li>
          <li>
            <strong>No artificial sweeteners</strong>
            <span>
              Both are sweetened with monk fruit. The Protein Powder has 0g of
              sugar.
            </span>
          </li>
        </ul>
      </div>

      <DuoStyles />
    </section>
  );
}

function DuoStyles() {
  return (
    <style>{`
      .duo {
        background: var(--cream);
        color: var(--ink);
        font-family: var(--f-body);
        padding: 48px 24px 72px;
      }
      .duo-grid {
        max-width: 1120px;
        margin: 0 auto;
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 56px;
        align-items: center;
      }
      .duo-media img {
        display: block;
        width: 100%;
        height: auto;
        border-radius: var(--radius-image);
      }
      .duo-eyebrow {
        font-family: var(--f-mono);
        font-size: 11px;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--accent-text);
        margin: 0 0 14px;
      }
      .duo-h1 {
        font-family: var(--f-serif);
        font-weight: 400;
        font-size: clamp(40px, 5.2vw, 60px);
        line-height: 1.02;
        letter-spacing: -0.01em;
        color: var(--brown);
        margin: 0 0 16px;
      }
      .duo-h1 em { font-style: italic; color: var(--accent-display); }
      .duo-lead {
        font-size: 18px;
        line-height: 1.5;
        color: var(--ink-soft);
        margin: 0 0 24px;
        max-width: 30em;
      }
      .duo-price {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;
        gap: 6px 14px;
        margin: 0 0 22px;
      }
      .duo-now {
        font-family: var(--f-display);
        font-size: 44px;
        font-weight: 500;
        letter-spacing: -0.02em;
        color: var(--brown);
      }
      .duo-was { font-size: 20px; color: var(--mute); }
      .duo-perks {
        font-family: var(--f-mono);
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--accent-text);
      }
      .duo-list {
        list-style: none;
        margin: 0 0 26px;
        padding: 0;
        border-top: 1px solid var(--line);
      }
      .duo-list li {
        display: flex;
        justify-content: space-between;
        gap: 20px;
        padding: 14px 0;
        border-bottom: 1px solid var(--line);
        font-size: 15px;
        line-height: 1.5;
        color: var(--ink-soft);
      }
      .duo-list strong { color: var(--ink); font-weight: 600; }
      .duo-val { color: var(--ink); font-weight: 500; white-space: nowrap; }
      .duo-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 50px;
        padding: 0 28px;
        border-radius: var(--radius-cta);
        border: 1px solid var(--brown);
        background: transparent;
        color: var(--brown);
        font-family: var(--f-body);
        font-size: 15px;
        font-weight: 500;
        text-decoration: none;
        cursor: pointer;
      }
      .duo-btn-primary {
        width: 100%;
        background: var(--brown);
        color: var(--cream);
        font-size: 16px;
        min-height: 56px;
      }
      .duo-btn:hover { opacity: 0.88; }
      .duo-sub {
        margin-top: 22px;
        padding: 20px 22px;
        background: var(--sand);
        border-radius: var(--radius-card);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 18px;
        flex-wrap: wrap;
      }
      .duo-sub p { margin: 0; font-size: 15px; line-height: 1.5; color: var(--ink-soft); flex: 1 1 220px; }
      .duo-sub strong { color: var(--ink); font-weight: 600; }
      .duo-taste { max-width: 920px; margin: 88px auto 0; }
      .duo-taste .duo-h2 { font-size: clamp(26px, 2.8vw, 34px); margin-bottom: 44px; }
      .duo-taste-grid {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 56px;
      }
      .duo-taste-grid li { text-align: center; }
      .duo-taste-grid img {
        display: block;
        width: 100%;
        max-width: 220px;
        height: auto;
        aspect-ratio: 4 / 5;
        object-fit: cover;
        border-radius: 2px;
        margin: 0 auto 22px;
      }
      .duo-taste-name {
        font-family: var(--f-mono);
        font-size: 10px;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--mute);
        margin: 0 0 10px;
      }
      .duo-taste-like {
        font-family: var(--f-serif);
        font-size: 22px;
        line-height: 1.15;
        color: var(--brown);
        margin: 0 0 8px;
      }
      .duo-taste-how {
        font-size: 13px;
        line-height: 1.6;
        color: var(--ink-soft);
        margin: 0 auto;
        max-width: 22em;
      }
      .duo-press { max-width: 1120px; margin: 56px auto 0; }
      .duo-diff { max-width: 1120px; margin: 56px auto 0; }
      .duo-h2 {
        font-family: var(--f-serif);
        font-weight: 400;
        font-size: clamp(30px, 3.6vw, 42px);
        line-height: 1.05;
        color: var(--brown);
        text-align: center;
        margin: 0 0 30px;
      }
      .duo-h2 em { font-style: italic; color: var(--accent-display); }
      .duo-diff-grid {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 16px;
      }
      .duo-diff-grid li {
        background: var(--sand);
        border-radius: var(--radius-card);
        padding: 22px 20px 24px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .duo-diff-grid strong { font-size: 17px; font-weight: 600; line-height: 1.25; color: var(--brown); }
      .duo-diff-grid span { font-size: 14px; line-height: 1.55; color: var(--ink-soft); }
      .duo-terms {
        max-width: 760px;
        margin: 56px auto 0;
        padding-top: 28px;
        border-top: 1px solid var(--line);
      }
      .duo-terms h2 {
        font-family: var(--f-mono);
        font-size: 11px;
        font-weight: 500;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--mute);
        margin: 0 0 14px;
      }
      .duo-terms p { font-size: 14px; line-height: 1.65; color: var(--ink-soft); margin: 0 0 12px; }
      .duo-terms strong { color: var(--ink); font-weight: 600; }
      .duo-ended-links { display: flex; gap: 12px; flex-wrap: wrap; }
      .duo-ended-links .duo-btn { flex: 1 1 200px; width: auto; }
      .duo-val { text-align: right; white-space: normal; max-width: 9.5em; }
      @media (max-width: 860px) {
        .duo { padding: 20px 16px 56px; }
        .duo-grid { grid-template-columns: 1fr; gap: 28px; }
        .duo-sub .duo-btn { width: 100%; }
        .duo-press, .duo-diff { margin-top: 40px; }
        .duo-taste { margin-top: 56px; }
        .duo-taste .duo-h2 { margin-bottom: 28px; }
        .duo-taste-grid { grid-template-columns: 1fr; gap: 0; }
        .duo-taste-grid li {
          display: grid;
          grid-template-columns: 104px 1fr;
          column-gap: 20px;
          align-items: center;
          text-align: left;
          padding: 18px 0;
          border-top: 1px solid var(--line);
        }
        .duo-taste-grid li:last-child { border-bottom: 1px solid var(--line); }
        .duo-taste-grid picture { grid-row: 1 / span 3; }
        .duo-taste-grid img { max-width: 104px; margin: 0; }
        .duo-taste-name { margin-bottom: 6px; align-self: end; }
        .duo-taste-like { font-size: 20px; margin-bottom: 4px; }
        .duo-taste-how { margin: 0; align-self: start; }
        .duo-diff-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
        .duo-diff-grid li { padding: 16px 14px 18px; }
        .duo-diff-grid strong { font-size: 15px; }
      }
    `}</style>
  );
}
