import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import ServiceImage from "@/components/clinic/ServiceImage";

let root, image;
vi.mock("next/image", () => ({
  default: props => { image = props; return null; },
}));

beforeEach(() => {
  const events = { addEventListener() {}, removeEventListener() {} };
  const document = { ...events, nodeType: 9, defaultView: globalThis };
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("document", document);
  vi.stubGlobal("HTMLIFrameElement", class {});
  root = createRoot({ ...events, nodeType: 1, tagName: "DIV", ownerDocument: document });
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

const upload = "https://storage.googleapis.com/clinic/services/123/456.jpg?v=456";
async function render(src, onError) {
  await act(async () => root.render(createElement(ServiceImage, { src, alt: "Service", onError })));
}

it("retries an optimizer rejection with the original upload before reporting a broken image", async () => {
  const onError = vi.fn();
  await render(upload, onError);
  expect(image.unoptimized).toBe(false);
  await act(async () => image.onError({ type: "error" }));
  expect(onError).not.toHaveBeenCalled();
  expect(image).toMatchObject({ src: upload, unoptimized: true });
  await act(async () => image.onError({ type: "error" }));
  expect(onError).toHaveBeenCalledTimes(1);
});

it("restores optimization for a new upload after retrying a detail image without an error handler", async () => {
  await render(upload);
  await act(async () => image.onError?.({ type: "error" }));
  expect(image.unoptimized).toBe(true);
  await render(upload + "7");
  expect(image.unoptimized).toBe(false);
});

it.each([
  ["/clinic.jpg", false],
  ["https://pub-clinic.r2.dev/photo.jpg", true],
  ["https://media.example/photo.jpg", true],
])("forwards failures immediately for %s", async (src, direct) => {
  const onError = vi.fn();
  await render(src, onError);
  expect(image.unoptimized).toBe(direct);
  await act(async () => image.onError({ type: "error" }));
  expect(onError).toHaveBeenCalledTimes(1);
});
