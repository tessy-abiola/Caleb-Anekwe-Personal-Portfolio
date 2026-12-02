// src/components/Counter.jsx
// Counts from `from` to `to` once, when scrolled into view (and after the intro).

import { useEffect, useRef, useState } from "react";
import { onIntroDone } from "../utils/intro.js";

const DURATION = 1600;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Counter({ from, to, suffix = "" }) {
  const ref = useRef(null);
  const [value, setValue] = useState(() =>
    prefersReducedMotion() || typeof IntersectionObserver === "undefined" ? to : from
  );

  useEffect(() => {
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") return;
    const el = ref.current;
    let raf = 0;
    let cancelWait = () => {};

    const run = () => {
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min((now - start) / DURATION, 1);
        setValue(Math.round(from + (to - from) * easeOutCubic(t)));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect(); // only once per page visit
        cancelWait = onIntroDone(run);
      },
      { threshold: 0.6 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelWait();
      cancelAnimationFrame(raf);
    };
  }, [from, to]);

  return (
    <span ref={ref}>
      <span aria-hidden="true">{value}{suffix}</span>
      <span className="visually-hidden">{to}{suffix}</span>
    </span>
  );
}
