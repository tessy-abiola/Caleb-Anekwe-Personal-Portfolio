// src/sections/Testimonials.jsx — reviews as a horizontal scroll-snap slider.

import { useCallback, useEffect, useRef, useState } from "react";
import { TESTIMONIALS } from "../data/content.js";
import useReveal from "../hooks/useReveal.js";
import "../styles/testimonials.css";

// Larger type for short reviews, smaller for longer ones.
const sizeFor = (text) => (text.length <= 14 ? "xl" : text.length <= 40 ? "lg" : "md");

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Arrow({ flip }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M3 9h12M10 4l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Testimonials() {
  const trackRef = useRef(null);
  const barRef = useRef(null);
  const drag = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const headRef = useReveal();
  const sliderRef = useReveal();

  // Keep the progress bar and the arrow states in sync with the scroll position.
  const sync = useCallback(() => {
    const t = trackRef.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    const p = max > 0 ? t.scrollLeft / max : 0;
    const w = t.scrollWidth > 0 ? Math.min(1, t.clientWidth / t.scrollWidth) : 1;
    const bar = barRef.current;
    if (bar) {
      bar.style.setProperty("--w", `${w * 100}%`);
      bar.style.setProperty("--x", `${p * (1 - w) * 100}%`);
    }
    const start = t.scrollLeft <= 2;
    const end = t.scrollLeft >= max - 2;
    setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);

  useEffect(() => {
    const t = trackRef.current;
    sync();
    t.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      t.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [sync]);

  const step = (dir) => {
    const t = trackRef.current;
    const card = t.querySelector(".review");
    const gap = parseFloat(getComputedStyle(t).columnGap) || 0;
    t.scrollBy({ left: dir * (card.getBoundingClientRect().width + gap), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  };

  // Click-and-drag for mouse users; touch and trackpads scroll natively.
  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const t = trackRef.current;
    drag.current = { x: e.clientX, left: t.scrollLeft };
    t.classList.add("is-dragging");
    t.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    trackRef.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
  };
  const endDrag = (e) => {
    if (!drag.current) return;
    drag.current = null;
    const t = trackRef.current;
    t.classList.remove("is-dragging"); // scroll-snap settles on the nearest review
    if (t.hasPointerCapture(e.pointerId)) t.releasePointerCapture(e.pointerId);
  };

  return (
    <section id="reviews" className="section reviews" aria-labelledby="reviews-title">
      <div className="container">
        <h2 id="reviews-title" className="eyebrow reveal" ref={headRef}>
          05 &mdash; Reviews
        </h2>
      </div>

      <div className="reveal" ref={sliderRef} style={{ transitionDelay: "100ms" }}>
        <ul
          className="reviews-track"
          ref={trackRef}
          tabIndex={0}
          role="group"
          aria-roledescription="carousel"
          aria-label="Reviews"
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {TESTIMONIALS.map(({ id, text }) => (
            <li className="review" key={id}>
              <blockquote className={`review-text review-text--${sizeFor(text)}`}>{text}</blockquote>
            </li>
          ))}
        </ul>

        <div className="container reviews-controls">
          <div className="reviews-buttons">
            <button type="button" className="reviews-btn" onClick={() => step(-1)} disabled={edge.start} aria-label="Previous review">
              <Arrow flip />
            </button>
            <button type="button" className="reviews-btn" onClick={() => step(1)} disabled={edge.end} aria-label="Next review">
              <Arrow />
            </button>
          </div>
          <div className="reviews-progress" ref={barRef} aria-hidden="true">
            <span />
          </div>
        </div>
      </div>
    </section>
  );
}
