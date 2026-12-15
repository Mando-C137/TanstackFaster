import "@tanstack/react-start/server-only";
import { Link } from "@/components/ui/link";
import { queryCollectionDetails } from "@/lib/queries.server";

export async function CollectionView({
  collectionSlug,
}: {
  collectionSlug: string;
}) {
  const collections = await queryCollectionDetails(collectionSlug);

  return (
    <div className="w-full p-4">
      {collections.map((collection, collectionIndex) => {
        let categoryOffset = 0;
        for (let i = 0; i < collectionIndex; i++) {
          categoryOffset += collections[i].categories.length;
        }

        return (
          <div key={collection.name}>
            <h2 className="text-xl font-semibold">{collection.name}</h2>
            <div className="flex flex-row flex-wrap justify-center gap-2 border-b-2 py-4 sm:justify-start">
              {collection.categories.map((category, categoryIndex) => {
                const imageIndex = categoryOffset + categoryIndex;
                return (
                  <Link
                    preload="intent"
                    key={category.name}
                    className="flex w-[125px] flex-col items-center text-center"
                    to="/products/$category"
                    params={{ category: category.slug }}
                  >
                    <img
                      loading={imageIndex < 15 ? "eager" : "lazy"}
                      decoding="sync"
                      src={category.image_url ?? "/placeholder.svg"}
                      alt={category.name}
                      className="hover:bg-accent2 mb-2 h-14 w-14 border"
                      width={48}
                      height={48}
                    />
                    <span className="text-xs">{category.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
