import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { readCartCookie, writeCartCookie } from "./cart.server";

export const addToCart = createServerFn({ method: "POST" })
  .validator(z.string().min(1))
  .handler(({ data: productSlug }) => {
    const prevCart = readCartCookie();
    const itemAlreadyExists = prevCart.find(
      (item) => item.productSlug === productSlug,
    );
    if (itemAlreadyExists) {
      const newQuantity = itemAlreadyExists.quantity + 1;
      const newCart = prevCart.map((item) =>
        item.productSlug === productSlug
          ? { ...item, quantity: newQuantity }
          : item,
      );
      writeCartCookie(newCart);
    } else {
      const newCart = [...prevCart, { productSlug, quantity: 1 }];
      writeCartCookie(newCart);
    }

    return "Item added to cart";
  });

export const removeFromCart = createServerFn({ method: "POST" })
  .validator(z.object({ productSlug: z.string().min(1) }))
  .handler(({ data: { productSlug } }) => {
    const prevCart = readCartCookie();
    const itemAlreadyExists = prevCart.find(
      (item) => item.productSlug === productSlug,
    );
    if (!itemAlreadyExists) {
      return { removed: false };
    }
    const newCart = prevCart.filter((item) => item.productSlug !== productSlug);
    writeCartCookie(newCart);
    return { removed: true };
  });
