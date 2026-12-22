// 꿈을 기다리는 화면(시안): "촬영 중" 연출.
// 장면 6개를 한 컷씩 찍고, 찍은 컷은 종이 한 장이 되고, 다 찍으면 책으로 엮인다.
// 서버가 장면별 진행을 알려 주지 않아서 시간에 맞춘 연출이다(cutMs마다 한 컷). 실제 진행률이 아니다.
// 꿈이 도착하면 이 화면은 곧바로 책으로 바뀐다. 6컷이 끝나도 안 오면 "책으로 엮는 중"에서 기다린다.
import React, { useEffect, useState } from "react";
import Slate from "./Slate.jsx";
import { COPY } from "./copy.js";
import { pickText } from "./text.jsx";

const F = COPY.filming; // 글은 copy.js의 filming

const CUTS = 6;
// 달이 밤하늘을 건너간다: 컷마다 자리(가로 %, 세로 %)
const MOON = [[27, 50], [36, 34], [47, 24], [59, 22], [72, 30], [84, 46]];

export default function Filming({ role, buddy, cutMs = 20000 }) {
  const p = role === "parent";
  const [t, setT] = useState(0); // 다 찍은 컷 수(6을 넘으면 엮는 중)
  useEffect(() => {
    const id = setInterval(() => setT((x) => Math.min(x + 1, CUTS)), cutMs);
    return () => clearInterval(id);
  }, [cutMs]);
  const binding = t >= CUTS;
  const cut = Math.min(t + 1, CUTS);
  const [mx, my] = MOON[cut - 1];
  const title = binding ? pickText(F.binding, p) : pickText(F.cut, p, cut);
  return (
    <div className={"wa-screen wa-night wa-filming" + (binding ? " binding" : "")}>
      <div className="film-body" role="status" aria-live="polite">
        <div className="film-view" aria-hidden="true">
          <i className="film-moon" style={{ left: mx + "%", top: my + "%" }} />
          <i className="film-hill" />
          <span className="film-rec"><i />REC</span>
          <span className="film-cut">{binding ? F.viewfinderDone : F.viewfinder(cut, CUTS)}</span>
          <b className="c tl" /><b className="c tr" /><b className="c bl" /><b className="c br" />
          {/* 컷이 바뀔 때마다 슬레이트가 한 번 딱 쳐진다(key로 다시 그림) */}
          {!binding && <Slate key={cut} number={cut} className="film-slate" />}
          <span className="film-buddy">{buddy}</span>
        </div>
        <h2>{title}<span className="wait-dots" aria-hidden="true"><i /><i /><i /></span></h2>
        <div className="film-strip" aria-hidden="true">
          {Array.from({ length: CUTS }, (_, k) => (
            <i key={k} style={{ "--k": k }} className={k < t ? "done" : k === t ? "now" : ""}><em>{k + 1}</em></i>
          ))}
        </div>
        <p>{pickText(F.text, p)}</p>
      </div>
    </div>
  );
}
