import React, { act, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import useGallery from "@/app/dashboard/useGallery";

const motion = vi.hoisted(() => ({}));
vi.mock("framer-motion", () => ({
  useInView: () => true,
  useScroll: () => ({ scrollYProgress: {} }),
  useMotionValueEvent: (_, __, handler) => { motion.scroll = handler; },
}));

let root, gallery;
function Probe() {
  const current = useGallery(5);
  useEffect(() => { gallery = current; });
  return null;
}

beforeEach(async () => {
  vi.useFakeTimers();
  const events = { addEventListener() {}, removeEventListener() {} };
  const document = { ...events, nodeType: 9, defaultView: globalThis };
  const container = { ...events, nodeType: 1, tagName: "DIV", ownerDocument: document };
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("window", globalThis);
  const pointers = new EventTarget();
  for (const method of ["addEventListener", "removeEventListener", "dispatchEvent"]) {
    vi.stubGlobal(method, pointers[method].bind(pointers));
  }
  vi.stubGlobal("document", document);
  vi.stubGlobal("HTMLIFrameElement", class {});
  vi.stubGlobal("matchMedia", query => ({ ...events, matches: query.includes("pointer: coarse") }));
  root = createRoot(container);
  await act(async () => root.render(React.createElement(Probe)));
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

async function twoQuickScrolls() {
  await act(async () => motion.scroll(.25));
  await vi.advanceTimersByTimeAsync(470);
  await act(async () => motion.scroll(.5));
  expect(gallery.index).toBe(1);
}

it("retains the delayed second transition during uninterrupted scrolling", async () => {
  await twoQuickScrolls();
  await act(async () => { await vi.advanceTimersByTimeAsync(2400); });
  expect(gallery.index).toBe(2);
});

const press = () => act(async () => gallery.beginBooking({ pointerId: 7, button: 0, isPrimary: true }));
const send = (type, pointerId = 7) => act(async () => {
  window.dispatchEvent(Object.assign(new Event(type), { pointerId }));
});

it("holds the visible treatment through press, release and click even with a queued scroll", async () => {
  await twoQuickScrolls();
  await press();
  expect(gallery.running).toBe(false);
  await act(async () => { await vi.advanceTimersByTimeAsync(2600); });
  await send("pointerup");
  expect(gallery.index).toBe(1);
  expect(gallery.running).toBe(false);
  await send("click");
  expect(gallery.running).toBe(true);
  await act(async () => motion.scroll(.75));
  expect(gallery.index).toBe(2);
});

it("a second press on the same pointer cannot be released by a previous timeout or another finger", async () => {
  await press();
  await send("pointerup");
  await press();
  await send("click", 11);
  await act(async () => { await vi.advanceTimersByTimeAsync(600); });
  expect(gallery.running).toBe(false);
  await send("pointercancel");
  expect(gallery.running).toBe(true);
});

it.each(["pointercancel", "blur", "pointerup"])(
  "resumes autoplay after a canceled booking press (%s) without changing the user's Pause setting",
  async event => {
    await press();
    await send("pointercancel", 11);
    expect(gallery.running).toBe(false);
    await send(event);
    await act(async () => { await vi.advanceTimersByTimeAsync(600); });
    expect(gallery.running).toBe(true);

    await act(async () => gallery.pause());
    await press();
    await send(event);
    await act(async () => { await vi.advanceTimersByTimeAsync(600); });
    expect(gallery.paused).toBe(true);
    expect(gallery.running).toBe(false);
  },
);

it.each(["togglePlayback", "pause", "openDetails"])(
  "%s cancels the queued transition and keeps scrolling relative to the visible treatment",
  async action => {
    await twoQuickScrolls();
    await act(async () => gallery[action]());
    expect(gallery.running).toBe(false);
    await act(async () => { await vi.advanceTimersByTimeAsync(2400); });
    expect(gallery.index).toBe(1);

    if (gallery.reading) await act(async () => gallery.closeDetails());
    await act(async () => motion.scroll(.75));
    expect(gallery.index).toBe(2);
  },
);
