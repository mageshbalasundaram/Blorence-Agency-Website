import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  // Keep existing CSS order for the static HTML and split its JS by route.
  build:{cssCodeSplit:false,manifest:true},
  plugins: [
    react(),
    visualizer({
      open: false,
      filename: "bundle-report.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});