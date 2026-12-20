"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import Img from "./Img";

const SIZES = "(max-width:900px) 100vw, 450px";
const photoOf = (crop, i) => crop.items[i]?.image || (crop.photos.length ? crop.photos[i % crop.photos.length] : null);

// Asks for the same file the panel will, so switching variety shows it at once.
function preload(media) {
  if (!media) return;
  const img = new window.Image();
  img.sizes = SIZES;
  if (media.srcSet) img.srcset = media.srcSet;
  img.src = media.src;
}

export default function Varieties({ crops, tag, headingTemplate, intro, logo, t }) {
  const [state, setState] = useState({ crop: crops[0]?.id, i: 0, moved: false });
  const list = useRef(null);
  const crop = crops.find((c) => c.id === state.crop) || crops[0];
  const count = crop?.items.length || 0;
  const index = Math.min(state.i, Math.max(count - 1, 0));
  const select = (id, i) => setState({ crop: id, i, moved: true });

  // Keep the selected name visible in the horizontal mobile list without scrolling the page.
  useEffect(() => {
    const box = list.current;
    const el = box?.querySelector('[aria-pressed="true"]');
    if (!el) return;
    const b = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.left < b.left || r.right > b.right) box.scrollBy({ left: r.left - b.left - 2, behavior: "smooth" });
  }, [state]);

  // Once someone is browsing, fetch the photos one step either way.
  useEffect(() => {
    if (!state.moved || !count) return;
    preload(photoOf(crop, (index + 1) % count));
    preload(photoOf(crop, (index - 1 + count) % count));
  }, [state.moved, crop, index, count]);

  if (!crop) return null;
  const step = (d) => select(crop.id, (index + d + count) % count);

  return (
    <section id="varieties" className="pad">
      <div className="wrap">
        <div className="head">
          <div><span className="tag">{tag}</span><h2>{headingTemplate.replace("{c}", crop.name)}</h2></div>
          {intro && <p>{intro}</p>}
        </div>
        <div className="pills" role="group" aria-label={t.crops}>
          {crops.map((c) => (
            <button key={c.id} type="button" className="pill" aria-pressed={c.id === crop.id} onPointerEnter={() => preload(photoOf(c, 0))} onClick={() => select(c.id, 0)}>
              {c.name}<small>{c.items.length}</small>
            </button>
          ))}
        </div>
        <div className="vm">
          <div className="names" role="group" aria-label={t.varieties} ref={list}>
            {crop.items.map((item, i) => (
              <button key={item.id} type="button" className="nb" aria-pressed={i === index} onPointerEnter={() => preload(photoOf(crop, i))} onFocus={() => preload(photoOf(crop, i))} onClick={() => select(crop.id, i)}>
                <span><b>{item.name}</b>{item.sub && <small className="sub">{item.sub}</small>}</span>
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {/* Every variety is in the HTML so search engines can read the whole catalog. */}
            {crops.map((c) =>
              c.items.map((v, i) => {
                const active = c.id === crop.id && i === index;
                const photo = active ? photoOf(c, i) : null;
                const note = [v.type, v.note].filter(Boolean).join(" · ");
                return (
                  <motion.article
                    key={v.id}
                    className="det"
                    hidden={!active}
                    initial={false}
                    animate={active && state.moved ? { opacity: [0, 1], y: [10, 0] } : undefined}
                    transition={{ duration: 0.35 }}
                  >
                    <div className={photo ? "ph" : "ph noimg"}>
                      {photo ? (
                        <Img media={photo} sizes={SIZES} alt={photo.alt || `${v.name}, ${c.name}`} />
                      ) : (
                        active && <Img media={logo} className="" sizes="120px" alt="" />
                      )}
                      <div className="badges">
                        {v.iraq && <span className="flag">{t.iraq}</span>}
                        {v.badge && <span className="nw">{v.badge}</span>}
                      </div>
                    </div>
                    <div className="tx">
                      <div className="cr">{c.name} · {i + 1} {t.of} {c.items.length}</div>
                      <h3>{v.name}</h3>
                      {v.sub && <div className="sub">{v.sub}</div>}
                      <p>{v.desc}</p>
                      {v.seasons.length > 0 && (
                        <>
                          <div className="sl">{t.growing}</div>
                          <div className="seasons">
                            {t.seasons.map((name, k) => (
                              <div key={name} className={v.seasons.includes(k) ? "sn on" : "sn"}>{name}</div>
                            ))}
                          </div>
                        </>
                      )}
                      {note && <div className="note">{note}</div>}
                      <div className="chips">{v.traits.map((x, k) => <span key={k} className="chip">{x}</span>)}</div>
                      <div className="pn">
                        <button type="button" onClick={() => step(-1)}><FiArrowLeft className="flip" aria-hidden />{t.prev}</button>
                        <button type="button" onClick={() => step(1)}>{t.next}<FiArrowRight className="flip" aria-hidden /></button>
                      </div>
                    </div>
                  </motion.article>
                );
              }),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
