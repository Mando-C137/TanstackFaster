import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_categorySidebar/products/")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
