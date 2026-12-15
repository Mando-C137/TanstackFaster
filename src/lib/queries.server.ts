import "@tanstack/react-start/server-only";
import { cache } from "react";
import { count, eq, sql } from "drizzle-orm";
import { getCookie } from "@tanstack/react-start/server";
import { verifyToken } from "./session";
import {
  categories,
  products as productsDrizzle,
  subcategories,
  subcollections,
  users,
} from "@/db/schema";
import { db } from "@/db";

export async function queryCurrentUser() {
  const sessionCookie = getCookie("session");
  if (!sessionCookie) {
    return null;
  }

  let sessionData;
  try {
    sessionData = await verifyToken(sessionCookie);
  } catch {
    return null;
  }

  if (typeof sessionData.user.id !== "number") {
    return null;
  }

  if (new Date(sessionData.expires) < new Date()) {
    return null;
  }

  const user = await db
    .select({
      id: users.id,
      username: users.username,
    })
    .from(users)
    .where(eq(users.id, sessionData.user.id))
    .limit(1);

  return user[0] ?? null;
}

export const queryProductsForSubcategory = cache((subcategorySlug: string) =>
  db.query.products.findMany({
    where: (products, { eq: equal }) =>
      equal(products.subcategory_slug, subcategorySlug),
    orderBy: (productsB, { asc }) => asc(productsB.slug),
  }),
);

export const queryCollections = cache(() =>
  db.query.collections.findMany({
    with: {
      categories: true,
    },
    orderBy: (collections, { asc }) => asc(collections.name),
  }),
);

export const queryProductDetails = cache((productSlug: string) =>
  db.query.products.findFirst({
    where: (products, { eq: equal }) => equal(products.slug, productSlug),
  }),
);

export const querySubcategory = cache((subcategorySlug: string) =>
  db.query.subcategories.findFirst({
    where: (subcategoriesB, { eq: equal }) =>
      equal(subcategoriesB.slug, subcategorySlug),
  }),
);

export const queryCategory = cache((categorySlug: string) =>
  db.query.categories.findFirst({
    where: (categoriesB, { eq: equal }) =>
      equal(categoriesB.slug, categorySlug),
    with: {
      subcollections: {
        with: {
          subcategories: true,
        },
      },
    },
  }),
);

export const queryCollectionDetails = cache((collectionSlug: string) =>
  db.query.collections.findMany({
    with: {
      categories: true,
    },
    where: (collections, { eq: equal }) =>
      equal(collections.slug, collectionSlug),
    orderBy: (collections, { asc }) => asc(collections.slug),
  }),
);

export const queryProductCount = cache(() =>
  db.select({ count: count() }).from(productsDrizzle),
);

export const queryCategoryProductCount = cache((categorySlug: string) =>
  db
    .select({ count: count() })
    .from(categories)
    .leftJoin(subcollections, eq(categories.slug, subcollections.category_slug))
    .leftJoin(
      subcategories,
      eq(subcollections.id, subcategories.subcollection_id),
    )
    .leftJoin(
      productsDrizzle,
      eq(subcategories.slug, productsDrizzle.subcategory_slug),
    )
    .where(eq(categories.slug, categorySlug)),
);

export const querySubcategoryProductCount = cache((subcategorySlug: string) =>
  db
    .select({ count: count() })
    .from(productsDrizzle)
    .where(eq(productsDrizzle.subcategory_slug, subcategorySlug)),
);

export async function querySearchResults(searchTerm: string) {
  if (searchTerm.length <= 2) {
    return db
      .select()
      .from(productsDrizzle)
      .where(sql`${productsDrizzle.name} ILIKE ${searchTerm + "%"}`)
      .limit(5)
      .innerJoin(
        subcategories,
        sql`${productsDrizzle.subcategory_slug} = ${subcategories.slug}`,
      )
      .innerJoin(
        subcollections,
        sql`${subcategories.subcollection_id} = ${subcollections.id}`,
      )
      .innerJoin(
        categories,
        sql`${subcollections.category_slug} = ${categories.slug}`,
      );
  }

  const formattedSearchTerm = searchTerm
    .split(" ")
    .filter((term) => term.trim() !== "")
    .map((term) => `${term}:*`)
    .join(" & ");

  if (!formattedSearchTerm) {
    return [];
  }

  return db
    .select()
    .from(productsDrizzle)
    .where(
      sql`to_tsvector('english', ${productsDrizzle.name}) @@ to_tsquery('english', ${formattedSearchTerm})`,
    )
    .limit(5)
    .innerJoin(
      subcategories,
      sql`${productsDrizzle.subcategory_slug} = ${subcategories.slug}`,
    )
    .innerJoin(
      subcollections,
      sql`${subcategories.subcollection_id} = ${subcollections.id}`,
    )
    .innerJoin(
      categories,
      sql`${subcollections.category_slug} = ${categories.slug}`,
    );
}
