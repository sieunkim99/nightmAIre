import React from "react";
import { createRoot } from "react-dom/client";

// 연구자 대시보드(?admin)와 나머지 화면은 스타일이 서로 섞이지 않게 따로 불러온다.
// 대시보드는 Tailwind + shadcn/ui, 나머지는 styles.css를 쓴다.
const q = new URLSearchParams(location.search);
const screen = q.has("admin") ? import("./admin/Admin.jsx") : import("./Routes.jsx");

screen.then(({ default: Screen }) => {
  createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <Screen q={q} />
    </React.StrictMode>,
  );
});
