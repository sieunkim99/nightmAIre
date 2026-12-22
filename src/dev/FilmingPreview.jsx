// 개발용 미리보기: 기다리는 화면 "촬영 중" 시안만 띄운다 (?filming). 컷 간격은 ?ms=3000, 역할은 ?role=parent, 조수는 ?buddy=cat.
import React from "react";
import Filming from "../webapp/Filming.jsx";
import { Buddy } from "../webapp/WebApp.jsx";
import "../webapp/webapp.css";

export default function FilmingPreview({ q }) {
  return (
    <div className="wa"><main className="wa-phone">
      <Filming role={q.get("role") || "child"} cutMs={Number(q.get("ms")) || 3000} buddy={<Buddy id={q.get("buddy") || "owl"} size={72} />} />
    </main></div>
  );
}
