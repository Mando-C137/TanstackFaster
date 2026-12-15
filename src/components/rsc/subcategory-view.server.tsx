import "@tanstack/react-start/server-only";
import { ProductLink } from "@/components/ui/product-card";
import {
  queryProductsForSubcategory,
  querySubcategoryProductCount,
} from "@/lib/queries.server";

export async function SubcategoryView({
  categoryParam,
  subcategoryParam,
  subcategorySlug,
}: {
  categoryParam: string;
  subcategoryParam: string;
  subcategorySlug: string;
}) {
  const [products, countRes] = await Promise.all([
    queryProductsForSubcategory(subcategorySlug),
    querySubcategoryProductCount(subcategorySlug),
  ]);

  const finalCount = countRes[0]?.count ?? 0;

  return (
    <div className="container mx-auto p-4">
      {finalCount > 0 ? (
        <h1 className="mb-2 border-b-2 text-sm font-bold">
          {finalCount} {finalCount === 1 ? "Product" : "Products"}
        </h1>
      ) : (
        <p>No products for this subcategory</p>
      )}
      <div className="flex flex-row flex-wrap gap-2">
        {products.map((product) => (
          <ProductLink
            key={product.slug}
            loading="eager"
            category_slug={categoryParam}
            subcategory_slug={subcategoryParam}
            product={product}
            imageUrl={product.image_url}
          />
        ))}
      </div>
    </div>
  );
}
