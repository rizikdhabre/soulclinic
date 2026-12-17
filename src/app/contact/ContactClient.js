"use client";

import { useRef } from "react";
import { ArrowUpLeft, MapPin, Navigation, Phone, X } from "lucide-react";
import { FaApple, FaInstagram, FaWhatsapp, FaWaze } from "react-icons/fa";
import { SiGooglemaps } from "react-icons/si";
import { business } from "@/lib/seo/business";
import { ClinicPage, Reveal } from "@/components/clinic/ClinicMotion";
import Journey from "./Journey";
import styles from "./Contact.module.css";

const pin = encodeURIComponent("32.8612376,35.36135");
const address = `شارع القدس، ${business.locality}`;
const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${pin}`;
const directions = [
  { name: "Waze", icon: FaWaze, href: `https://www.waze.com/ul?ll=${pin}&navigate=yes` },
  { name: "Google Maps", icon: SiGooglemaps, href: mapsUrl },
  { name: "Apple Maps", icon: FaApple, href: `https://maps.apple.com/directions?destination=${pin}&mode=driving` },
];

function DirectionLinks({ onChoose }) {
  return directions.map(({ name, icon: Icon, href }) => (
    <a key={name} href={href} onClick={onChoose}>
      <Icon size={26} aria-hidden />
      <bdi>{name}</bdi>
      <ArrowUpLeft size={20} aria-hidden />
    </a>
  ));
}

// Mobile WebKit can skip links when tabbing through a native dialog.
function cycleChoices(event) {
  if (event.key !== "Tab" || event.metaKey || event.ctrlKey || event.altKey) return;
  const choices = Array.from(event.currentTarget.querySelectorAll("button, a[href]"));
  const current = choices.indexOf(document.activeElement);
  const step = event.shiftKey ? -1 : 1;
  event.preventDefault();
  choices[(current + step + choices.length) % choices.length].focus();
}

export default function Contact() {
  const chooser = useRef(null);
  function openDirections(event) {
    if (!chooser.current?.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    chooser.current.showModal();
  }

  return (
    <ClinicPage>
      <section className={styles.visit} dir="rtl">
        <Journey href={mapsUrl} onLocate={openDirections} />
        <div className={styles.info}>
          <h1>زورونا</h1>
          <p className={styles.intro}>
            نرحّب بكم لزيارتنا والتعرّف على خدماتنا عن قرب، حيث نوفّر لكم
            بيئة هادئة ورعاية مهنية تهدف إلى راحتكم وشفائكم.
          </p>

          <div className={styles.contacts}>
            <a href={mapsUrl} className={styles.location} aria-haspopup="dialog" onClick={openDirections}>
              <MapPin aria-hidden />
              <span>
                <span className={styles.label}>الموقع</span>
                <strong>{address}</strong>
              </span>
              <Navigation className={styles.direction} aria-hidden />
            </a>
            <noscript>
              <nav className={styles.sheet} aria-label="اختر تطبيق الملاحة">
                <DirectionLinks />
              </nav>
            </noscript>

            <a href={`tel:${business.phone}`} className={styles.phone}>
              <Phone aria-hidden />
              <span>
                <span className={styles.label}>الهاتف</span>
                <strong dir="ltr">+972 53-2286019</strong>
                <span className={styles.hours}>السبت – الاثنين: <bdi dir="ltr">9:00 - 20:00</bdi></span>
              </span>
              <ArrowUpLeft aria-hidden />
            </a>

            <div className={styles.social}>
              <a href={business.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                <FaWhatsapp size={23} aria-hidden /> واتساب
              </a>
              <a href={business.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <FaInstagram size={22} aria-hidden /> إنستغرام
              </a>
            </div>
          </div>
        </div>
      </section>

      <Reveal className={styles.map}>
        <a href={mapsUrl} className={styles.mapBar} aria-haspopup="dialog" onClick={openDirections}>
          <span><MapPin size={21} aria-hidden />{address}</span>
          <span>الاتجاهات <Navigation size={17} aria-hidden /></span>
        </a>
        <iframe
          title="موقع عيادة SOUL في دير حنا"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3351.3961089105705!2d35.361349975463476!3d32.86123757362853!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x151c37002ffa1b4f%3A0xf8e9e372a89e34c7!2sSoul!5e0!3m2!1sar!2sil!4v1768973816043"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </Reveal>

      <dialog ref={chooser} className={styles.chooser} aria-labelledby="choose-navigation" onKeyDown={cycleChoices}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className={styles.sheet}>
          <div className={styles.sheetTop}>
            <h2 id="choose-navigation">اختر تطبيق الملاحة</h2>
            <button type="button" aria-label="إغلاق" onClick={() => chooser.current.close()}>
              <X size={21} aria-hidden />
            </button>
          </div>
          <p>{address}</p>
          <DirectionLinks onChoose={() => chooser.current.close()} />
        </div>
      </dialog>
    </ClinicPage>
  );
}
