// 질문마다 무대 가운데에 뜨는 작은 그림 (조수의 생각 풍선 안). 질문의 뜻을 한눈에 보여 주는 용도이고 답을 이끌지 않게 중립적인 물건만 그린다.
// key는 script.js의 질문 key와 같다. 조수 그림(Buddy)과 같은 납작한 화풍, viewBox -50~50.
import React from "react";

const C = { glow: "#f4d47c", gold: "#e6a95c", paper: "#fffaf0", ink: "#2b2540", lilac: "#8a7bd1", pale: "#d9d2f3", peach: "#e39b6b", line: "#b9b0d8" };
const sparkle = (x, y, r, fill = C.glow) => (
  <path transform={`translate(${x} ${y}) scale(${r})`} d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10 Z" fill={fill} />
);

const ART = {
  // 상황: 화면 속 대화
  context: (
    <g>
      <rect x="-26" y="-38" width="52" height="76" rx="9" fill={C.paper} />
      <rect x="-26" y="-38" width="52" height="12" rx="6" fill={C.pale} />
      <rect x="-18" y="-18" width="26" height="12" rx="6" fill={C.lilac} />
      <rect x="-6" y="0" width="24" height="12" rx="6" fill={C.glow} />
      <rect x="-18" y="18" width="18" height="10" rx="5" fill={C.lilac} opacity=".5" />
      {sparkle(30, -34, 1)}
    </g>
  ),
  // 사진: 화면을 찍은 사진 한 장
  photo: (
    <g transform="rotate(-7)">
      <rect x="-30" y="-36" width="60" height="72" rx="4" fill={C.paper} />
      <rect x="-24" y="-30" width="48" height="44" fill={C.ink} />
      <rect x="-18" y="-22" width="22" height="8" rx="4" fill={C.lilac} />
      <rect x="-4" y="-8" width="22" height="8" rx="4" fill={C.glow} />
      <circle cx="0" cy="25" r="4" fill={C.line} />
    </g>
  ),
  // 출처: 직접 했는지, 보거나 들었는지 — 눈
  source: (
    <g>
      <path d="M-40 0 Q0 -36 40 0 Q0 36 -40 0 Z" fill={C.paper} />
      <circle r="15" fill={C.lilac} />
      <circle r="7" fill={C.ink} />
      <circle cx="-4" cy="-5" r="3" fill={C.paper} />
      <path d="M-26 -22 L-30 -31 M0 -27 L0 -38 M26 -22 L30 -31" stroke={C.paper} strokeWidth="3.5" strokeLinecap="round" />
    </g>
  ),
  // 목적: 과녁
  purpose: (
    <g>
      <circle r="34" fill={C.paper} />
      <circle r="23" fill={C.lilac} />
      <circle r="12" fill={C.paper} />
      <circle r="5" fill={C.peach} />
      <path d="M0 0 L30 -30" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      <path d="M30 -30 L40 -32 L32 -40 Z M30 -30 L22 -40 M30 -30 L40 -22" fill={C.glow} stroke={C.glow} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  // 이유: 갈림길 표지판
  motivation: (
    <g>
      <rect x="-4" y="-38" width="8" height="78" rx="3" fill={C.line} />
      <path d="M-4 -32 H26 L38 -22 L26 -12 H-4 Z" fill={C.glow} />
      <path d="M4 -4 H-26 L-38 6 L-26 16 H4 Z" fill={C.lilac} />
      <ellipse cx="0" cy="40" rx="18" ry="4" fill={C.line} opacity=".5" />
    </g>
  ),
  // 부탁: 내 말과 AI의 말
  interaction: (
    <g>
      <path d="M-40 -34 H12 a8 8 0 0 1 8 8 V-8 a8 8 0 0 1 -8 8 H-20 L-32 10 V0 H-40 a8 8 0 0 1 -8 -8 V-26 a8 8 0 0 1 8 -8 Z" fill={C.glow} transform="translate(6 0)" />
      <path d="M40 2 H-10 a8 8 0 0 0 -8 8 V28 a8 8 0 0 0 8 8 H22 L34 46 V36 H40 a8 8 0 0 0 8 -8 V10 a8 8 0 0 0 -8 -8 Z" fill={C.lilac} transform="translate(-6 -4)" />
      <path d="M-28 -20 H10 M-28 -10 H-2" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" opacity=".55" />
      {sparkle(8, 15, 0.9, C.paper)}
      <path d="M22 10 H32 M22 20 H28" stroke={C.paper} strokeWidth="3.5" strokeLinecap="round" opacity=".7" />
    </g>
  ),
  // 활용: 종이와 연필
  outcome: (
    <g>
      <rect x="-30" y="-36" width="50" height="68" rx="5" fill={C.paper} transform="rotate(-5)" />
      <path d="M-20 -20 H8 M-20 -8 H8 M-20 4 H-2" stroke={C.line} strokeWidth="3.5" strokeLinecap="round" transform="rotate(-5)" />
      <g transform="translate(14 8) rotate(38)">
        <rect x="-5" y="-34" width="10" height="46" fill={C.glow} />
        <rect x="-5" y="-40" width="10" height="8" rx="2" fill={C.peach} />
        <path d="M-5 12 L0 24 L5 12 Z" fill={C.paper} />
        <path d="M-2 19 L0 24 L2 19 Z" fill={C.ink} />
      </g>
    </g>
  ),
  // 좋은 점: 반짝임
  benefit: (
    <g>
      {sparkle(-4, 2, 3.4)}
      {sparkle(28, -26, 1.3, C.paper)}
      {sparkle(-30, 28, 1, C.paper)}
      {sparkle(30, 26, 0.8)}
    </g>
  ),
  // 감정: 여러 가지 얼굴
  emotion: (
    <g>
      <circle cx="16" cy="8" r="26" fill={C.lilac} />
      <circle cx="8" cy="2" r="3" fill={C.ink} />
      <circle cx="24" cy="2" r="3" fill={C.ink} />
      <path d="M7 20 q9 -8 18 0" stroke={C.ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="-16" cy="-8" r="26" fill={C.glow} />
      <circle cx="-24" cy="-14" r="3" fill={C.ink} />
      <circle cx="-8" cy="-14" r="3" fill={C.ink} />
      <path d="M-26 -3 q10 10 20 0" stroke={C.ink} strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ),
  // 걱정: 작은 구름
  concern: (
    <g>
      <path d="M-28 6 a14 14 0 0 1 4 -27 a18 18 0 0 1 34 -4 a15 15 0 0 1 18 31 Z" fill={C.pale} />
      <path d="M-18 18 l-4 10 M0 18 l-4 10 M18 18 l-4 10" stroke={C.lilac} strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  // 상상: 앞날을 비춰 보는 구슬
  imagination: (
    <g>
      <circle cy="-6" r="30" fill={C.lilac} opacity=".9" />
      <path d="M-18 -18 a22 22 0 0 1 14 -12" stroke={C.paper} strokeWidth="4" fill="none" strokeLinecap="round" opacity=".7" />
      {sparkle(4, -4, 1.3)}
      {sparkle(-10, 8, 0.6, C.paper)}
      <path d="M-24 22 H24 L30 38 H-30 Z" fill={C.gold} />
    </g>
  ),
  // 꿈에 데려갈 물건: 열쇠
  "ingredient.secret": (
    <g transform="rotate(-35)">
      <circle cx="-22" r="16" fill="none" stroke={C.glow} strokeWidth="8" />
      <rect x="-6" y="-4" width="46" height="8" rx="3" fill={C.glow} />
      <rect x="22" y="2" width="7" height="13" rx="2" fill={C.glow} />
      <rect x="33" y="2" width="7" height="9" rx="2" fill={C.glow} />
    </g>
  ),
  // 으스스함: 작은 유령
  "ingredient.spooky": (
    <g>
      <path d="M-26 34 V-6 a26 26 0 0 1 52 0 V34 l-9 -8 l-8 8 l-9 -8 l-9 8 l-8 -8 Z" fill={C.paper} />
      <circle cx="-9" cy="-6" r="4" fill={C.ink} />
      <circle cx="9" cy="-6" r="4" fill={C.ink} />
      <ellipse cx="0" cy="8" rx="4" ry="5" fill={C.ink} />
    </g>
  ),
};

export default function QuestionArt({ k, size = 104 }) {
  const art = ART[k];
  if (!art) return null;
  return (
    <svg className="qart-svg" width={size} height={size} viewBox="-50 -50 100 100" aria-hidden="true">
      {art}
    </svg>
  );
}
