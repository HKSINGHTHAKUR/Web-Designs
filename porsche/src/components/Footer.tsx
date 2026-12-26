"use client";

import { Magnetic } from "@/components/Magnetic";
import { scrollToSelector } from "@/lib/scroll";
import credits from "@/data/credits.json";

const LINKS = [
  { label: "Experience", target: "#experience", note: "Hero and ignition" },
  { label: "The Awakening", target: "#chapter-01", note: "Chapter 01" },
  { label: "Anatomy", target: "#chapter-02", note: "Chapter 02" },
  { label: "Mastering the Air", target: "#chapter-03", note: "Chapter 03" },
  { label: "The Cockpit", target: "#chapter-04", note: "Chapter 04" },
  { label: "Born on the Track", target: "#chapter-05", note: "Chapter 05" },
  { label: "Driving Modes", target: "#drive-modes", note: "Normal · Sport · Track" },
  { label: "Models", target: "#models", note: "Six exhibitions" },
  { label: "Configurator", target: "#configurator", note: "Build a GT3 RS" },
  { label: "Motorsport", target: "#motorsport", note: "Seven eras" },
];

export default function Footer() {
  return (
    <footer className="footer" role="contentinfo" data-nav="motorsport">
      <div className="footer__top">
        <div className="footer__cta">
          <p className="eyebrow">
            <span /> Beyond the Redline / End of film
          </p>
          <h2 className="footer__title">
            THE REDLINE
            <br />
            <span>IS A FEELING.</span>
          </h2>
          <p className="footer__lede">
            A concept study of precision and pulse. Every section of this film was designed and built as an original
            interactive experience — not a reproduction of any official manufacturer website.
          </p>
          <div className="footer__actions">
            <Magnetic strength={0.18}>
              <button type="button" className="btn btn--primary" onClick={() => scrollToSelector("#top")} data-cursor="TOP">
                Back to the start
                <span className="btn__glyph" aria-hidden="true">
                  ↑
                </span>
              </button>
            </Magnetic>
            <Magnetic strength={0.18}>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => scrollToSelector("#configurator")}
                data-cursor="BUILD"
              >
                Rebuild your GT3 RS
                <span className="btn__glyph" aria-hidden="true">
                  ↗
                </span>
              </button>
            </Magnetic>
          </div>
        </div>

        <nav className="footer__index" aria-label="Film index">
          <div className="footer__index-head">
            <span>Index</span>
            <span>10 stops</span>
          </div>
          <ul>
            {LINKS.map((l, i) => (
              <li key={l.target}>
                <button type="button" onClick={() => scrollToSelector(l.target)} data-cursor="GO">
                  <span className="footer__index-no">{String(i + 1).padStart(2, "0")}</span>
                  <span className="footer__index-label">{l.label}</span>
                  <span className="footer__index-note">{l.note}</span>
                  <span className="footer__index-arrow" aria-hidden="true">
                    ↗
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <section className="footer__credits" aria-labelledby="credits-title">
        <div className="footer__credits-head">
          <h3 id="credits-title">Image credits</h3>
          <p>
            Photography sourced from Wikimedia Commons and used under the licences listed below. Files were resized,
            cropped and colour-graded; vehicle cut-outs, paint masks and cockpit treatments are derivative works shared
            under the source licence. All trademarks remain the property of their owners.
          </p>
        </div>
        <ol className="footer__credit-list">
          {credits.map((c) => (
            <li key={c.slug}>
              <span className="footer__credit-group">{c.group}</span>
              <strong className="footer__credit-title">{c.title}</strong>
              <span className="footer__credit-artist">{c.artist}</span>
              <span className="footer__credit-links">
                <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer">
                  {c.license}
                </a>
                <a href={c.source} target="_blank" rel="noopener noreferrer" aria-label={`Source for ${c.title}`}>
                  Source ↗
                </a>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <div className="footer__legal">
        <p>
          <strong>Independent concept.</strong> Beyond the Redline is an unsolicited portfolio design study. It is not
          affiliated with, endorsed by or connected to Dr. Ing. h.c. F. Porsche AG. “Porsche”, “911”, “GT3 RS”, “Taycan”,
          “Panamera”, “Macan” and “Cayman” are trademarks of their respective owners. Performance figures are taken from
          official manufacturer communications for the model years noted and are provided for context only. Driving
          modes, airflow and engine sounds are illustrative interface studies, not simulations of exact vehicle
          behaviour. The synthesized audio is generated in the browser and starts only after you switch it on.
        </p>
      </div>

      <div className="footer__base">
        <span>© 2026 Beyond the Redline · Engineered Emotion</span>
        <span>Designed &amp; built as an original interactive film</span>
        <button type="button" className="footer__top-btn" onClick={() => scrollToSelector("#top")} data-cursor="TOP">
          Return to top ↑
        </button>
      </div>
    </footer>
  );
}
