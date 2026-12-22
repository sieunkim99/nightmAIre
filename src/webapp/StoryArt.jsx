// 온보딩 1~3장의 그림. 납작한 그림책 결(선 1.5px, 노랑은 하나, 그림자 없음).
// 움직임은 전부 "처음 모습 → 원래 모습"이라, 움직임 줄이기를 켜면 마지막 모습이 바로 보인다(webapp.css의 story-*).
import React from "react";

const LINE = "rgba(255,255,255,.34)", FILL = "rgba(255,255,255,.07)", GLOW = "#f3dba6", SHADE = "rgba(214,170,96,.55)";
const STARS = [[28, 30], [70, 62], [112, 22], [205, 18], [262, 52], [296, 26], [240, 96], [44, 104]];
const Stars = () => STARS.map(([x, y], k) => <circle key={k} className="story-star" style={{ animationDelay: `${(k % 4) * 0.5}s` }} cx={x} cy={y} r={k % 3 ? 1.2 : 1.8} fill="#fff" />);
const Art = ({ label, children }) => <svg className="story-art" viewBox="0 0 320 190" role="img" aria-label={label}>{children}</svg>;

// 1장: 큰 달이 언덕 뒤로 떠오르고, 둥근 지붕 제작소의 창에 불이 켜진 뒤 문이 열려 빛이 흘러나온다
const NIGHT = "#2a2644", HILL = "#443d6b";
export function NightStudio({ label }) {
  return (
    <Art label={label}>
      <Stars />
      <g className="story-moon"><circle cx="212" cy="74" r="40" fill={GLOW} /><circle cx="225" cy="66" r="33" fill={SHADE} opacity=".45" /></g>
      <g className="story-studio">
        {/* 둥근 지붕 촬영장 */}
        <path d="M98 160V112q0-32 52-32t52 32v48z" fill={NIGHT} stroke={LINE} strokeWidth="1.5" strokeLinejoin="round" />
        {/* 문 위 간판: 슬레이트 줄무늬 */}
        <clipPath id="story-sign"><rect x="128" y="92" width="44" height="10" rx="3" /></clipPath>
        <g clipPath="url(#story-sign)"><rect x="128" y="92" width="44" height="10" fill={NIGHT} /><path d="M132 90l7 14M146 90l7 14M160 90l7 14M174 90l7 14" stroke={GLOW} strokeWidth="5" opacity=".85" /></g>
        <rect x="128" y="92" width="44" height="10" rx="3" fill="none" stroke={LINE} strokeWidth="1.5" />
        {[114, 186].map((x, k) => <circle key={x} className="story-window" style={{ animationDelay: `${1.2 + k * 0.4}s` }} cx={x} cy="128" r="7" fill={GLOW} />)}
        <path className="story-window" style={{ animationDelay: "2.1s" }} d="M136 160v-34q0-12 14-12t14 12v34z" fill={GLOW} />
        <path d="M136 160v-34q0-12 14-12t14 12v34" fill="none" stroke={LINE} strokeWidth="1.5" />
      </g>
      {/* 언덕: 윗선만 그리고 아래는 밤으로 스며든다 */}
      <defs>
        <linearGradient id="story-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={HILL} /><stop offset="1" stopColor={HILL} stopOpacity="0" /></linearGradient>
        <linearGradient id="story-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GLOW} stopOpacity=".55" /><stop offset="1" stopColor={GLOW} stopOpacity="0" /></linearGradient>
      </defs>
      <path d="M0 186Q160 122 320 186V200H0z" fill="url(#story-hill)" />
      <path d="M0 186Q160 122 320 186" fill="none" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" />
      <path className="story-beam" d="M136 155h28l26 40h-80z" fill="url(#story-light)" />
    </Art>
  );
}

function Jar({ x, w = 50, children }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {children}
      <rect x="0" y="62" width={w} height="72" rx="12" fill="none" stroke={LINE} strokeWidth="1.5" />
      <rect x={w * 0.18} y="52" width={w * 0.64} height="10" rx="3" fill={FILL} stroke={LINE} strokeWidth="1.5" />
    </g>
  );
}

// 2장: 하루가 담긴 병 셋이 하나씩 차오른다
const DAY_FILL = ["#8f86b8", "#b8a2d6", "#7f9bc4"]; // 병마다 다른 하루
export function DayJars({ label, names }) {
  return (
    <Art label={label}>
      {names.map((name, k) => (
        <Jar key={name} x={38 + k * 97}>
          <rect className="story-fill" style={{ animationDelay: `${0.4 + k * 0.5}s` }} x="3" y={92 - k * 6} width="44" height={39 + k * 6} rx="9" fill={DAY_FILL[k]} opacity=".75" />
          <text className="story-label day" style={{ animationDelay: `${0.8 + k * 0.5}s` }} x="25" y="156" textAnchor="middle">{name}</text>
        </Jar>
      ))}
      <path d="M22 136h276" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" />
    </Art>
  );
}

// 3장: 빈 병에 새 재료가 반짝이며 떨어지고, 병이 차오른다
export function NewIngredient({ label, name }) {
  return (
    <Art label={label}>
      <Stars />
      <g transform="translate(125 -6)">
        <Jar x={0} w={70}>
          <rect className="story-fill" x="3" y="76" width="64" height="55" rx="9" fill={GLOW} opacity=".9" />
        </Jar>
      </g>
      <path className="story-spark" d="M160 26q3 12 14 14q-11 3-14 14q-3-11-14-14q11-2 14-14z" fill={GLOW} />
      <path d="M96 130h128" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" />
      <text className="story-label lit" x="160" y="156" textAnchor="middle">{name}</text>
    </Art>
  );
}

// 10장: 일곱 칸 책장. 빈 자리 일곱 개 중 첫 칸에 책이 내려와 꽂힌다
export function BookShelf({ label }) {
  return (
    <Art label={label}>
      <Stars />
      {[0, 1, 2, 3, 4, 5, 6].map((k) => <rect key={k} x={44 + k * 34} y="70" width="26" height="74" rx="4" fill="none" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 5" />)}
      <g className="story-book">
        <rect x="44" y="70" width="26" height="74" rx="4" fill={GLOW} />
        <circle cx="57" cy="94" r="6" fill={SHADE} opacity=".8" />
        <path d="M50 124h14M50 131h9" stroke={SHADE} strokeWidth="2" strokeLinecap="round" />
      </g>
      <rect x="26" y="146" width="268" height="9" rx="4" fill="#8a6f4e" stroke={LINE} strokeWidth="1.5" />
    </Art>
  );
}
