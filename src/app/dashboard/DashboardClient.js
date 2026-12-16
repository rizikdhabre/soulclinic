"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link, { useLinkStatus } from "next/link";
import { ArrowLeft, ArrowRight, LayoutGrid, GalleryHorizontal, LoaderCircle, Pause, Play, Plus, X } from "lucide-react";
import useGallery from "./useGallery";
import styles from "./Gallery.module.css";

const number = (value) => String(value).padStart(2, "0");
const sceneSize = "(max-width: 760px) 100vw, 80vw";
const clean = (text) => text.replace(/[\p{Extended_Pictographic}\uFE0F\u200D\s]+$/gu, "").trim() || text;

function LinkArrow() {
  const { pending } = useLinkStatus();
  return pending
    ? <LoaderCircle className={styles.pending} size={21} aria-hidden />
    : <ArrowLeft size={21} strokeWidth={1.7} aria-hidden />;
}

function BookingLink({ treatment }) {
  return (
    <Link className={styles.discover} href={treatment.href} prefetch={false}
      aria-label={`احجز موعدك الان – ${treatment.title}`}>
      احجز موعدك الان <LinkArrow />
    </Link>
  );
}

function Lotus() {
  return (
    <svg viewBox="0 0 58 38" width="48" height="32" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden>
      <path d="M29 33C17 22 22 10 29 3c7 7 12 19 0 30Zm0 0C15 33 9 22 9 11c5 1 10 3 13 7m7 15c14 0 20-11 20-22-5 1-10 3-13 7"/>
      <path d="M29 33C17 38 6 32 2 22l9 1m18 10c12 5 23-1 27-11l-9 1" />
    </svg>
  );
}

function Photo({ photo, ...props }) {
  if (!photo) return <span className={styles.missing}><Lotus /></span>;
  // R2 assets load directly. Other pages keep their existing image policy.
  const direct = !photo.src.startsWith("/") && !photo.src.startsWith("https://storage.googleapis.com/");
  return <Image src={photo.src} alt={photo.alt} fill unoptimized={direct} {...props} />;
}

function Exposure({ photo, reveal, fail, onRevealed }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={styles.frame} data-ready={loaded}
      onAnimationEnd={(event) => {
        if (reveal && event.target === event.currentTarget) onRevealed(photo);
      }}>
      <Photo photo={photo} sizes={sceneSize} fetchPriority="high" loading="eager"
        onLoad={() => setLoaded(true)} onError={() => fail(photo.src)} />
    </div>
  );
}

// Hold only the last fully revealed photo behind each incoming frame. A rapid
// reversal can reuse that layer immediately, even on a slow connection.
function Backdrop({ photo, upcoming, fail }) {
  const [base, setBase] = useState(null);
  return (
    <div className={styles.backdrop} aria-hidden>
      <div className={styles.canvas}>
        {!photo && <span className={styles.missing}><Lotus /></span>}
        {photo && [base?.src !== photo.src && base, photo].filter(Boolean).map((frame) => (
          <Exposure key={frame.src} photo={frame} fail={fail} reveal={frame === photo}
            onRevealed={setBase} />
        ))}
        {base && upcoming && upcoming.src !== photo?.src && (
          <div className={styles.warm}>
            <Photo photo={upcoming} sizes={sceneSize} fetchPriority="low" loading="eager" />
          </div>
        )}
      </div>
      <div className={styles.shade} />
      <div className={styles.dust}>
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} style={{
            left: (i * 47) % 97 + "%", top: (i * 17) % 87 + "%",
            animationDelay: -i * 2.4 + "s", animationDuration: 10 + i % 7 + "s",
          }}/>
        ))}
      </div>
    </div>
  );
}

