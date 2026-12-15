import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import {
  CompositeComponent,
  createCompositeComponent,
} from "@tanstack/react-start/rsc";
import { z } from "zod";
import { alt, contentType, size } from "./og";
import type { ComponentType } from "react";
import { ProductDetail } from "@/components/rsc/product-detail.server";
import { AddToCartForm } from "@/components/add-to-cart-form";
import { cacheHeadersFn } from "@/lib/cache";
import { cacheLife } from "@/lib/cache.server";
import { queryProductDetails } from "@/lib/queries.server";
import { getURL, safeDecodeURIComponent } from "@/lib/utils";

const getProductPageRsc = createServerFn({ method: "GET" })
  .validator(
    z.object({
      category: z.string().min(1),
      subcategory: z.string().min(1),
      product: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    cacheLife("forever");
    const productSlug = safeDecodeURIComponent(data.product);
    const subcategorySlug = safeDecodeURIComponent(data.subcategory);
    const productData = await queryProductDetails(productSlug);

    if (!productData) {
      throw notFound();
    }

    const src = await createCompositeComponent(
      (props: { AddToCart?: ComponentType<{ productSlug: string }> }) => (
        <ProductDetail
          categoryParam={data.category}
          subcategoryParam={data.subcategory}
          subcategorySlug={subcategorySlug}
          productSlug={productSlug}
          addToCartSlot={
            props.AddToCart ? (
              <props.AddToCart productSlug={productData.slug} />
            ) : null
          }
        />
      ),
    );

    return {
      src,
      meta: {
        name: productData.name,
        description: productData.description,
      },
    };
  });

export const Route = createFileRoute(
  "/_categorySidebar/products/$category/$subcategory/$product/",
)({
  loader: ({ params }) =>
    getProductPageRsc({
      data: {
        category: params.category,
        subcategory: params.subcategory,
        product: params.product,
      },
    }),
  head: ({ loaderData, match: { pathname } }) => {
    if (!loaderData) {
      return {};
    }
    const { name, description } = loaderData.meta;
    const url = `${getURL()}${pathname}`;

    return {
      meta: [
        { title: `${name} | TanstackFaster` },
        { property: "og:title", content: name },
        { name: "description", content: description },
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
  component: Page,
});

function Page() {
  const { src } = Route.useLoaderData();
  return <CompositeComponent src={src} AddToCart={AddToCartForm} />;
}
