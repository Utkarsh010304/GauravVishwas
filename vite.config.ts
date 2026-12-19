import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import seo from "./plugins/seo";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), seo()],
  build: {
    target: "es2020",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // keep Vite helpers out of the lazy 3D chunk so the entry never pulls it in
          if (id.includes("vite/preload-helper") || id.includes("vite/modulepreload-polyfill") || id.includes("commonjsHelpers")) return "react-vendor";
          if (!id.includes("node_modules")) return undefined;
          if (
            /[\\/]node_modules[\\/](three|three-stdlib|@react-three)[\\/]/.test(id)
          )
            return "three";
          if (/[\\/]node_modules[\\/](gsap|@gsap)[\\/]/.test(id))
            return "gsap";
          if (
            /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)
          )
            return "react-vendor";
          return undefined;
        },
      },
    },
  },
});
