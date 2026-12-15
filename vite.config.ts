import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import rsc from "@vitejs/plugin-rsc";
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
      srcDirectory: "src",
      rsc: {
        enabled: true,
      },
      router: {
        routesDirectory: "app",
      },
      serverFns: {
        generateFunctionId: ({ filename, functionName }) => {
          return filename.replace(/\/|\\/g, "_") + "_" + functionName;
        },
      },
    }),
    rsc(),
    viteReact({
      compiler: true,
    }),
    nitro(),
    tailwindcss(),
  ],
  ssr: {
    external: ["linkedom", "cssom", "satori", "sharp", "pg", "bcryptjs"],
  },
  environments: {
    ssr: {
      resolve: {
        external: ["linkedom", "cssom", "satori", "sharp", "pg", "bcryptjs"],
      },
    },
    rsc: {
      resolve: {
        external: ["linkedom", "cssom", "satori", "sharp", "pg", "bcryptjs"],
      },
    },
  },
  resolve: {
    tsconfigPaths: true,
    dedupe: ["seroval", "seroval-plugins"],
  },
}));
