"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ClinicPage, PhotoFrame, Reveal } from "@/components/clinic/ClinicMotion";
import common from "@/components/clinic/ClinicMotion.module.css";
import styles from "./Treatment.module.css";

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
          <article key={i} className={styles.service}>
            <PhotoFrame className={styles.photo}>
              {s.imageUrl ? (
                <img
                  src={s.imageUrl}
                  alt={s.title}
                  loading="lazy"
                />
              ) : (
                <div className={styles.missing}>
                  No image available
                </div>
              )}
            </PhotoFrame>

            <Reveal className={styles.details} delay={100}>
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
            </Reveal>
          </article>
        ))}
      </div>
    </ClinicPage>
  );
}
