"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { Alexandria, Noto_Naskh_Arabic } from "next/font/google";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpLeft, Flower2, Heart, Leaf, MapPin, Phone } from "lucide-react";
import { business } from "@/lib/seo/business";
import Lotus from "./Lotus";
import styles from "./Footer.module.css";

const display = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--display-ar" });
const body = Alexandria({ subsets: ["arabic"], variable: "--body-ar" });

const links = [
  { href: "/dashboard", label: "تصفّح العلاجات والأسعار", icon: Flower2 },
  { href: "/about", label: "تعرّف على عيادة SOUL", icon: Leaf },
  { href: "/contact", label: "موقع العيادة والتواصل", icon: MapPin },
];

export default function Footer() {
  const footer = useRef(null);
  const visible = useInView(footer, { amount: 0.18 });

  return (
    <footer ref={footer} dir="rtl" data-visible={visible}
      className={`${styles.footer} ${display.variable} ${body.variable}`}>
      <div className={styles.brand}>
        <Lotus />
        <span dir="ltr" className={styles.name}>Soul</span>
        <p>استعادة التوازن، وشفاء الجسد، وتهدئة الروح</p>
      </div>

      <div className={styles.details}>
        <div className={styles.contact}>
          <div>
            <h2>اتصل بنا</h2>
            <p><MapPin aria-hidden size={16} /> ديرحنا</p>
          </div>
          <a href={`tel:${business.phone}`}>
            <Phone aria-hidden size={20} />
            <bdi dir="ltr">{business.displayPhone}</bdi>
          </a>
        </div>
        <nav aria-label="روابط العيادة" className={styles.links}>
          <h2>عيادة <bdi>SOUL</bdi> في دير حنا</h2>
          <ul>
            {links.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href}>
                  <Icon aria-hidden size={20} />
                  {label}
                  <ArrowLeft aria-hidden size={18} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className={styles.credits}>
        <div className={styles.seal}>
          <Image src={business.logo} alt="Soul Logo" width={160} height={240} />
        </div>
        <p><bdi dir="ltr">© {new Date().getFullYear()} Soul.</bdi> جميع الحقوق محفوظة.</p>
        <p>صُنع بـ <Heart size={15} fill="currentColor" aria-hidden /> من أجل صحتك ورفاهيتك</p>
        <p>
          تم التطوير بواسطة
          <a href="https://www.instagram.com/rizikdhabre1/" target="_blank" rel="noopener noreferrer">
            <bdi>Rizik Dhabre</bdi>
            <ArrowUpLeft size={14} aria-hidden />
          </a>
        </p>
      </div>
    </footer>
  );
}
