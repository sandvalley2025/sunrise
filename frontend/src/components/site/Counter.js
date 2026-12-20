"use client";

import { useEffect, useRef } from "react";

/** Counts up once when scrolled into view. The server renders the final number. */
export default function Counter({ from, to }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame;
    el.textContent = from;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        let start;
        const step = (time) => {
          start ??= time;
          const p = Math.min((time - start) / 1400, 1);
          el.textContent = Math.round(from + (to - from) * (1 - (1 - p) ** 3));
          if (p < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = to;
    };
  }, [from, to]);
  return <b ref={ref}>{to}</b>;
}
