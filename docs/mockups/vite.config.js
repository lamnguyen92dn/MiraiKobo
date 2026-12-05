import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

// Mockup đọc styles.css của frontend (giữ nguyên, không chép), nên cho phép đọc thư mục gốc repo.
const repo = fileURLToPath(new URL("../..", import.meta.url));
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  server: { fs: { allow: [repo] } },
});
