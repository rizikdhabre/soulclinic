import DashboardClient from "./DashboardClient";
import { Alexandria, Noto_Naskh_Arabic } from "next/font/google";
import { getGallery } from "./catalogue";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl } from "@/lib/seo/business";
import JsonLd from "@/components/seo/JsonLd";

const display = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--display-ar" });
const body = Alexandria({ subsets: ["arabic"], variable: "--body-ar" });

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({ title: "الحجامة والمساج وخدمات العيادة في دير حنا", description: "تعرّف على خدمات عيادة SOUL في دير حنا. قارن خيارات الجلسات ومدتها وأسعارها، واطّلع على التفاصيل قبل الحجز.", path: "/dashboard" });
export default async function Dashboard() {
  const records = await getGallery();
  const schema = {
    "@type": "CollectionPage",
    url: absoluteUrl("/dashboard"),
    name: "علاجاتنا",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: records.map((t, i) => ({
        "@type": "ListItem", position: i + 1, name: t.title, url: absoluteUrl(t.href),
      })),
    },
  };
  return (
    <main className={`${display.variable} ${body.variable}`}>
      <DashboardClient treatments={records} />
      <JsonLd data={schema} />
    </main>
  );
}
