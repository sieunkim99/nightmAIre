// copy.js의 글을 화면에서 꺼내 쓰는 도구.
import React from "react";

// 글 한 줄 고르기. 함수면 값을 넣어 만들고, { child, parent } 쌍이면 역할에 맞는 쪽을 고른다.
//   pickText(COPY.pick.title, parent)          → "감독, 이번 꿈은 누구랑 만들까?"
//   pickText(COPY.home.taskLeft, parent, 2)    → "2개 남음"
export function pickText(entry, parent, ...args) {
  let v = typeof entry === "function" ? entry(...args) : entry;
  if (v && typeof v === "object" && !Array.isArray(v) && "child" in v && "parent" in v) v = parent ? v.parent : v.child;
  return v;
}

// 꾸밈이 있는 글을 화면 요소로: **굵게** → <b>, 줄바꿈(\n) → <br />
export function rich(s) {
  return String(s).split("\n").map((line, i) => (
    <React.Fragment key={i}>
      {i > 0 && <br />}
      {line.split(/\*\*(.+?)\*\*/g).map((x, k) => (k % 2 ? <b key={k}>{x}</b> : x))}
    </React.Fragment>
  ));
}
