import "@tanstack/react-start/server-only";
import { Suspense } from "react";
import type { ReactNode } from "react";
import { ProductLink } from "@/components/ui/product-card";
import {
  queryProductDetails,
  queryProductsForSubcategory,
} from "@/lib/queries.server";

async function RelatedProducts({
  categoryParam,
  subcategoryParam,
  subcategorySlug,
  currentProductSlug,
}: {
  categoryParam: string;
  subcategoryParam: string;
  subcategorySlug: string;
  currentProductSlug: string;
}) {
  const relatedUnshifted = await queryProductsForSubcategory(subcategorySlug);
  const currentProductIndex = relatedUnshifted.findIndex(
    (p) => p.slug === currentProductSlug,
  );
  const related =
    currentProductIndex >= 0
      ? [
          ...relatedUnshifted.slice(currentProductIndex + 1),
          ...relatedUnshifted.slice(0, currentProductIndex),
        ]
      : relatedUnshifted;

  if (related.length === 0) {
    return null;
  }

  return (
    <>
      <h2 className="text-accent1 text-lg font-bold">Explore more products</h2>
      <div className="flex flex-row flex-wrap gap-2">
        {related.map((product) => (
          <ProductLink
            key={product.slug}
            loading="lazy"
            category_slug={categoryParam}
            subcategory_slug={subcategoryParam}
            product={product}
            imageUrl={product.image_url}
          />
        ))}
      </div>
    </>
  );
}

export async function ProductDetail({
  categoryParam,
  subcategoryParam,
  subcategorySlug,
  productSlug,
  addToCartSlot,
}: {
  categoryParam: string;
  subcategoryParam: string;
  subcategorySlug: string;
  productSlug: string;
  addToCartSlot?: ReactNode;
}) {
  const productData = await queryProductDetails(productSlug);

  if (!productData) {
    return null;
  }

  return (
    <div className="container p-4">
      <h1 className="text-accent1 border-t-2 pt-1 text-xl font-bold">
        {productData.name}
      </h1>
      <div className="flex flex-col gap-2">
        <div className="flex flex-row gap-2">
          <img
            loading="eager"
            decoding="sync"
            src={productData.image_url ?? "/placeholder.svg?height=64&width=64"}
            alt={productData.name}
            height={256}
            width={256}
            className="h-56 w-56 shrink-0 border-2 md:h-64 md:w-64"
          />
          <p className="grow text-base">{productData.description}</p>
        </div>
        <p className="text-xl font-bold">
          ${parseFloat(productData.price).toFixed(2)}
        </p>
        {addToCartSlot}
      </div>
      <div className="pt-8">
        <Suspense fallback={null}>
          <RelatedProducts
            categoryParam={categoryParam}
            subcategoryParam={subcategoryParam}
            subcategorySlug={subcategorySlug}
            currentProductSlug={productData.slug}
          />
        </Suspense>
      </div>
    </div>
  );
}
