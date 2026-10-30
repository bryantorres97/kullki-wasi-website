import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

/**
 * Dos proyectos:
 *   - `unit`: entorno `node`, para funciones puras (`lib/finance`, `lib/strapi`, `lib/seo`…).
 *     Es donde viven los bugs de mayor valor: los aritméticos.
 *   - `dom`: `jsdom`, solo para tests de componentes (`*.test.tsx`).
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["src/**/*.test.ts"],
          alias: {
            "next/cache": fileURLToPath(new URL("./src/test/next-cache.stub.ts", import.meta.url)),
            "server-only": fileURLToPath(new URL("./src/test/server-only.stub.ts", import.meta.url)),
          },
        },
      },
      {
        extends: true,
        test: {
          name: "dom",
          environment: "jsdom",
          include: ["src/**/*.test.tsx"],
          setupFiles: ["./vitest.setup.ts"],
        },
      },
    ],
  },
});
