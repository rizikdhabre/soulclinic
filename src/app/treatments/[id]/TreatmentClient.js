"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRouter } from "next/navigation";
import { ClinicPage } from "@/components/clinic/ClinicMotion";
import ServiceImage from "@/components/clinic/ServiceImage";
import common from "@/components/clinic/ClinicMotion.module.css";
import styles from "./Treatment.module.css";

// Measure the whole service, so a photo can stay in place as the copy passes it.
function ServiceScene({ service, children }) {
  const scene = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: scene, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, {
    stiffness: 120, damping: 24, mass: .7, restDelta: .0005, restSpeed: .005,
  });
  // Open to full width, hold the shot at reading height, then push in and fade.
  const phases = [0, .32, .54, .94];
  const frame = useTransform(progress, phases, [.82, 1, 1, .94]);
  const zoom = useTransform(progress, phases, [1.32, 1.04, 1, 1.23]);
  const y = useTransform(progress, phases, ["-9%", "-2%", "2%", "9%"]);
  const light = useTransform(progress, [0, .29, .54, .87], [.35, 1, 1, .12]);
  const lift = useTransform(progress, [.12, .42, .76], [38, 0, -12]);
  const line = useTransform(progress, [.18, .43], [0, 1]);

  return (
    <article ref={scene} className={styles.service}>
      <motion.div className={styles.photo} style={reduced ? undefined : { scale: frame, opacity: light }}>
        {service.imageUrl ? (
          <motion.div className={styles.image} style={reduced ? undefined : { scale: zoom, y }}>
            <ServiceImage src={service.imageUrl} alt={service.imageAlt || service.title}
              sizes="(max-width: 860px) 100vw, (max-aspect-ratio: 4/5) 100vw, 60vw" loading="lazy" />
          </motion.div>
        ) : (
          <div className={styles.missing}>No image available</div>
        )}
      </motion.div>
      <motion.div className={styles.details} style={reduced ? undefined : { y: lift }}>
        <motion.span className={styles.rule} aria-hidden style={reduced ? undefined : { scaleX: line }} />
        {children}
      </motion.div>
    </article>
  );
}

export default function TreatmentDetails({ treatment, children }) {
  const id = treatment._id;
  const router = useRouter();
  const HUJAMA_ID = "69dbaf697f07ea94b798a89f";
  const isHujama = id === HUJAMA_ID;

  const [expanded, setExpanded] = useState({});

  const toggleExpand = (index) => {
    setExpanded((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleBookNow = (service) => {
    const params = new URLSearchParams({
      treatmentId: id,
      duration: service.duration,
      price: service.price,
      title: service.title,
    });

    if (isHujama && service.cupsCount) {
      params.append("cupsCount", service.cupsCount);
    }

    router.push(`/appointments?${params.toString()}`);
  };

  return (
    <ClinicPage>
      <div className={styles.intro}>
        {children}
        <h1>{treatment.title}</h1>
        <p>{treatment.description}</p>
      </div>

      <div className={styles.collection}>
        {treatment.services?.map((s, i) => (
          <ServiceScene key={i} service={s}>
            <h3>{s.title}</h3>
            <p className={styles.description} data-expanded={!!expanded[i]}>
              {s.description}
            </p>

            {s.description.length > 10 && (
              <button
                className={styles.expand}
                aria-expanded={!!expanded[i]}
                onClick={() => toggleExpand(i)}
              >
                {expanded[i] ? "عرض أقل" : "عرض المزيد"}
              </button>
            )}

            <div className={styles.terms}>
              <span>المدة: {s.duration}</span>
              <span>
                السعر: {s.price} {s.currency}
              </span>
            </div>

            <button
              onClick={() => handleBookNow(s)}
              className={common.action}
            >
              احجز الآن
            </button>
          </ServiceScene>
        ))}
      </div>
    </ClinicPage>
  );
}
