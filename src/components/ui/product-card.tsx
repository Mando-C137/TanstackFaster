import type { Product } from "@/db/schema";
import { Link } from "@/components/ui/link";
import { ProductImagePrefetch } from "@/components/ui/product-image-prefetch";

export function ProductLink(props: {
  imageUrl?: string | null;
  category_slug: string;
  subcategory_slug: string;
  loading: "eager" | "lazy";
  product: Product;
}) {
  const { category_slug, subcategory_slug, product, imageUrl } = props;

  const prefetchSrc = imageUrl ?? "/placeholder.svg?height=64&width=64";
  const displayImageSrc = imageUrl ?? "/placeholder.svg?height=48&width=48";

  return (
    <Link
      preload="intent"
      className="group flex h-[130px] w-full flex-row border px-4 py-2 hover:bg-gray-100 sm:w-[250px]"
      to="/products/$category/$subcategory/$product"
      params={{
        category: category_slug,
        product: product.slug,
        subcategory: subcategory_slug,
      }}
    >
      <ProductImagePrefetch src={prefetchSrc} />
      <div className="py-2">
        <img
          loading={props.loading}
          decoding="sync"
          src={displayImageSrc}
          alt={product.name}
          width={48}
          height={48}
          className="h-auto w-12 flex-shrink-0 object-cover"
        />
      </div>
      <div className="px-2" />
      <div className="flex h-26 flex-grow flex-col items-start py-2">
        <div className="text-sm font-medium text-gray-700 group-hover:underline">
          {product.name}
        </div>
        <p className="overflow-hidden text-xs">{product.description}</p>
      </div>
    </Link>
  );
}
