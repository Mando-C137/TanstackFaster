import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_categorySidebar/products/$category")({
  component: Layout,
});

function Layout() {
  return <Outlet />;
}
