import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";
import { z } from "zod";
import { alt, contentType, size } from "./og";
import { SubcategoryView } from "@/components/rsc/subcategory-view.server";
import { cacheHeadersFn } from "@/lib/cache";
import { cacheLife } from "@/lib/cache.server";
import {
  querySubcategory,
  querySubcategoryProductCount,
} from "@/lib/queries.server";
import { getURL, safeDecodeURIComponent } from "@/lib/utils";

const getSubcategoryPageRsc = createServerFn({ method: "GET" })
  .validator(
    z.object({
      category: z.string().min(1),
      subcategory: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    cacheLife("forever");
    const subcategorySlug = safeDecodeURIComponent(data.subcategory);
    const [subcategory, countRes] = await Promise.all([
      querySubcategory(subcategorySlug),
      querySubcategoryProductCount(subcategorySlug),
    ]);

    if (!subcategory) {
      throw notFound();
    }

    const Content = await renderServerComponent(
      <SubcategoryView
        categoryParam={data.category}
        subcategoryParam={data.subcategory}
        subcategorySlug={subcategorySlug}
      />,
    );

    return {
      Content,
      meta: {
        name: subcategory.name,
        count: countRes[0]?.count ?? 0,
      },
    };
  });

export const Route = createFileRoute(
  "/_categorySidebar/products/$category/$subcategory/",
)({
  loader: ({ params }) =>
    getSubcategoryPageRsc({
      data: {
        category: params.category,
        subcategory: params.subcategory,
      },
    }),
  component: Page,
  head: ({ loaderData, match: { pathname } }) => {
    if (!loaderData) {
      return {};
    }
    const { name, count } = loaderData.meta;
    const description = count
      ? `Choose from over ${count - 1} products in ${name}. In stock and ready to ship.`
      : undefined;
    const url = `${getURL()}${pathname}`;

    return {
      meta: [
        { title: `${name} | TanstackFaster` },
        ...(description ? [{ name: "description", content: description }] : []),
        { property: "og:title", content: name },
        { property: "og:url", content: url },
        ...(description
          ? [{ property: "og:description", content: description }]
          : []),
        { property: "og:image:url", content: `${url}og` },
        { property: "og:image:type", content: contentType },
        { property: "og:image:width", content: `${size.width}` },
        { property: "og:image:height", content: `${size.height}` },
        { property: "og:image:alt", content: alt },
      ],
    };
  },
  headers: cacheHeadersFn("forever"),
});

function Page() {
  const { Content } = Route.useLoaderData();
  return <>{Content}</>;
}
