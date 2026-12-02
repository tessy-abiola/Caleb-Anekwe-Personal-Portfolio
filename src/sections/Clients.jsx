// src/sections/Clients.jsx — two seamless logo rows moving in opposite directions.

import { LOGOS } from "../data/content.js";
import useReveal from "../hooks/useReveal.js";
import "../styles/clients.css";

// Optical sizing: every logo gets the same visual area, so a long wordmark
// and a compact lockup carry equal weight. Height is derived from aspect ratio.
const AREA = 6400;
const REPEAT = 3; // sets per half; keeps each half wider than any screen

const heightFor = ({ w, h }) => Math.round(Math.sqrt(AREA / (w / h)));

// Second row: reversed and rotated so the two rows never line up.
const reversed = [...LOGOS].reverse();
const shift = Math.min(2, reversed.length);
const ROW_B = [...reversed.slice(shift), ...reversed.slice(0, shift)];

function Row({ logos, direction, duration, labelled, variant }) {
  return (
    <div
      className={`marquee marquee--${variant}`}
      data-direction={direction}
      style={{ "--dur": `${duration}s` }}
      aria-hidden={labelled ? undefined : "true"}
    >
      <div className="marquee-track">
        {[0, 1].map((half) => (
          // The second half is an exact copy, so translating by -50% loops with no jump.
          <ul className="marquee-half" key={half} aria-hidden={half === 1 ? "true" : undefined}>
            {Array.from({ length: REPEAT }).flatMap((_, rep) =>
              logos.map((logo) => {
                const duplicate = half === 1 || rep > 0;
                return (
                  <li key={`${rep}-${logo.name}`} className={`marquee-item${duplicate ? " is-dup" : ""}`}>
                    <img
                      src={logo.src}
                      alt={duplicate || !labelled ? "" : logo.name}
                      width={logo.w}
                      height={logo.h}
                      style={{ "--h": `${heightFor(logo)}px` }}
                      decoding="async"
                      draggable="false"
                    />
                  </li>
                );
              })
            )}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function Clients() {
  const headRef = useReveal();

  return (
    <section className="clients" aria-labelledby="clients-title">
      <div className="container">
        <h2 id="clients-title" className="eyebrow clients-title reveal" ref={headRef}>
          Brands I&rsquo;ve worked with
        </h2>
      </div>
      <div className="marquees">
        <Row logos={LOGOS} direction="left" duration={64} labelled variant="a" />
        <Row logos={ROW_B} direction="right" duration={82} variant="b" />
      </div>
    </section>
  );
}
