import Image from "next/image";
import { createElement, useState } from "react";

// The catalogue validates the origin. Only local files and Google Storage
// are configured for the Next.js image optimizer. Serve public R2 URLs directly.
export default function ServiceImage({ src, alt, onError, ...props }) {
  const [retrySrc, setRetrySrc] = useState(null);
  const google = src.startsWith("https://storage.googleapis.com/");
  const direct = retrySrc === src || (!google && !src.startsWith("/"));

  // Uploads can contain SVG data under a .jpg name. If optimization fails,
  // try the original once before the gallery removes the photo.
  return createElement(Image, {
    ...props, src, alt, fill: true, unoptimized: direct,
    key: direct ? "original" : "optimized",
    onError: google && !direct ? () => setRetrySrc(src) : onError,
  });
}
