import { queryOptions } from "@tanstack/react-query";
import { detailedCart, getCart } from "@/lib/cart";
import { getUser } from "@/lib/queries";

export const getUserQueryOptions = queryOptions({
  queryKey: ["user"],
  queryFn: () => getUser(),
});

export const getCartQueryOptions = queryOptions({
  queryKey: ["cart"],
  queryFn: () => getCart(),
});

export const detailedCartQueryOptions = queryOptions({
  queryKey: ["cart", "detailed"],
  queryFn: () => detailedCart(),
});
