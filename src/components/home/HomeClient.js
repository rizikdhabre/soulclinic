"use client";

import { ArrowLeft, Sparkles, Leaf, Heart } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import axios from "axios";
import { useEffect, useState } from "react";
import NeonLoader from "@/components/ui/loading";
import HijriCuppingTable from "@/components/ui/HijriCuppingTable";
import { ClinicPage, PhotoFrame, Reveal } from "@/components/clinic/ClinicMotion";
import common from "@/components/clinic/ClinicMotion.module.css";
import styles from "./Home.module.css";

const HomePage = ({ initialHeroImage, children }) => {
  const [loadingImg, setLoadingImg] = useState(true);
  const [heroImage, setHeroImage] = useState(initialHeroImage || null);
  const [bubblePhase, setBubblePhase] = useState("hero");

  useEffect(() => {
    const timer = setTimeout(() => {
      setBubblePhase("floating");
    }, 5000);

    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    const fetchHeroImage = async () => {
      try {
        const res = await axios.get("/api/admin/upload-hero-image");
        if (res.data?.heroImageUrl) {
          setHeroImage(res.data.heroImageUrl);
        }
      } catch (err) {
        console.error("Failed to fetch hero image", err);
      }
    };

    fetchHeroImage();
  }, []);

  return (
    <ClinicPage>
      <section className={styles.hero}>
        <PhotoFrame className={styles.photo} hero>
          {(loadingImg || !heroImage) && (
            <div className={styles.loading}>
              <NeonLoader width={260} height={70} />
              <p>جاري تحميل الصورة...</p>
            </div>
          )}
          {heroImage && (
            <Image
              src={heroImage}
              alt="SoulClinic Hero"
              fill
              priority
              sizes="(max-width: 760px) max(100vw, 100svh), 100vw"
              className={loadingImg ? styles.pending : undefined}
              onLoad={() => setLoadingImg(false)}
            />
          )}
        </PhotoFrame>

        <div className={styles.copy}>
          <h1>
            لـ حياة بلا آلام..{" "}
            <span>وطاقة وسلام</span>
          </h1>
          <p>
            اSOUL Clinic | مركز للعلاج الطبيعي (حجامة*ابر صينية*مساج علاجي) ديرحنا 📍
          </p>

          <a className={styles.perfume} data-phase={bubblePhase} href="https://www.soulperfume.co">
            {bubblePhase === "hero" ? (
              <span>
                عطورنا
                <br />
                متوفرة الآن!
                <br />
                اضغط هنا
              </span>
            ) : (
              <span>عطور</span>
            )}
          </a>

          <div className={styles.actions}>
            <Button asChild size="xlg" className={common.action}>
              <Link href="/dashboard">
                احجز موعدك الآن
                <ArrowLeft strokeWidth={1.65} />
              </Link>
            </Button>
            <a href="https://www.soulperfume.co/" className={styles.shop}>عطور SOUL</a>
          </div>
        </div>
      </section>

      <Reveal className={styles.calendar}>
        <HijriCuppingTable />
      </Reveal>

      <section className={styles.features}>
        <Reveal className={styles.heading}>
          <h2>لماذا تختار عيادة SOUL؟</h2>
        </Reveal>
        <div className={styles.columns}>
          {[
            {
              icon: Leaf,
              title: "علاجات الطبيعية",
              description:
                "نعتمد في جلساتنا على العلاج الطبيعي لتحقيق شفاء نقي خالٍ من الكيماويات وبمواد طبيعية فقط",
            },
            {
              icon: Heart,
              title: "خبراء معتمدون",
              description:
                "نضع بين أيديكم خبرة سنوات طويلة من الممارسة والرعاية الاحترافية",
            },
            {
              icon: Sparkles,
              title: "تغيير في حياتك الصحية",
              description:
                "استمتع بفوائد علاجية عميقة ومستدامة تمتد أثرها لكل لحظة في يومك",
            },
          ].map((feature, index) => (
            <Reveal key={feature.title} className={styles.feature} delay={index * 105}>
              <div className={styles.emblem}>
                <feature.icon size={27} strokeWidth={1.5} />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </Reveal>
          ))}
        </div>
        {children}
      </section>
    </ClinicPage>
  );
};

export default HomePage;
