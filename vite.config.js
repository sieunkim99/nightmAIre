import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./", // 정적 호스팅(아티팩트/GitHub Pages)에서도 에셋 경로가 깨지지 않게
  plugins: [react()],
  server: {
    host: true, // 같은 와이파이의 휴대폰에서 http://<이 컴퓨터 IP>:5173 으로 열 수 있게
    proxy: {
      "/api": "http://localhost:5799",
    },
  },
});
