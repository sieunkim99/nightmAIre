// 슬레이트(딱따기) 그림. 손그림 결, 나타날 때 위 막대가 한 번 딱 쳐진다(.slate .arm, .slate .snap).
// 기다리는 화면(Filming)과 온보딩 2장에서 같이 쓴다. 한 화면에 하나만 둔다(필터 id가 같음).
import React from "react";

export default function Slate({ number = 1, width = 108, className = "" }) {
  return (
    <svg className={"slate " + className} viewBox="0 0 124 104" width={width} height={Math.round(width * 104 / 124)} aria-hidden="true">
      <defs>
        {/* 손으로 그린 듯 선이 살짝 흔들리게 */}
        <filter id="slate-wob" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="1" seed="7" /><feDisplacementMap in="SourceGraphic" scale="2.2" /></filter>
        <clipPath id="slate-top"><rect x="12" y="22" width="100" height="13" rx="3" /></clipPath>
        <clipPath id="slate-mid"><rect x="12" y="38" width="100" height="11" rx="2" /></clipPath>
      </defs>
      <g filter="url(#slate-wob)">
        {/* 판: 종이색, CUT과 컷 번호 */}
        <path d="M12 49h100v40q0 6-6 6H18q-6 0-6-6z" fill="#faf6ee" stroke="#3a3350" strokeWidth="1.8" strokeLinejoin="round" />
        {/* 아래 막대(고정) */}
        <g clipPath="url(#slate-mid)"><rect x="12" y="38" width="100" height="11" fill="#3a3350" /><path d="M22 36l-9 15M44 36l-9 15M66 36l-9 15M88 36l-9 15M110 36l-9 15" stroke="#f3dba6" strokeWidth="8" /></g>
        <rect x="12" y="38" width="100" height="11" rx="2" fill="none" stroke="#3a3350" strokeWidth="1.8" />
        {/* 위 막대(딱 쳐지는 쪽) */}
        <g className="arm">
          <g clipPath="url(#slate-top)"><rect x="12" y="22" width="100" height="13" fill="#3a3350" /><path d="M13 20l10 17M35 20l10 17M57 20l10 17M79 20l10 17M101 20l10 17" stroke="#f3dba6" strokeWidth="8" /></g>
          <rect x="12" y="22" width="100" height="13" rx="3" fill="none" stroke="#3a3350" strokeWidth="1.8" />
        </g>
        <circle cx="17" cy="37" r="3.2" fill="#f3dba6" stroke="#3a3350" strokeWidth="1.5" />
      </g>
      <text x="22" y="75" fontSize="8.5" letterSpacing="1.2" fill="#3a3350" fillOpacity=".7">CUT</text>
      <text x="68" y="82" textAnchor="middle" fontSize="30" fill="#3a3350" fontFamily="Gaegu, Gowun Dodum, sans-serif" fontWeight="700">{number}</text>
      {/* 딱! 부딪히는 순간의 짧은 선 */}
      <g className="snap" stroke="#f3dba6" strokeWidth="2" strokeLinecap="round"><path d="M114 14l5-7M119 22l8-3M106 12l1-8" /></g>
    </svg>
  );
}