function Gallery({ treatments }) {
  const count = treatments.length;
  const { track, stage, index, select, grid, toggleGrid, running, paused,
    togglePlayback, pause, onKeyDown, swipe, sceneDuration, reading, openDetails, closeDetails } = useGallery(count);
  const dialog = useRef(null);
  const rail = useRef(null);
  const [failed, setFailed] = useState(() => new Set());
  const [positions, setPositions] = useState({});
  const clock = useRef({ id: null, elapsed: 0 });
  const active = treatments[index];
  const available = (t) => t.photos.filter((item) => !failed.has(item.src));
  const photos = available(active);
  const hasAlternate = photos.length > 1;
  const current = (positions[active.id] || 0) % (photos.length || 1);
  const photo = photos[current];
  const next = treatments[(index + 1) % count];
  const nextPhotos = available(next);
  const upcoming = hasAlternate && !current && running
    ? photos[1]
    : nextPhotos[(positions[next.id] || 0) % (nextPhotos.length || 1)];
  const canPlay = count > 1 || hasAlternate;
  const title = clean(active.title);
  function readTreatment() {
    openDetails();
    dialog.current.showModal();
  }

  function fail(src) {
    setFailed((previous) => previous.has(src) ? previous : new Set(previous).add(src));
  }

  useEffect(() => {
    const timer = clock.current;
    if (timer.id !== active.id || grid) {
      timer.id = active.id;
      timer.elapsed = 0;
    }
    if (!running || !canPlay) return;
    const changePhoto = () => setPositions((p) => ({ ...p, [active.id]: (p[active.id] || 0) + 1 }));
    if (count === 1) {
      const repeat = setInterval(changePhoto, sceneDuration / 2);
      return () => clearInterval(repeat);
    }
    const started = performance.now();
    const halfway = sceneDuration / 2 - timer.elapsed;
    const swap = hasAlternate && halfway > 0 ? setTimeout(changePhoto, halfway) : undefined;
    const advance = setTimeout(() => select(index + 1), sceneDuration - timer.elapsed);
    return () => {
      timer.elapsed = (timer.elapsed + performance.now() - started) % sceneDuration;
      clearTimeout(swap);
      clearTimeout(advance);
    };
  }, [active.id, running, grid, index, select, count, canPlay, hasAlternate, sceneDuration]);

  useEffect(() => {
    const row = rail.current;
    if (!row || grid) return;
    const button = row.children[index];
    const offset = button.getBoundingClientRect().left - row.getBoundingClientRect().left;
    row.scrollBy({ left: offset - (row.clientWidth - button.offsetWidth) / 2, behavior: "auto" });
  }, [index, grid]);

  return (
    <div className={styles.gallery} data-grid={grid} data-playing={running}
      ref={track} style={{ "--stops": count - 1, "--clock": sceneDuration + "ms" }}
      onKeyDown={onKeyDown} onFocus={(e) => {
        if (!reading && !dialog.current?.open && e.target.matches(":focus-visible")) pause();
      }}>
      {!grid && count > 1 && treatments.map((t, i) => (
        <span key={t.id} aria-hidden className={styles.stop} style={{ "--stop": i }} />
      ))}
      <section className={styles.stage} ref={stage} aria-label="علاجاتنا" aria-roledescription="معرض">
        {!grid && <Backdrop photo={photo} upcoming={upcoming} fail={fail} />}
        <div className={styles.feature} {...swipe}>
          <div className={styles.copy}>
            <h1 className={styles.kicker}><Lotus />علاجاتنا</h1>
            {!grid && (
              <div aria-live={running ? "off" : "polite"} aria-atomic="true">
                <div className={styles.caption} key={active.id}>
                  <h2 className={title.length > 11 ? styles.long : ""}>
                    {active.description ? (
                      <button type="button" aria-haspopup="dialog" onClick={readTreatment}>
                        <bdi>{title}</bdi>
                      </button>
                    ) : <bdi>{title}</bdi>}
                  </h2>
                  {active.description && (
                    <p>
                      <button type="button" className={styles.summary} aria-haspopup="dialog"
                        aria-label={`عرض شرح ${title} كاملًا`} onClick={readTreatment}>
                        <span>{clean(active.description)}</span>
                        <Plus size={17} aria-hidden />
                      </button>
                    </p>
                  )}
                </div>
              </div>
            )}
            <div className={styles.actions}>
              {!grid && <BookingLink treatment={active} />}
              <button type="button" className={styles.toggle} data-grid-toggle=""
                aria-controls="treatment-index" aria-expanded={grid} onClick={toggleGrid}>
                {grid ? <GalleryHorizontal size={19} aria-hidden /> : <LayoutGrid size={19} aria-hidden />}
                {grid ? "العودة للمعرض" : "كل العلاجات"}
              </button>
            </div>
          </div>
        </div>

        {!grid && canPlay && (
          <div className={styles.deck}>
            <div className={styles.console}>
              <div className={styles.count} dir="ltr">
                <strong>{number(index + 1)}</strong><span>/</span>{number(count)}
              </div>
              <div className={styles.meter} aria-hidden>
                <i key={active.id} />
              </div>
              <div className={styles.controls}>
                {count > 1 && <button type="button" aria-label="العلاج السابق" onClick={() => select(index - 1)}><ArrowRight aria-hidden /></button>}
                <button type="button" aria-label={paused ? "تشغيل العرض" : "إيقاف العرض مؤقتًا"} onClick={togglePlayback}>
                  {paused ? <Play size={16} fill="currentColor" aria-hidden /> : <Pause size={16} fill="currentColor" aria-hidden />}
                </button>
                {count > 1 && <button type="button" aria-label="العلاج التالي" onClick={() => select(index + 1)}><ArrowLeft aria-hidden /></button>}
              </div>
            </div>
            {count > 1 && (
              <div className={styles.rail} ref={rail} role="group" aria-label="اختر العلاج">
                {treatments.map((t, i) => {
                  const cover = available(t)[0];
                  return (
                    <button key={t.id} type="button" data-slide={i} aria-label={t.title}
                      aria-pressed={index === i} onClick={() => select(i)}>
                      <Photo photo={cover} sizes="120px" onError={() => fail(cover.src)} />
                      <span className={styles.label}>{clean(t.title)}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className={styles.index} id="treatment-index" hidden={!grid}>
          {treatments.map((t, i) => {
            const cover = available(t)[0];
            return (
              <Link key={t.id} href={t.href} prefetch={false} style={{ "--order": Math.min(i, 8) }}>
                {grid && <Photo photo={cover} sizes="(max-width: 660px) 95vw, (max-width: 1000px) 45vw, 31vw"
                  onError={() => fail(cover.src)} />}
                <span className={styles.ordinal}>{number(i + 1)}</span>
                <h2><bdi>{clean(t.title)}</bdi><LinkArrow /></h2>
              </Link>
            );
          })}
        </div>
      </section>
      {!grid && active.description && (
        <dialog className={styles.reader} ref={dialog} aria-labelledby="treatment-title"
          onClose={closeDetails} onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}>
          <div className={styles.sheet}>
            <div className={styles.sheetHeading}>
              <h2 id="treatment-title"><bdi>{active.title}</bdi></h2>
              <button type="button" aria-label="إغلاق" onClick={() => dialog.current.close()}>
                <X size={22} aria-hidden />
              </button>
            </div>
            <p key={active.id}>{active.description}</p>
            <BookingLink treatment={active} />
          </div>
        </dialog>
      )}
    </div>
  );
}

export default function DashboardClient({ treatments }) {
  if (!treatments.length) {
    return <section className={styles.empty}><Lotus /><h1>علاجاتنا</h1><p>لا توجد علاجات متاحة حاليًا.</p></section>;
  }
  return <Gallery key={treatments.map((t) => t.id).join(":")} treatments={treatments} />;
}
