import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { setResponseHeaders } from "@tanstack/react-start/server";
import {
  CompositeComponent,
  createCompositeComponent,
} from "@tanstack/react-start/rsc";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { PlaceOrderAuth } from "../-auth";
import type { ReactNode } from "react";
import { OrderCartView } from "@/components/rsc/order-cart.server";

const getOrderCartRsc = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeaders(
    new Headers({
      "Cache-Control": "private, no-store",
      Vary: "Cookie",
    }),
  );
  const src = await createCompositeComponent(
    (props: { children?: ReactNode }) => (
      <OrderCartView placeOrderSlot={props.children} />
    ),
  );
  return { src };
});

const orderCartRscQueryOptions = queryOptions({
  queryKey: ["cart", "order-rsc"],
  structuralSharing: false,
  queryFn: () => getOrderCartRsc(),
});

export const Route = createFileRoute("/order/")({
  staleTime: 0,
  loader: ({ context }) =>
    context.queryClient.query({
      ...orderCartRscQueryOptions,
      staleTime: "static",
    }),
  head: () => ({
    meta: [
      {
        title: "Order | TanstackFaster",
      },
    ],
  }),
  component: RouteComponent,
});

function RouteComponent() {
  const { data } = useSuspenseQuery(orderCartRscQueryOptions);

  return (
    <main className="min-h-screen sm:p-4">
      <div className="container mx-auto p-1 sm:p-3">
        <div className="flex items-center justify-between border-b border-gray-200">
          <h1 className="text-accent1 text-2xl">Order</h1>
        </div>

        <CompositeComponent src={data.src}>
          <PlaceOrderAuth />
        </CompositeComponent>
      </div>
    </main>
  );
}
