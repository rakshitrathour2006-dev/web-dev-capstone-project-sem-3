import { defineConfig } from "vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";

// Plain Vite single-page app: the Express server in /server is the backend.
export default defineConfig({
  plugins: [tsConfigPaths({ projects: ["./tsconfig.json"] }), tailwindcss(), viteReact()],
  server: { port: 5173 },
});
