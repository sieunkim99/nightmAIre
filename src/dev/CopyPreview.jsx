// 개발용: 화면에 나오는 글을 한눈에 본다. /?copy
// copy.js(화면 글)와 script.js(조감독 질문·대사)를 그대로 읽어서 표로 보여 준다. 여기서 고칠 수는 없다.
import React, { useMemo, useState } from "react";
import { COPY } from "../webapp/copy.js";
import { ASSISTANTS, SCRIPT, scriptFor, voice } from "../webapp/script.js";

const SECTION = { app: "어디서나", gate: "링크 없음 · 연결 안 됨", demoHome: "데모 첫 화면", onboarding: "온보딩", home: "홈", pick: "조감독 고르기", chat: "대화", levers: "미래 레버", future: "미래 고르기", waiting: "기다리는 화면", filming: "촬영 중", notice: "꿈이 도착하지 못했을 때", book: "악몽 동화책", reflect: "돌아보기 카드" };
const isPair = (v) => v && typeof v === "object" && !Array.isArray(v) && "child" in v && "parent" in v;
const show = (v) => (Array.isArray(v) ? v.map((x) => (Array.isArray(x) ? x.join(" → ") : typeof x === "object" && x ? Object.values(x).filter((y) => typeof y === "string").join(" / ") : String(x))).join("\n") : v == null ? "" : String(v));

// 글 하나를 [아이, 보호자] 두 칸으로. 값이 들어가는 글은 ‹값 이름›을 넣어 보여 준다.
function cells(v) {
  if (typeof v === "function") {
    const names = (v.toString().match(/^\(?([^)=]*)\)?\s*=>/)?.[1] || "").split(",").map((x) => x.trim()).filter(Boolean);
    try { v = v(...names.map((n) => `‹${n}›`)); } catch { return ["(값이 필요한 글)", null]; }
  }
  if (isPair(v)) return [show(v.child), show(v.parent)];
  return [show(v), null];
}
function rows(obj, path, out) {
  for (const [k, v] of Object.entries(obj)) {
    const key = path ? `${path}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v) && !isPair(v)) rows(v, key, out);
    else out.push([key, ...cells(v)]);
  }
  return out;
}

function Table({ title, head, body }) {
  if (!body.length) return null;
  return (
    <section>
      <h2>{title} <small>{body.length}</small></h2>
      <table>
        <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{body.map((r, i) => <tr key={i}>{r.map((c, k) => (c === null ? null : <td key={k} colSpan={r[k + 1] === null ? head.length - k : 1} className={k === 0 ? "key" : ""}>{c}</td>))}</tr>)}</tbody>
      </table>
    </section>
  );
}

export default function CopyPreview() {
  const [q, setQ] = useState("");
  const hit = (r) => !q || r.some((c) => c && c.toLowerCase().includes(q.toLowerCase()));
  const tables = useMemo(() => {
    const t = Object.entries(COPY).map(([k, v]) => ({ title: `${SECTION[k] || k}  ·  copy.js ▸ ${k}`, head: ["이름", "아이", "보호자"], body: rows(v, "", []) }));
    t.push({ title: "조감독 소개  ·  script.js ▸ ASSISTANTS", head: ["조감독", "한마디 (아이 / 보호자)", "성격", "말투 설명 (아이 / 보호자)"], body: ASSISTANTS.map((a) => [`${a.name} (${a.kind})`, a.line.join(" / "), a.tags.join(", "), a.about.join(" / ")]) });
    const base = scriptFor("child", "none");
    t.push({ title: "아이용 질문  ·  script.js ▸ CHILD, CHILD_SAY", head: ["질문", ...ASSISTANTS.map((a) => a.name), "고르는 답"], body: base.map((s, i) => [s.key, ...ASSISTANTS.map((a) => scriptFor("child", a.id)[i].say.join("\n")), (s.chips || []).join(" / ")]) });
    t.push({ title: "보호자용 질문  ·  script.js ▸ PARENT", head: ["질문", "묻는 말", "고르는 답"], body: SCRIPT.parent.map((s) => [s.key, s.say.join("\n"), (s.chips || []).join(" / ")]) });
    for (const a of ASSISTANTS) {
      const c = voice(a.id, "child"), p = voice(a.id, "parent");
      t.push({ title: `${a.name}의 대사  ·  script.js ▸ VOICE.${a.id}`, head: ["자리", "아이", "보호자"], body: [["첫인사 (hello)", show(c.hello), show(p.hello)], ["맞장구 (acks)", show(c.acks), show(p.acks)], ["사진 받음 (photo)", c.photo, p.photo], ["질문이 끝났을 때 (done)", show(c.done), show(p.done)], ["마무리 (outro) · 지금 화면에 안 나옴", show(c.outro), show(p.outro)]] });
    }
    return t;
  }, []);
  const shown = tables.map((t) => ({ ...t, body: t.body.filter(hit) }));
  const total = shown.reduce((n, t) => n + t.body.length, 0);
  return (
    <div className="copy-page"><div className="copy-preview">
      <style>{`
        .copy-page { min-height: 100vh; background: #fff; }
        .copy-preview { max-width: 1080px; margin: 0 auto; padding: 32px 24px 80px; font: 14px/1.6 "Pretendard", -apple-system, "Apple SD Gothic Neo", sans-serif; color: #18181b; word-break: keep-all; }
        .copy-preview h1 { color: #18181b; font-size: 22px; font-weight: 700; margin: 0 0 4px; }
        .copy-preview .lede { color: #71717a; margin: 0 0 20px; }
        .copy-preview input { width: 100%; box-sizing: border-box; height: 40px; padding: 0 12px; border: 1px solid #e4e4e7; border-radius: 8px; font: inherit; color: #18181b; position: sticky; top: 12px; background: #fff; }
        .copy-preview h2 { color: #18181b; font-size: 15px; font-weight: 600; margin: 32px 0 8px; }
        .copy-preview h2 small { color: #a1a1aa; font-weight: 400; margin-left: 4px; }
        .copy-preview table { width: 100%; border-collapse: collapse; border: 1px solid #e4e4e7; border-radius: 8px; table-layout: fixed; }
        .copy-preview th { text-align: left; font-weight: 500; color: #71717a; background: #fafafa; padding: 8px 12px; border-bottom: 1px solid #e4e4e7; }
        .copy-preview td { color: #18181b; padding: 8px 12px; border-bottom: 1px solid #f4f4f5; vertical-align: top; white-space: pre-wrap; }
        .copy-preview td.key { color: #71717a; font: 12px/1.7 ui-monospace, SFMono-Regular, Menlo, monospace; word-break: break-all; }
        .copy-preview th:first-child { width: 22%; }
      `}</style>
      <h1>화면에 나오는 글</h1>
      <p className="lede">참여자 앱의 글 {total}줄. 고칠 때는 표 제목에 적힌 파일을 고친다. ‹ › 안은 화면에서 숫자나 이름으로 바뀌는 자리.</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="찾을 말 (예: 악몽 제작소, 조감독)" aria-label="글 찾기" />
      {shown.map((t) => <Table key={t.title} {...t} />)}
    </div></div>
  );
}
