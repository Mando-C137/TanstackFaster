import "@tanstack/react-start/server-only";
import { setResponseHeaders } from "@tanstack/react-start/server";
import { cacheHeaderValues } from "./cache";
import type { CacheDuration } from "./cache";

export function cacheLife(duration: CacheDuration = "hours"): void {
  setResponseHeaders(
    new Headers({
      "Cache-Control": cacheHeaderValues[duration],
    }),
  );
}
