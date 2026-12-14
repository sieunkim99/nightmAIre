// 참여자 앱과 그 밖의 화면 (연구자 대시보드만 따로 불러온다: main.jsx).
// 앱 공통 스타일(styles.css)을 여기서 불러와, 대시보드에는 실리지 않게 한다.
import React from "react";
import App from "./App.jsx";
import BookPreview from "./dev/BookPreview.jsx";
import PipelineLab from "./lab/PipelineLab.jsx";
import WebApp from "./webapp/WebApp.jsx";
import "./styles.css";

// 기본 화면은 꿈 책장 웹앱(참여자는 /?c=코드 개인 링크로 들어온다). 파일럿(v2)은 ?pilot, 실험실은 ?lab, 그림책 미리보기는 ?book(개발 모드).
export default function Routes({ q }) {
  return import.meta.env.DEV && q.has("book") ? <BookPreview /> : q.has("lab") ? <PipelineLab /> : q.has("pilot") ? <App /> : <WebApp />;
}
