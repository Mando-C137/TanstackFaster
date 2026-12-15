"use client";

import { useEffect } from "react";

export function ProductImagePrefetch({ src }: { src: string }) {
  useEffect(() => {
    try {
      const img = new Image();
      img.fetchPriority = "low";
      img.decoding = "async";
      img.src = src;
    } catch (e) {
      console.error("failed to preload", src, e);
    }
  }, [src]);

  return null;
}
