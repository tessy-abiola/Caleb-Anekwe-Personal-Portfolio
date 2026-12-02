// src/utils/intro.js — lets other components wait for the name-reveal intro.

export function onIntroDone(callback) {
  if (!document.documentElement.classList.contains("intro-active")) {
    callback();
    return () => {};
  }
  const handler = () => callback();
  window.addEventListener("intro:done", handler, { once: true });
  return () => window.removeEventListener("intro:done", handler);
}
