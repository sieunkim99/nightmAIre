import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import BookPreview from "./dev/BookPreview.jsx";
import PipelineLab from "./lab/PipelineLab.jsx";
import WebApp from "./webapp/WebApp.jsx";
import "./styles.css";

// 기본 화면은 꿈 책장 웹앱(참여자는 /?c=코드 개인 링크로 들어온다). 파일럿(v2)은 ?pilot, 실험실은 ?lab, 그림책 미리보기는 ?book(개발 모드).
const q = new URLSearchParams(location.search);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {import.meta.env.DEV && q.has("book") ? <BookPreview /> : q.has("lab") ? <PipelineLab /> : q.has("pilot") ? <App /> : <WebApp />}
  </React.StrictMode>,
);
