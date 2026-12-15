export const cacheHeaderValues = {
  hours: "public, s-maxage=3600, stale-while-revalidate=86400",
  days: "public, s-maxage=86400, stale-while-revalidate=604800",
  short: "public, max-age=600, stale-while-revalidate=3600",
  long: "public, s-maxage=86400, stale-while-revalidate=604800",
  forever: "public, max-age=31536000, immutable",
} as const;

export type CacheDuration = keyof typeof cacheHeaderValues;

export function cacheHeadersFn(
  duration: CacheDuration = "hours",
): () => Record<string, string> {
  return () => ({
    "Cache-Control": cacheHeaderValues[duration],
  });
}
