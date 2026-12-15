import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { querySearchResults } from "@/lib/queries.server";

export const search = createServerFn({ method: "GET" })
  .validator(z.string())
  .handler(async ({ data: searchTerm }) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      return [];
    }

    const results = await querySearchResults(trimmed);

    const searchResults: ProductSearchResult = results.map((item) => {
      const href = `/products/${item.categories.slug}/${item.subcategories.slug}/${item.products.slug}`;
      return {
        ...item.products,
        href,
      };
    });
    // cache for 10 minutes
    setResponseHeader("Cache-Control", "public, max-age=600");
    return searchResults;
  });

export type ProductSearchResult = Array<{
  href: string;
  name: string;
  slug: string;
  image_url: string | null;
  description: string;
  price: string;
  subcategory_slug: string;
}>;

export const getSearchQueryOptions = (searchTerm: string) =>
  queryOptions({
    queryKey: ["search", searchTerm],
    queryFn: () => search({ data: searchTerm }),
    enabled: searchTerm.trim().length > 0,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
