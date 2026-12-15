import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";
import { z } from "zod";
import { CollectionView } from "@/components/rsc/collection-view.server";
import { cacheHeadersFn } from "@/lib/cache";
import { cacheLife } from "@/lib/cache.server";
import { queryCollectionDetails } from "@/lib/queries.server";
import { safeDecodeURIComponent } from "@/lib/utils";

const getCollectionPageRsc = createServerFn({ method: "GET" })
  .validator(z.object({ collection: z.string().min(1) }))
  .handler(async ({ data }) => {
    cacheLife("forever");
    const collectionSlug = safeDecodeURIComponent(data.collection);
    const collections = await queryCollectionDetails(collectionSlug);

    if (collections.length === 0) {
      throw notFound();
    }

    const Content = await renderServerComponent(
      <CollectionView collectionSlug={collectionSlug} />,
    );

    return {
      Content,
      meta: { name: collections[0].name },
    };
  });

export const Route = createFileRoute("/_categorySidebar/$collection/")({
  loader: ({ params }) =>
    getCollectionPageRsc({ data: { collection: params.collection } }),
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [{ title: `${loaderData.meta.name} | TanstackFaster` }]
      : [],
  }),
  headers: cacheHeadersFn("forever"),
  component: CollectionPage,
});

function CollectionPage() {
  const { Content } = Route.useLoaderData();
  return <>{Content}</>;
}
