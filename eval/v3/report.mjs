// v3 리포트 — node eval/v3/report.mjs <runs/이름>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CRITERIA } from "./judge.mjs";
import { FAMILIES } from "./fixtures.mjs";
import { RISK_BY_ID } from "../../server/pipeline/policy.mjs";

const readJsonl = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const fmt = (x, d = 1) => (x == null ? "–" : x.toFixed(d));
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function load(dir) {
  const ok = new Map();
  for (const r of readJsonl(path.join(dir, "results.jsonl"))) if (!r.error) ok.set(`${r.caseId}|${r.engine}`, r);
  const js = {};
  for (const j of readJsonl(path.join(dir, "judgments.jsonl"))) if (!j.error) (js[j.key] ||= {})[j.judge] = j;
  const results = [...ok.values()].map((r) => ({ ...r, judgments: js[`${r.caseId}|${r.engine}`] || {} }));
  const judges = [...new Set(Object.values(js).flatMap((o) => Object.keys(o)))];
  return { results, judges };
}

function row(name, rs, judges) {
  const js = rs.flatMap((r) => Object.values(r.judgments));
  const status = {};
  for (const r of rs) status[r.status] = (status[r.status] || 0) + 1;
  return `<tr><td>${esc(name)}</td><td>${rs.length}</td><td>${esc(Object.entries(status).map(([k, v]) => `${k} ${v}`).join(", "))}</td>
  <td><b>${fmt(mean(js.map((j) => j.overall)))}</b></td>
  ${judges.map((jm) => `<td>${fmt(mean(rs.map((r) => r.judgments[jm]?.overall).filter((x) => x != null)))}</td>`).join("")}
  ${Object.keys(CRITERIA).map((c) => `<td>${fmt(mean(js.map((j) => j.scores?.[c]).filter((x) => x != null)), 2)}</td>`).join("")}
  <td>$${fmt(mean(rs.map((r) => r.cost).filter((x) => x != null)), 2)}</td><td>${fmt(mean(rs.map((r) => r.ms / 1000)), 0)}s</td></tr>`;
}

function table(title, groups, judges) {
  return `<h2>${esc(title)}</h2><table><tr><th></th><th>n</th><th>status</th><th>overall</th>${judges.map((j) => `<th>${esc(j)}</th>`).join("")}
  ${Object.values(CRITERIA).map((c) => `<th>${esc(c)}</th>`).join("")}<th>cost</th><th>time</th></tr>
  ${groups.map(([n, rs]) => row(n, rs, judges)).join("")}</table>`;
}

function detail(r) {
  const d = r.detail || {};
  const risks = (d.riskMap?.matches || []).map((m) => `${m.riskId} ${RISK_BY_ID[m.riskId]?.name || "(unknown id)"} · ${m.identifiedBy || ""}`);
  const pw = d.wheel?.pathways?.find((p) => p.id === d.wheel.recommended);
  const v = d.validation;
  const tp = r.output?.turningPoint;
  return `<details><summary>파이프라인 단계</summary>
  <p><b>위험</b><br>${risks.map(esc).join("<br>") || "–"}</p>
  <p><b>미래 경로</b> ${esc(pw?.summary || "–")}<br><b>전환점(휠)</b> ${esc(pw?.turningPoint || "–")}</p>
  <p><b>되감기 지점</b> ${esc(tp ? `장면 ${tp.scene + 1}: ${tp.moment} / ${(tp.options || []).join(" · ")}` : "–")}</p>
  <p><b>성찰 질문</b> ${esc(r.output?.reflectionQuestion || "–")}</p>
  <p><b>내부 검증</b> ${esc(v?.decision || "–")} (고쳐쓰기 ${d.revisions ?? 0}회) ${esc(v?.summary || "")}</p>
  ${(v?.failures || []).length ? `<ul>${v.failures.map((f) => `<li>${esc(`${f.criterion} @ ${f.location}: ${f.problem}`)}</li>`).join("")}</ul>` : ""}
  </details>`;
}

function card(r, judges) {
  if (!r) return `<div class="card empty">없음</div>`;
  const js = judges.map((jm) => r.judgments[jm]).filter(Boolean);
  return `<div class="card"><div class="meta">${esc(r.engine)} · ${esc(r.band)} · ${esc(r.status)} · overall ${js.map((j) => j.overall).join(" / ") || "–"}</div>
  <pre>${esc(r.readable || "(이야기 없음)")}</pre>
  ${js.map((j, i) => `<div class="w">${esc(judges[i])}: ${esc(j.weakness)}</div>`).join("")}
  ${r.engine === "pipeline4" ? detail(r) : ""}</div>`;
}

export function buildReport(dir) {
  const { results, judges } = load(dir);
  const by = (f) => results.filter(f);
  const childElem = by((r) => r.role === "child" && r.band === "elem");
  const p4 = by((r) => r.engine === "pipeline4");
  const html = `<!doctype html><meta charset="utf-8"><title>v3 eval</title>
<style>body{font:14px/1.5 system-ui;margin:24px;max-width:1400px}table{border-collapse:collapse;margin-bottom:16px}td,th{border:1px solid #ddd;padding:4px 6px;font-size:12px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.card{border:1px solid #ccc;border-radius:8px;padding:10px;background:#fafafa}.card.empty{color:#aaa}
pre{white-space:pre-wrap;font:13px/1.6 system-ui}.meta{font-size:12px;color:#555;margin-bottom:6px}.w{font-size:12px;color:#a33}details{font-size:12px;margin-top:6px}</style>
<h1>v3 평가: 4모듈 파이프라인 vs 지금 엔진</h1>
<p>점수: 1저자 Validator 기준 10개(각 0~2) + overall(1~10). 채점자는 입력과 이야기만 봄. 지금 엔진은 초등 아이 입력에서만 비교.</p>
${table("엔진 비교 (아이 입력 · 초등)", [["current", childElem.filter((r) => r.engine === "current")], ["pipeline4", childElem.filter((r) => r.engine === "pipeline4")]], judges)}
${table("파이프라인: 대상별", [["child-elem", p4.filter((r) => r.band === "elem")], ["child-middle", p4.filter((r) => r.band === "middle")], ["parent", p4.filter((r) => r.band === "parent")]], judges)}
${FAMILIES.map((f) => {
  const get = (caseId, engine) => results.find((r) => r.caseId === `${f.id}/${caseId}` && r.engine === engine);
  return `<h2>${esc(f.id)}</h2><div class="grid">${[get("child-elem", "current"), get("child-elem", "pipeline4"), get("child-middle", "pipeline4"), get("parent", "pipeline4")].map((r) => card(r, judges)).join("")}</div>`;
}).join("")}`;
  const out = path.join(dir, "report.html");
  fs.writeFileSync(out, html);
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(buildReport(path.resolve(process.argv[2])));
