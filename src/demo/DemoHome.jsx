import React from "react";
import "../webapp/webapp.css";
import { COPY } from "../webapp/copy.js";

const D = COPY.demoHome; // 글은 copy.js의 demoHome

// 코드 없이 기본 주소로 들어오면 보이는 화면. 할 일은 하나: 아이 화면과 보호자 화면 중 무엇을 미리 볼지 고르기.
export default function DemoHome(){
  return <div className="wa"><main className="wa-phone"><section className="wa-screen wa-night preview-home">
    <div className="stars" />
    <div className="preview-head">
      {/* 참여자 화면의 스플래시와 같은 달과 로고가 같은 방식으로 떠오른다. 따로 기다리는 화면은 없다. */}
      <div className="wa-moon wl-moon" aria-hidden="true" />
      <span className="director-kicker">{D.kicker}</span>
      <h1 className="wa-logo wl-logo" aria-label="nightmAIre">
        {"nightmAIre".split("").map((ch, k) => <span key={k} className={k === 6 || k === 7 ? "ai" : ""} style={{ animationDelay: `${0.5 + k * 0.06}s` }} aria-hidden="true">{ch}</span>)}
      </h1>
      <p className="preview-lede">{D.lede}</p>
    </div>
    <div className="preview-actions">
      <a className="wa-btn glow full" href="/?demo=child">{D.child}</a>
      <a className="wa-btn ghost full" href="/?demo=parent">{D.parent}</a>
      <p className="director-small">{D.note}</p>
    </div>
    <p className="preview-foot">{D.foot}</p>
  </section></main></div>;
}
