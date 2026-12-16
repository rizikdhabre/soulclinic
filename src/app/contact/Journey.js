import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import styles from "./Contact.module.css";

// Decorative contours, separate from the real, interactive map below.
function Contours() {
  return (
    <svg className={styles.terrain} viewBox="0 0 1000 800" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="ridge-ink" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="currentColor" stopOpacity=".13" />
          <stop offset=".35" stopColor="currentColor" stopOpacity=".8" />
          <stop offset=".69" stopColor="currentColor" stopOpacity=".24" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".54" />
        </linearGradient>
        <path id="ridge" d="M-380 442 C-70 293 36 618 203 399 S436 362 512 234 S442 99 721 40 S788 -156 1110 -270" />
        <g id="hills" stroke="url(#ridge-ink)">
          {Array.from({ length: 46 }, (_, i) => (
            <use key={i} href="#ridge" transform={`translate(${-i * 7} ${-i * 11}) rotate(${i * .46} 300 340)`}
              strokeWidth={i % 6 ? 1 : 1.8} />
          ))}
        </g>
        <path id="trail" d="M-32 719 C113 522 212 773 299 641 S140 570 210 498 C270 433 374 557 407 478 S440 391 500 400" />
      </defs>
      <use href="#hills" />
      <use href="#hills" transform="translate(1000 800) rotate(180)" />
      <g className={styles.trail} stroke="currentColor" strokeLinecap="round">
        <use href="#trail" strokeWidth="12" opacity=".12" />
        <use href="#trail" strokeWidth="3" />
      </g>
      <g className={styles.dust} fill="currentColor">
        {Array.from({ length: 48 }, (_, i) => (
          <circle key={i} cx={(i * 257) % 997} cy={(i * i * 71) % 787} r={i % 4 ? 1.3 : 2.6} />
        ))}
      </g>
    </svg>
  );
}

export default function Journey({ onLocate }) {
  const art = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: art, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.34]);

  return (
    <div className={styles.art} ref={art}>
      <motion.div className={styles.scene} style={reduced ? undefined : { y, scale }}>
        <Contours />
        <button type="button" className={styles.pin} onClick={onLocate}
          aria-label="فتح الاتجاهات إلى عيادة SOUL" aria-haspopup="dialog">
          <svg viewBox="0 0 64 80" fill="none" aria-hidden>
            <linearGradient id="pin-gold" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#fff5c7" />
              <stop offset=".46" stopColor="#edc684" />
              <stop offset="1" stopColor="#ad753a" />
            </linearGradient>
            <path fill="url(#pin-gold)" fillRule="evenodd" d="M32 78C27 73 3 51 3 31a29 29 0 1 1 58 0C61 51 37 73 32 78Zm0-34a13 13 0 1 0 0-26 13 13 0 1 0 0 26Z" />
          </svg>
        </button>
      </motion.div>
    </div>
  );
}
