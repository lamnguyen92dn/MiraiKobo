import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Frontend chỉ gọi backend ứng dụng qua /api (proxy cục bộ); không gọi LLM trực tiếp.
// VITE_API_TARGET cho phép trỏ tới backend kiểm thử (mặc định 127.0.0.1:8000).
const target = process.env.VITE_API_TARGET ?? "http://127.0.0.1:8000";
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": target } },
  preview: { proxy: { "/api": target } },
});
