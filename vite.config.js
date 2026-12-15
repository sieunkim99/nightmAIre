import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  base: "./", // 정적 호스팅(아티팩트/GitHub Pages)에서도 에셋 경로가 깨지지 않게
  // Tailwind는 연구자 대시보드(src/admin)에서만 쓴다. admin.css만 Tailwind를 불러오고, 그 파일은 ?admin 화면을 열 때만 실린다.
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: {
    host: true, // 같은 와이파이의 휴대폰에서 http://<이 컴퓨터 IP>:5173 으로 열 수 있게
    proxy: {
      "/api": `http://localhost:${process.env.NIGHTMAIRE_API_PORT || 5799}`,
    },
  },
});
