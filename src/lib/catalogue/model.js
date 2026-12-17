export const PUBLIC_FILTER = { $or: [{ status: "published" }, { status: { $exists: false } }] };
export const isPublic = (record) => record !== null && typeof record === "object" && !Array.isArray(record)
  && (record.status === undefined || record.status === "published");
export const isIndexable = (record) => isPublic(record) && record.indexable !== false;
export const validId = (value) => typeof value === "string" && /^[a-f0-9]{24}$/i.test(value);
export const treatmentPath = (record) => "/treatments/" + encodeURIComponent(String(record._id));

// Only public image origins are shared with the gallery, detail pages and metadata.
export function publicImage(value) {
  if (typeof value !== "string" || /[\\\t\r\n]/.test(value)) return undefined;
  if (value.startsWith("/")) return value.startsWith("//") ? undefined : value;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return undefined;
    if (url.hostname === "storage.googleapis.com" || /^[a-z0-9-]+\.r2\.dev$/.test(url.hostname)) {
      return url.href;
    }
    const domain = process.env.R2_PUBLIC_URL || process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
    if (domain && url.origin === new URL(domain).origin) return url.href;
  } catch {
    // A malformed upload or custom domain must not break the other photos.
    return undefined;
  }
}

// Older entries may store numeric labels. Keep booking values in their original type.
const scalar = (value) => typeof value === "string" || Number.isFinite(value) ? value : undefined;
const text = (value) => String(scalar(value) ?? "");

function publicService(service) {
  const title = text(service.title);
  return {
    title, description: text(service.description),
    duration: scalar(service.duration), price: scalar(service.price),
    currency: scalar(service.currency), cupsCount: scalar(service.cupsCount),
    imageUrl: publicImage(service.imageUrl), imageAlt: text(service.imageAlt) || title,
  };
}

export function publicTreatment(record) {
  if (!isPublic(record) || record._id == null) return null;
  const updated = record.updatedAt instanceof Date ? record.updatedAt : new Date(scalar(record.updatedAt));
  return {
    _id: String(record._id), title: text(record.title), description: text(record.description),
    indexable: record.indexable !== false,
    seoTitle: text(record.seoTitle), seoDescription: text(record.seoDescription),
    details: text(record.details), updatedAt: Number.isFinite(updated.getTime()) ? updated.toISOString() : null,
    services: Array.isArray(record.services) ? record.services.filter(isPublic).map(publicService) : [],
  };
}
