import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@pedagokit/sdk": path.resolve(rootDir, "../../packages/pedagokit/src"),
      "@pedagokit/sdk/tokens.css": path.resolve(
        rootDir,
        "../../packages/pedagokit/src/tokens.css",
      ),
      "@pedagokit/sdk/tailwind.css": path.resolve(
        rootDir,
        "../../packages/pedagokit/src/tailwind.css",
      ),
      "@pedagokit/sdk/print.css": path.resolve(
        rootDir,
        "../../packages/pedagokit/src/print.css",
      ),
      "@pedagokit/sdk/ui.css": path.resolve(
        rootDir,
        "../../packages/pedagokit/src/ui.css",
      ),
      "@pedagokit/sdk/ui": path.resolve(
        rootDir,
        "../../packages/pedagokit/src/ui/index.ts",
      ),
    },
  },
  server: {
    port: 5177,
  },
});
