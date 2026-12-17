import { getCollection } from "@/lib/db";
import { publicTreatment, PUBLIC_FILTER, treatmentPath } from "@/lib/catalogue/model";
import { applyTreatmentOrder, getTreatmentOrder } from "@/lib/treatmentOrdering";

function toSlide(record) {
  const photos = new Map();
  // Prefer a single treatment photo to a bundled offer as the cover. Keep
  // the upload order within each group and include the offers in playback.
  const isBundle = (service) => Number(service.title.includes("+"));
  for (const service of record.services.sort((a, b) => isBundle(a) - isBundle(b))) {
    const src = service.imageUrl;
    if (src && !photos.has(src)) {
      photos.set(src, { src, alt: service.imageAlt || record.title });
    }
  }
  return {
    id: record._id,
    href: treatmentPath(record),
    title: record.title.trim(),
    description: record.description.trim(),
    photos: [...photos.values()],
  };
}

export async function getGallery() {
  const treatments = await getCollection("treatments");
  const [records, order] = await Promise.all([
    treatments.find(PUBLIC_FILTER, {
      projection: {
        title: 1, description: 1, status: 1, "services.title": 1, "services.status": 1,
        "services.imageUrl": 1, "services.imageAlt": 1,
      },
    }).sort({ createdAt: 1, _id: 1 }).toArray(),
    getTreatmentOrder(),
  ]);
  const treatmentsForDisplay = records.map(publicTreatment).filter(Boolean);
  return applyTreatmentOrder(treatmentsForDisplay, order).map(toSlide);
}
