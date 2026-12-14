// 근거 카드 DB 초안 — server/pipeline/data/evidence.json
// 파일럿 위험 카드 덱(server/riskDeck.mjs)의 근거를 옮기고 YAIR 위험 id에 연결한다.
// origin: 어디서 왔는지 / checked: 팀이 원문을 확인했는지 (전부 false로 시작 — 사람이 확인 후 true로)
// 근거를 새로 지어내지 않는다. 대상(population)은 원래 문장에 나온 것만 적고 나머지는 "unknown".
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { RISK_DECK } from "../server/riskDeck.mjs";

const MAP = {
  sycophancy: ["behavi-03", "behavi-15", "mental-08"],
  overreliance: ["behavi-10"],
  outsourcing: ["behavi-10", "misuse-12"],
  dependence: ["behavi-08", "behavi-09", "behavi-11", "mental-07"],
  informant: ["behavi-03", "misuse-02"],
  memorygap: ["misuse-12", "behavi-10"],
};
const POP = {
  "Feeling Right vs. Being Right": "adults",
  "Engineering Students": "university students",
  "Generative AI without guardrails": "high school students (~1,000)",
  "Understanding Teen Overreliance": "ages 13-17 (self-reported Reddit posts)",
  "Are lonely youngsters": "Danish high school students (1,599)",
  "Who does my child believe": "children",
  "NightmAIre 교사 사전조사": "elementary classrooms (teacher reports)",
  "The AI Memory Gap": "adults (184)",
};
const popOf = (src) => Object.entries(POP).find(([k]) => src.includes(k))?.[1] || "unknown";

const cards = [];
for (const c of RISK_DECK)
  c.evidence.forEach((e, i) =>
    cards.push({
      id: `ev-${c.id}-${i + 1}`,
      source: e.source,
      population: popOf(e.source),
      finding: e.finding,
      yairIds: MAP[c.id],
      kidName: c.kidName,
      origin: "pilot riskDeck",
      checked: false,
    }),
  );

cards.push({
  id: "ev-sycophancy-science",
  source: "Sycophantic AI decreases prosocial intentions and promotes dependence (Science, 2026) doi:10.1126/science.aec8352",
  population: "unknown",
  finding: "AI의 동조적 응답이 자신의 판단에 대한 확신을 높이고 관계 회복 의향을 낮출 수 있다는 실험 결과",
  yairIds: ["behavi-03", "behavi-15", "mental-08"],
  kidName: "맞장구만 치는 친구",
  origin: "first-author example page",
  checked: false,
});

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "..", "server", "pipeline", "data", "evidence.json");
fs.writeFileSync(out, JSON.stringify({ note: "Draft. checked=false means nobody on the team has verified the source yet.", cards }, null, 2));
console.log(`wrote ${cards.length} cards → ${out}`);
