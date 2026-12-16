"use client";

import { useRef } from "react";
import { Alexandria, Noto_Naskh_Arabic } from "next/font/google";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import styles from "./ClinicMotion.module.css";

const display = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--display-ar" });
const body = Alexandria({ subsets: ["arabic"], variable: "--body-ar" });

export function ClinicPage({ children }) {
  return (
    <div className={`${styles.page} ${display.variable} ${body.variable}`}>
      {children}
    </div>
  );
}

// The content stays in normal document flow. Only the image plane travels.
export function PhotoFrame({ children, className, hero = false }) {
  const frame = useRef(null);
  const reduced = useReducedMotion();
  const visible = useInView(frame, { once: true, amount: 0.08 });
  const { scrollYProgress } = useScroll({
    target: frame,
    offset: [hero ? "start start" : "start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], hero ? ["0%", "18%"] : ["-5%", "5%"]);

  return (
    <div ref={frame} className={`${styles.frame} ${className}`} data-hero={hero} data-visible={hero || visible}>
      <motion.div className={styles.plane} style={{ y: reduced ? 0 : y }}>
        {children}
      </motion.div>
    </div>
  );
}

export function Reveal({ children, className, delay = 0 }) {
  const ref = useRef(null);
  const visible = useInView(ref, { once: true, amount: 0.08 });
  return (
    <div ref={ref} className={`${styles.reveal} ${className}`}
      data-visible={visible} style={{ "--delay": delay + "ms" }}>
      {children}
    </div>
  );
}
