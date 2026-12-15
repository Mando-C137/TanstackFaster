import { createServerFn } from "@tanstack/react-start";
import { setResponseHeaders } from "@tanstack/react-start/server";
import { z } from "zod";
import { cacheLife } from "./cache.server";
import {
  queryCategory,
  queryCategoryProductCount,
  queryCollectionDetails,
  queryCollections,
  queryCurrentUser,
  queryProductCount,
  queryProductDetails,
  queryProductsForSubcategory,
  querySearchResults,
  querySubcategory,
  querySubcategoryProductCount,
} from "./queries.server";

export const getUser = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeaders(
    new Headers({
      "Cache-Control": "private, no-store",
      Vary: "Cookie",
    }),
  );
  return queryCurrentUser();
});

export const getProductsForSubcategory = createServerFn({ method: "GET" })
  .validator(z.string().min(1))
  .handler(async ({ data: subcategorySlug }) => {
    cacheLife("forever");
    return queryProductsForSubcategory(subcategorySlug);
  });

export const getCollections = createServerFn({ method: "GET" }).handler(
  async () => {
    cacheLife("forever");
    return queryCollections();
  },
);

export const getProductDetails = createServerFn({ method: "GET" })
  .validator(z.string().min(1))
  .handler(async ({ data: productSlug }) => {
    cacheLife("forever");
    return queryProductDetails(productSlug);
  });

export const getSubcategory = createServerFn({ method: "GET" })
  .validator(z.object({ subcategorySlug: z.string().min(1) }))
  .handler(async ({ data: { subcategorySlug } }) => {
    cacheLife("forever");
    return querySubcategory(subcategorySlug);
  });

export const getCategory = createServerFn({ method: "GET" })
  .validator(z.string().min(1))
  .handler(async ({ data: categorySlug }) => {
    cacheLife("forever");
    return queryCategory(categorySlug);
  });

export const getCollectionDetails = createServerFn({ method: "GET" })
  .validator(z.string().min(1))
  .handler(async ({ data: collectionSlug }) => {
    cacheLife("forever");
    return queryCollectionDetails(collectionSlug);
  });

export const getProductCount = createServerFn({ method: "GET" }).handler(
  async () => {
    cacheLife("forever");
    return queryProductCount();
  },
);

export const getCategoryProductCount = createServerFn({ method: "GET" })
  .validator(z.string().min(1))
  .handler(async ({ data: categorySlug }) => {
    cacheLife("forever");
    return queryCategoryProductCount(categorySlug);
  });

export const getSubcategoryProductCount = createServerFn({ method: "GET" })
  .validator(z.string().min(1))
  .handler(async ({ data: subcategorySlug }) => {
    cacheLife("forever");
    return querySubcategoryProductCount(subcategorySlug);
  });

export const getSearchResults = createServerFn({ method: "GET" })
  .validator(z.string().min(1))
  .handler(async ({ data: searchTerm }) => {
    cacheLife("short");
    return querySearchResults(searchTerm);
  });
