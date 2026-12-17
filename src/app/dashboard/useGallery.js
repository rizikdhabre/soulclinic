"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useInView, useMotionValueEvent, useScroll } from "framer-motion";

function mediaPreference(query) {
  const subscribe = (listener) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  };
  return [subscribe, () => window.matchMedia(query).matches, () => false];
}

const reducedMotion = mediaPreference("(prefers-reduced-motion: reduce)");
const mobileMotion = mediaPreference("(pointer: coarse), (max-width: 760px)");

export default function useGallery(count) {
  const track = useRef(null);
  const stage = useRef(null);
  const [index, setIndex] = useState(0);
  const [grid, setGrid] = useState(false);
  const [reading, setReading] = useState(false);
  const [bookingPress, setBookingPress] = useState(null);
  const [manualPause, setManualPause] = useState(null);
  const [hidden, setHidden] = useState(false);
  const reduced = useSyncExternalStore(...reducedMotion);
  const mobile = useSyncExternalStore(...mobileMotion);
  const visible = useInView(stage, { amount: 0.5 });
  const paused = manualPause ?? reduced;
  const running = visible && !hidden && !paused && !grid && !reading && !bookingPress;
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

  useEffect(() => () => clearTimeout(waiting.current), [grid, count, reduced]);

  const select = useCallback((next, fromScroll = false) => {
    clearTimeout(waiting.current);
    waiting.current = undefined;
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

  // The scroll stop already advanced. Discard its queued treatment so the next
  // deliberate scroll starts from the treatment the visitor actually sees.
  function cancelPendingChange() {
    if (waiting.current === undefined) return;
    clearTimeout(waiting.current);
    waiting.current = undefined;
    targetIndex.current = index;
  }

  function pause() {
    cancelPendingChange();
    setManualPause(true);
  }

  function beginBooking(event) {
    if (!event.isPrimary || event.button !== 0) return;
    cancelPendingChange();
    setBookingPress({ pointerId: event.pointerId });
  }

  // Keep the href stable until the browser dispatches the click. Watch the
  // window so dragging off the link also releases the hold without a click.
  useEffect(() => {
    if (!bookingPress) return;
    let release;
    const finish = () => setBookingPress(null);
    function endPress(event) {
      if (event.pointerId !== bookingPress.pointerId) return;
      if (event.type === "pointercancel") return finish();
      window.addEventListener("click", finish);
      release = setTimeout(finish, 400);
    }
    window.addEventListener("pointerup", endPress, true);
    window.addEventListener("pointercancel", endPress, true);
    window.addEventListener("blur", finish);
    return () => {
      clearTimeout(release);
      window.removeEventListener("pointerup", endPress, true);
      window.removeEventListener("pointercancel", endPress, true);
      window.removeEventListener("click", finish);
      window.removeEventListener("blur", finish);
    };
  }, [bookingPress]);

  // On phones, leave a quiet beat after the 1.55s dissolve. Keep just the
  // latest destination and let a reversal or an explicit tap cancel it.
  function requestChange(target, fromScroll) {
    if (bookingPress) return;
    cancelPendingChange();
    targetIndex.current = (target + count) % count;
    if (targetIndex.current === index) return;
    const interval = mobile ? 2400 : 1050;
    const wait = interval - (performance.now() - lastChange.current);
    if (wait > 0) waiting.current = setTimeout(() => select(target, fromScroll), wait);
    else select(target, fromScroll);
  }

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (grid || reading || reduced || count < 2) return;
    const position = progress * (count - 1);
    if (Math.abs(position - lastStop.current) < 0.56) return;
    const stop = Math.round(position);
    const delta = stop - lastStop.current;
    lastStop.current = stop;
    requestChange(targetIndex.current + delta, true);
  });

  function toggleGrid() {
    cancelPendingChange();
    lastStop.current = 0;
    window.scrollTo({ top: 0, behavior: "instant" });
    setGrid(!grid);
  }

  function onKeyDown(event) {
    if (reading || bookingPress || event.altKey || event.metaKey || event.ctrlKey) return;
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
    reading, beginBooking,
    openDetails() {
      cancelPendingChange();
      setReading(true);
    },
    closeDetails: () => setReading(false),
    sceneDuration: mobile ? 13000 : 10500,
    togglePlayback: () => paused ? setManualPause(false) : pause(),
    pause,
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
        if (Math.abs(dx) <= Math.max(44, 1.5 * Math.abs(dy))) return;
        const next = index + Math.sign(dx);
        if (mobile && !reduced) requestChange(next, false);
        else select(next);
      },
    },
  };
}
