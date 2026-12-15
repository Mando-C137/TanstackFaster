import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";
import { z } from "zod";
import { alt, contentType, size } from "./og";
import { CategoryView } from "@/components/rsc/category-view.server";
import { cacheHeadersFn } from "@/lib/cache";
import { cacheLife } from "@/lib/cache.server";
import { queryCategory } from "@/lib/queries.server";
import { getURL, safeDecodeURIComponent } from "@/lib/utils";

const getCategoryPageRsc = createServerFn({ method: "GET" })
  .validator(z.object({ category: z.string().min(1) }))
  .handler(async ({ data }) => {
    cacheLife("forever");
    const categorySlug = safeDecodeURIComponent(data.category);
    const cat = await queryCategory(categorySlug);

    if (!cat) {
      throw notFound();
    }

    const examples = cat.subcollections
      .slice(0, 2)
      .map((s) => s.name)
      .join(", ");

    const Content = await renderServerComponent(
      <CategoryView
        categoryParam={data.category}
        categorySlug={categorySlug}
      />,
    );

    return {
      Content,
      meta: {
        name: cat.name,
        examples,
        hasMultipleSubcollections: cat.subcollections.length > 1,
      },
    };
  });

export const Route = createFileRoute("/_categorySidebar/products/$category/")({
  loader: ({ params }) =>
    getCategoryPageRsc({ data: { category: params.category } }),
  component: Page,
  head: ({ loaderData, match: { pathname } }) => {
    if (!loaderData) {
      return {};
    }
    const url = `${getURL()}${pathname}`;
    const { name, examples, hasMultipleSubcollections } = loaderData.meta;
    const description = `Choose from our selection of ${name}, including ${examples + (hasMultipleSubcollections ? `,` : ``)} and more. In stock and ready to ship.`;

    return {
      meta: [
        { title: `${name} | TanstackFaster` },
        { name: "description", content: description },
        { property: "og:title", content: name },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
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
