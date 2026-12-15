import { createServerFn } from "@tanstack/react-start";
import { setResponseHeaders } from "@tanstack/react-start/server";
import { queryDetailedCart, readCartCookie } from "./cart.server";
import type { CartItem } from "./cart.server";

export type { CartItem };

export const getCart = createServerFn({ method: "GET" }).handler(() => {
  setResponseHeaders(
    new Headers({
      "Cache-Control": "private, no-store",
      Vary: "Cookie",
    }),
  );
  return readCartCookie();
});

export const detailedCart = createServerFn({ method: "GET" }).handler(
  async () => {
    setResponseHeaders(
      new Headers({
        "Cache-Control": "private, no-store",
        Vary: "Cookie",
      }),
    );
    return queryDetailedCart();
  },
);
