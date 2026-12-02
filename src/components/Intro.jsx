// src/components/Intro.jsx — short name reveal shown on every fresh page load.

import { useEffect, useState } from "react";
import { PROFILE } from "../data/content.js";
import "../styles/intro.css";

const WORDS = PROFILE.name.toUpperCase().split(" ");
const HOLD_MS = 1750;   // time before the curtain lifts
const EXIT_MS = 800;    // curtain duration

export default function Intro() {
  const [phase, setPhase] = useState("play");

  useEffect(() => {
    if (phase === "off") return;
    const root = document.documentElement;
    const timers = [];
    let exited = false;

    root.classList.add("intro-active");
    window.__lenis?.stop();

    const finish = () => {
      if (exited) return;
      exited = true;
      root.classList.remove("intro-active");
      window.__lenis?.start();
      window.dispatchEvent(new Event("intro:done"));
      setPhase("exit");
      timers.push(setTimeout(() => setPhase("done"), EXIT_MS));
    };

    timers.push(setTimeout(finish, HOLD_MS));
    window.addEventListener("keydown", finish);
    window.addEventListener("pointerdown", finish);

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", finish);
      window.removeEventListener("pointerdown", finish);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once on mount
  }, []);

  if (phase === "off" || phase === "done") return null;

  let letter = 0;
  return (
    <div className={`intro${phase === "exit" ? " is-exit" : ""}`} aria-hidden="true">
      <div className="intro-inner">
        <p className="intro-name">
          {WORDS.map((word) => (
            <span className="intro-word" key={word}>
              {word.split("").map((ch) => (
                <span className="intro-letter" style={{ "--i": letter++ }} key={letter}>
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </p>
        <span className="intro-rule" />
        <p className="intro-tag">
          Brand Designer <span className="intro-pipe">|</span> Strategist
        </p>
      </div>
    </div>
  );
}
