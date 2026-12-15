import { Outlet, createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";
import { CategorySidebar } from "@/components/rsc/category-sidebar.server";
import { cacheHeadersFn } from "@/lib/cache";
import { cacheLife } from "@/lib/cache.server";

const getCategorySidebarRsc = createServerFn({ method: "GET" }).handler(
  async () => {
    cacheLife("forever");
    const Sidebar = await renderServerComponent(<CategorySidebar />);
    return { Sidebar };
  },
);

export const Route = createFileRoute("/_categorySidebar")({
  loader: () => getCategorySidebarRsc(),
  headers: cacheHeadersFn("forever"),
  component: Layout,
});

function Layout() {
  const { Sidebar } = Route.useLoaderData();
  return (
    <div className="flex flex-grow font-mono">
      {Sidebar}
      <main
        className="min-h-[calc(100vh-113px)] flex-1 overflow-y-auto p-4 pt-0 md:pl-64"
        id="main-content"
      >
        <Outlet />
      </main>
    </div>
  );
}
