import React from "react";
import "../webapp/webapp.css";

// 코드 없이 기본 주소로 들어오면 보이는 화면. 할 일은 하나: 아이 화면과 보호자 화면 중 무엇을 미리 볼지 고르기.
export default function DemoHome(){
  return <div className="wa"><main className="wa-phone"><section className="wa-screen wa-night preview-home">
    <div className="stars" />
    <div className="preview-head">
      {/* 참여자 화면의 스플래시와 같은 달과 로고가 같은 방식으로 떠오른다. 따로 기다리는 화면은 없다. */}
      <div className="wa-moon wl-moon" aria-hidden="true" />
      <span className="director-kicker">데모</span>
      <h1 className="wa-logo wl-logo" aria-label="nightmAIre">
        {"nightmAIre".split("").map((ch, k) => <span key={k} className={k === 6 || k === 7 ? "ai" : ""} style={{ animationDelay: `${0.5 + k * 0.06}s` }} aria-hidden="true">{ch}</span>)}
      </h1>
      <p className="preview-lede">예시 꿈으로 흐름을 미리 볼 수 있어요.</p>
    </div>
    <div className="preview-actions">
      <a className="wa-btn glow full" href="/?demo=child">아이 화면 보기</a>
      <a className="wa-btn ghost full" href="/?demo=parent">보호자 화면 보기</a>
      <p className="director-small">입력한 내용은 저장하지 않아요. 꿈은 미리 만들어 둔 예시예요.</p>
    </div>
    <p className="preview-foot">연구에 참여 중이라면 받은 개인 링크로 들어와 주세요.</p>
  </section></main></div>;
}
