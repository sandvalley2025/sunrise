"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Img from "./Img";

/** Covers the page with the logo until the hero photo is ready, and never for more than 2.5 seconds. */
export default function Preloader({ logo }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const hero = document.querySelector(".hero .bg img");
    const finish = () => setDone(true);
    const limit = setTimeout(finish, !hero || hero.complete ? 150 : 2500);
    hero?.addEventListener("load", finish);
    hero?.addEventListener("error", finish);
    return () => {
      clearTimeout(limit);
      hero?.removeEventListener("load", finish);
      hero?.removeEventListener("error", finish);
    };
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div className="preloader" aria-hidden="true" exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
          <Img media={logo} className="" sizes="96px" alt="" priority />
          <span className="progress" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
