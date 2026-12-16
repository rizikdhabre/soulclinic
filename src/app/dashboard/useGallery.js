"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useInView, useMotionValueEvent, useScroll } from "framer-motion";

const preference = "(prefers-reduced-motion: reduce)";
function subscribe(listener) {
  const media = window.matchMedia(preference);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}
const reduceMotion = () => window.matchMedia(preference).matches;
const initial = () => false;

export default function useGallery(count) {
  const track = useRef(null);
  const stage = useRef(null);
  const [index, setIndex] = useState(0);
  const [grid, setGrid] = useState(false);
  const [manualPause, setManualPause] = useState(null);
  const [hidden, setHidden] = useState(false);
  const reduced = useSyncExternalStore(subscribe, reduceMotion, initial);
  const visible = useInView(stage, { amount: 0.5 });
  const paused = manualPause ?? reduced;
  const running = visible && !hidden && !paused && !grid;
  const lastStop = useRef(0);
  const lastChange = useRef(-Infinity);
  const targetIndex = useRef(0);
  const waiting = useRef();
  const touch = useRef(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => () => clearTimeout(waiting.current), [grid, count]);

  const select = useCallback((next, fromScroll = false) => {
    clearTimeout(waiting.current);
    if (!count) return;
    // Focusing a thumbnail can scroll the document before Motion reports the
    // position. Anchor an explicit choice to that position, not to the old one.
    if (!fromScroll && track.current) {
      const { top, height } = track.current.getBoundingClientRect();
      const distance = height - document.documentElement.clientHeight;
      const progress = distance > 0 ? Math.min(1, Math.max(0, -top / distance)) : 0;
      lastStop.current = Math.round(progress * (count - 1));
    }
    lastChange.current = performance.now();
    targetIndex.current = (next + count) % count;
    setIndex(targetIndex.current);
  }, [count]);

  // Native scrolling stays in control. Let an incoming scene settle on a fast
  // fling, keeping just the final requested stop, never a queue of animations.
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (grid || reduced || count < 2) return;
    const position = progress * (count - 1);
    if (Math.abs(position - lastStop.current) < 0.56) return;
    const stop = Math.round(position);
    const delta = stop - lastStop.current;
    lastStop.current = stop;
    clearTimeout(waiting.current);
    const target = targetIndex.current + delta;
    targetIndex.current = (target + count) % count;
    const wait = 1050 - (performance.now() - lastChange.current);
    if (wait > 0) waiting.current = setTimeout(() => select(target, true), wait);
    else select(target, true);
  });

  function toggleGrid() {
    clearTimeout(waiting.current);
    lastStop.current = 0;
    targetIndex.current = index;
    window.scrollTo({ top: 0, behavior: "instant" });
    setGrid(!grid);
  }

  function onKeyDown(event) {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === "Escape" && grid) return toggleGrid();
    if (grid || count < 2) return;
    const targets = { ArrowLeft: index + 1, ArrowRight: index - 1, Home: 0, End: count - 1 };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    select(targets[event.key]);
    setManualPause(true);
    if (event.target.hasAttribute("data-slide")) {
      stage.current.querySelectorAll("[data-slide]")[(targets[event.key] + count) % count]
        ?.focus({ preventScroll: true });
    }
  }

  return {
    track, stage, index, select, grid, toggleGrid, running, paused, onKeyDown,
    togglePlayback: () => setManualPause(!paused),
    pause: () => setManualPause(true),
    swipe: {
      onTouchStart(event) {
        touch.current = event.touches.length === 1 ? event.touches[0] : null;
      },
      onTouchEnd(event) {
        const start = touch.current;
        touch.current = null;
        if (!start || event.touches.length) return;
        const dx = event.changedTouches[0].clientX - start.clientX;
        const dy = event.changedTouches[0].clientY - start.clientY;
        if (Math.abs(dx) > Math.max(44, 1.5 * Math.abs(dy))) select(index + Math.sign(dx));
      },
    },
  };
}
