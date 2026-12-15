import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";
import { HomeCatalog } from "@/components/rsc/home-catalog.server";
import { cacheHeadersFn } from "@/lib/cache";
import { cacheLife } from "@/lib/cache.server";

const getHomeCatalogRsc = createServerFn({ method: "GET" }).handler(
  async () => {
    cacheLife("forever");
    const Catalog = await renderServerComponent(<HomeCatalog />);
    return { Catalog };
  },
);

export const Route = createFileRoute("/_categorySidebar/")({
  component: Home,
  pendingComponent: () => <div>Loading...</div>,
  loader: () => getHomeCatalogRsc(),
  headers: cacheHeadersFn("forever"),
});

function Home() {
  const { Catalog } = Route.useLoaderData();
  return <>{Catalog}</>;
}
