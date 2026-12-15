import "@tanstack/react-start/server-only";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import { db } from "@/db";

export const cartSchema = z.array(
  z.object({
    productSlug: z.string(),
    quantity: z.number(),
  }),
);

export type CartItem = z.infer<typeof cartSchema>[number];

export function writeCartCookie(data: Array<CartItem>) {
  setCookie("cart", JSON.stringify(data), {
    httpOnly: true,
    secure: import.meta.env.PROD,
    sameSite: "strict",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });
}

export function readCartCookie(): Array<CartItem> {
  const cart = getCookie("cart");
  if (!cart) {
    return [];
  }
  try {
    return cartSchema.parse(JSON.parse(cart));
  } catch {
    console.error("Failed to parse cart cookie");
    return [];
  }
}

export async function queryDetailedCart() {
  const cart = readCartCookie();
  if (cart.length === 0) {
    return [];
  }

  const products = await db.query.products.findMany({
    where: (productsB, { inArray }) =>
      inArray(
        productsB.slug,
        cart.map((item) => item.productSlug),
      ),
    with: {
      subcategory: {
        with: {
          subcollection: true,
        },
      },
    },
  });

  return products.map((product) => ({
    ...product,
    quantity:
      cart.find((item) => item.productSlug === product.slug)?.quantity ?? 0,
  }));
}
