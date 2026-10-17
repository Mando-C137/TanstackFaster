import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(() => ({
  server: {
    port: 3000,
  },
  define: {
    "import.meta.env.VITE_VERCEL_URL": JSON.stringify(
      process.env.VERCEL_URL || "localhost:3000",
    ),
  },
  plugins: [
    tanstackStart({
      srcDirectory: "src", // This is the default

      router: {
        // Specifies the directory TanStack Router uses for your routes.

        routesDirectory: "app", // Defaults to "routes", relative to srcDirectory
      },
      serverFns: {
        generateFunctionId: ({ filename, functionName }) => {
          // Return a custom ID string. If you return undefined, the default is used.
          return filename.replace(/\/|\\/g, "_") + "_" + functionName;
        },
      },
    }),
    viteReact({
      compiler: true,
    }),
    nitro(),
    tailwindcss(),
  ],
  resolve: { tsconfigPaths: true },
}));
