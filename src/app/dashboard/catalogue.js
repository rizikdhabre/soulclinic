import { getCollection } from "@/lib/db";
import { isPublic, publicImage, PUBLIC_FILTER, treatmentPath } from "@/lib/catalogue/model";
import { applyTreatmentOrder, getTreatmentOrder } from "@/lib/treatmentOrdering";

// Keep the extra public media hosts local to this gallery. The existing
// catalogue serializer drops R2 URLs before they reach a client component.
function galleryImage(value) {
  const src = publicImage(value);
  if (src) return src;
  if (typeof value !== "string") return;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return;
    const customDomain = process.env.R2_PUBLIC_URL || process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
    if (url.hostname.endsWith(".r2.dev") ||
        (customDomain && url.origin === new URL(customDomain).origin)) {
      return url.href;
    }
  } catch {
    // Ignore a malformed upload and try the next published service.
  }
}

function toSlide(record) {
  const photos = new Map();
  // Prefer a single treatment photo to a bundled offer as the cover. Keep
  // the upload order within each group and include the offers in playback.
  const services = (record.services || []).filter(isPublic);
  const isBundle = (service) => Number(service.title?.includes("+") || false);
  for (const service of services.sort((a, b) => isBundle(a) - isBundle(b))) {
    const src = galleryImage(service.imageUrl);
    if (src && !photos.has(src)) {
      photos.set(src, { src, alt: service.imageAlt || service.title || record.title || "" });
    }
  }
  return {
    id: String(record._id),
    href: treatmentPath(record),
    title: record.title?.trim() || "",
    description: record.description?.trim() || "",
    photos: [...photos.values()],
  };
}

export async function getGallery() {
  const treatments = await getCollection("treatments");
  const [records, order] = await Promise.all([
    treatments.find(PUBLIC_FILTER, {
      projection: {
        title: 1, description: 1, "services.title": 1, "services.status": 1,
        "services.imageUrl": 1, "services.imageAlt": 1,
      },
    }).sort({ createdAt: 1, _id: 1 }).toArray(),
    getTreatmentOrder(),
  ]);
  return applyTreatmentOrder(records, order).map(toSlide);
}
