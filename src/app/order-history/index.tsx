import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { setResponseHeaders } from "@tanstack/react-start/server";
import { renderServerComponent } from "@tanstack/react-start/rsc";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { OrderHistoryContent } from "@/components/rsc/order-history.server";

const getOrderHistoryRsc = createServerFn({ method: "GET" }).handler(
  async () => {
    setResponseHeaders(
      new Headers({
        "Cache-Control": "private, no-store",
        Vary: "Cookie",
      }),
    );
    const Content = await renderServerComponent(<OrderHistoryContent />);
    return { Content };
  },
);

const orderHistoryRscQueryOptions = queryOptions({
  queryKey: ["order-history", "rsc"],
  structuralSharing: false,
  queryFn: () => getOrderHistoryRsc(),
});

export const Route = createFileRoute("/order-history/")({
  staleTime: 0,
  loader: ({ context }) =>
    context.queryClient.query({
      ...orderHistoryRscQueryOptions,
      staleTime: "static",
    }),
  head: () => ({
    meta: [
      {
        title: "Order History | TanstackFaster",
      },
    ],
  }),
  component: RouteComponent,
});

function RouteComponent() {
  const { data } = useSuspenseQuery(orderHistoryRscQueryOptions);

  return (
    <main className="min-h-screen p-4">
      <h1 className="border-accent1 text-accent1 w-full border-b-2 text-left text-2xl">
        Order History
      </h1>
      <div className="mx-auto flex max-w-md flex-col gap-4 text-black">
        {data.Content}
      </div>
    </main>
  );
}
