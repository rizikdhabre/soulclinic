import { afterEach, describe, expect, it, vi } from "vitest";
import { getGallery } from "@/app/dashboard/catalogue";
import { getPublicTreatments } from "@/lib/catalogue/public";
import { publicImage, publicTreatment, PUBLIC_FILTER } from "@/lib/catalogue/model";
import { getCollection } from "@/lib/db";

vi.mock("@/lib/db", () => ({ getCollection: vi.fn() }));

const first = "000000000000000000000001";
const second = "000000000000000000000002";
const r2 = "https://pub-example.r2.dev/treatments/cover.jpg";
const google = "https://storage.googleapis.com/clinic/service.jpg";

function catalogue(records, order = []) {
  const find = vi.fn(() => ({ sort: () => ({ toArray: async () => records }) }));
  getCollection.mockImplementation(async (name) => {
    if (name === "treatments") return { find };
    if (name === "treatmentOrdering") return { findOne: async () => ({ order }) };
    throw new Error("Unexpected collection");
  });
  return find;
}

afterEach(() => vi.unstubAllEnvs());

describe("gallery and treatment page data", () => {
  it("skips records without an ID in both public lists without dropping valid links", async () => {
    catalogue([{ _id: first }, { _id: null }, { title: "Missing ID" }, { _id: second }], [second, first]);
    expect((await getPublicTreatments()).map(t => t?._id)).toEqual([second, first]);
    expect((await getGallery()).map(t => t.id)).toEqual([second, first]);
  });

  it("keeps public image URLs consistent, with single services first only in the gallery", async () => {
    vi.stubEnv("R2_PUBLIC_URL", "https://media.clinic.example/");
    const custom = "https://media.clinic.example/photo.webp";
    const record = { _id: first, title: "Treatment", services: [
      { title: "Bundle + care", imageUrl: google },
      { title: "Private", status: "draft", imageUrl: "/hidden.png" },
      { title: "Single", imageUrl: r2, imageAlt: "Cover", imagePath: "private/path" },
      { title: "Also single", status: "published", imageUrl: custom },
      { title: "Duplicate", imageUrl: r2 },
      { title: "Local", imageUrl: "/local.jpg" },
    ] };
    const find = catalogue([record]);
    const [slide] = await getGallery();
    expect(find).toHaveBeenCalledWith(PUBLIC_FILTER, expect.any(Object));
    expect(slide.photos.map(p => p.src)).toEqual([r2, custom, "/local.jpg", google]);
    expect(slide.photos[0].alt).toBe("Cover");
    expect(publicTreatment(record).services.map(s => s.imageUrl)).toEqual([google, r2, custom, r2, "/local.jpg"]);
    expect(JSON.stringify(slide)).not.toMatch(/private|hidden/);
  });

  it("preserves ordering and booking values despite malformed text and service entries", async () => {
    const record = { _id: second, title: 123, description: 0, updatedAt: "bad date", services: [
      null, false, "unusable", [], 12,
      { title: "Bundle + care", imageUrl: google },
      { title: 42, description: { note: "secret" }, imageAlt: [], imageUrl: r2, duration: 30, price: "150", cupsCount: 4 },
    ] };
    catalogue([{ _id: first, title: "Other" }, record], [second, first]);
    const slides = await getGallery();
    expect(slides.map(s => s.href)).toEqual(["/treatments/" + second, "/treatments/" + first]);
    expect(slides[0]).toMatchObject({ title: "123", description: "0" });
    expect(slides[0].photos[0]).toEqual({ src: r2, alt: "42" });
    const detail = publicTreatment(record);
    expect(detail.updatedAt).toBeNull();
    expect(detail.services).toHaveLength(2);
    expect(detail.services[1]).toMatchObject({ title: "42", description: "", duration: 30, price: "150", cupsCount: 4 });
  });

  it("handles absent and non-array services without breaking the other treatments", async () => {
    const record = { _id: first, title: {}, description: [], services: { imageUrl: r2 } };
    catalogue([record, { _id: second }]);
    expect((await getGallery()).map(s => s.photos)).toEqual([[], []]);
    expect(publicTreatment(record)).toMatchObject({ title: "", description: "", services: [] });
  });

  it("accepts only safe paths and trusted public origins", () => {
    vi.stubEnv("R2_PUBLIC_URL", "");
    vi.stubEnv("NEXT_PUBLIC_R2_PUBLIC_URL", "https://media.clinic.example");
    const custom = "https://media.clinic.example/photo.png";
    expect(publicImage(custom)).toBe(custom);
    for (const url of [
      "//elsewhere.example/x", "/\\elsewhere.example/x", "/\t/elsewhere.example/x",
      "http://pub-example.r2.dev/photo", "https://pub-example.r2.dev.other.example/photo",
      "https://user:password@storage.googleapis.com/bucket/x", "https://user@pub-example.r2.dev/x",
      "https://media.clinic.example.invalid/x", "https://files.example/x", {}, null,
    ]) expect(publicImage(url)).toBeUndefined();
    vi.stubEnv("R2_PUBLIC_URL", "invalid");
    expect(publicImage(custom)).toBeUndefined();
    expect(publicImage(r2)).toBe(r2);
  });
});
