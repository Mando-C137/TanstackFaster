import { createFileRoute } from "@tanstack/react-router";
import { getCookies, getRequestHeaders } from "@tanstack/react-start/server";

export const Route = createFileRoute("/api/debug/")({
  server: {
    handlers: {
      GET: () => {
        if (!import.meta.env.DEV) {
          return new Response("Not Found", { status: 404 });
        }

        const headers = getRequestHeaders();
        const cookieStore = getCookies();
        const stringifyCookies = JSON.stringify(cookieStore, null, 2);
        const stringifyHeaders = JSON.stringify(
          Object.fromEntries(headers),
          null,
          2,
        );

        return Response.json({
          headers: stringifyHeaders,
          cookies: stringifyCookies,
        });
      },
    },
  },
});
