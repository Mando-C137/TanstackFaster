import "@tanstack/react-start/server-only";
import { Link } from "@/components/ui/link";
import { queryCollections } from "@/lib/queries.server";

export async function CategorySidebar() {
  const allCollections = await queryCollections();

  return (
    <aside className="fixed left-0 hidden w-64 max-w-64 min-w-64 overflow-y-auto border-r p-4 md:block md:h-full">
      <h2 className="border-accent1 text-accent1 border-b text-sm font-semibold">
        Choose a Category
      </h2>
      <ul className="flex flex-col items-start justify-center">
        {allCollections.map((collection) => (
          <li key={collection.slug} className="w-full">
            <Link
              preload="intent"
              to="/$collection"
              params={{ collection: collection.slug }}
              className="hover:bg-accent2 block w-full py-1 text-xs text-gray-800 hover:underline"
            >
              {collection.name}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
