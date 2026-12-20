"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { FiArrowUp } from "react-icons/fi";

// `anchors` glides to menu targets; `allowNestedScroll` leaves inner scrollers to the browser.
const options = { lerp: 0.09, anchors: true, allowNestedScroll: true };

/** Soft scrolling for the whole page, and a floating button back to the top. */
export default function SmoothScroll({ label }) {
  return (
    <>
      <ReactLenis root options={options} />
      <ToTop label={label} />
    </>
  );
}

function ToTop({ label }) {
  const lenis = useLenis();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {shown && (
        <motion.button
          type="button"
          className="to-top"
          aria-label={label}
          title={label}
          onClick={() => lenis?.scrollTo(0, { duration: 1.4 })}
          initial={{ opacity: 0, y: 24, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.8 }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.92 }}
          transition={{ duration: 0.25 }}
        >
          <FiArrowUp aria-hidden />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
