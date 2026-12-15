import React from "react";
import "../webapp/webapp.css";

export default function DemoHome(){
  return <div className="wa"><main className="wa-phone"><section className="wa-screen wa-night preview-home">
    <span className="director-kicker">데모 · 흐름 미리보기</span>
    <h1 className="wa-logo">nightm<b>AI</b>re</h1>
    <h2 className="wa-h">어떤 화면을 볼까요?</h2>
    <p className="director-copy">일상을 꿈 재료로 담고, 미래를 고르고, 예시 악몽을 읽어 보세요. 아이 화면에서는 악몽 감독 연습부터 시작해요.</p>
    <a className="wa-btn glow full" href="/?demo=child">아이 데모 열기</a>
    <a className="wa-btn full" href="/?demo=parent">보호자 데모 열기</a>
    <p className="director-small">입력은 이 화면에서만 잠시 사용하며 연구 기록으로 전송하지 않아요. 새로고침하거나 나가면 사라져요. 꿈은 입력·레버에 맞춰 생성하지 않은 고정 예시예요.</p>
    <div className="director-note"><b>연구에 참여하고 있나요?</b><span>연구팀이 발급한 개인 링크로 들어와 주세요.</span></div>
    <a className="director-link" href="/?admin">연구자 관리 · 참여자 링크 발급</a>
  </section></main></div>;
}
