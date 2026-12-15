// YAIR(Youth GenAI Risk) 분류표 CSV → server/pipeline/data/yair.json
// 출처: Yu et al., "Understanding Generative AI Risks for Youth: A Taxonomy Based on Empirical Data" (arXiv 2502.16383)
// 공식 공개 시트에서 직접 갱신: node scripts/build-yair.mjs
// 로컬 CSV로 재현: node scripts/build-yair.mjs <yair.csv>
// 대화 예시·레딧 인용 열은 민감한 원문이 많고 분류에 필요하지 않아 넣지 않는다.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const SOURCE_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQUHPzz_M_zxMRlK6ZtcLFOU6e-6wqBUSn0ozmtYhI1dv6IE3q5WDK_OiqHKAmDaYi1HhQZejeOS19_/pub?gid=0&single=true&output=csv";
const src = process.argv[2];
const csv = src ? fs.readFileSync(src, "utf8") : await (async () => {
  const response = await fetch(SOURCE_URL, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`YAIR download failed: HTTP ${response.status}`);
  return response.text();
})();
const [header, ...rows] = parseCsv(csv.replace(/^\uFEFF/, ""));
const col = (name) => header.findIndex((h) => h.trim().toLowerCase().startsWith(name));
const I = {
  high: col("high-level"), medium: col("medium-level"), low: col("low-level risk type"),
  def: col("low lvel risk definition") >= 0 ? col("low lvel risk definition") : col("low level risk definition"),
  incident: col("example (ai incident"), lit: col("prior literature"),
};
if (Object.values(I).some((i) => i < 0)) throw new Error("Unexpected YAIR CSV headers; snapshot unchanged");
const clean = (s) => (s || "").trim().replace(/\s+/g, " ");
const na = (s) => (!s || /^n\/?a$/i.test(s) ? "" : s);

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 18);
const counters = {};
const risks = rows
  .filter((r) => clean(r[I.low]))
  .map((r) => {
    const high = clean(r[I.high]);
    const prefix = slug(high).split("-")[0].slice(0, 6) || "risk";
    counters[prefix] = (counters[prefix] || 0) + 1;
    return {
      id: `${prefix}-${String(counters[prefix]).padStart(2, "0")}`,
      high, medium: clean(r[I.medium]), name: clean(r[I.low]),
      definition: clean(r[I.def]),
      incident: na(clean(r[I.incident])),
      literature: na(clean(r[I.lit])),
    };
  });

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "..", "server", "pipeline", "data", "yair.json");
// IDs are used by safety policies. Never silently remap them after a source update.
const previous = JSON.parse(fs.readFileSync(out, "utf8")).risks;
if (risks.length !== previous.length || risks.some((r, i) =>
  !r.definition || r.id !== previous[i].id || r.name !== previous[i].name ||
  r.high !== previous[i].high || r.medium !== previous[i].medium ||
  r.definition !== previous[i].definition
)) throw new Error("YAIR classification changed; review risk IDs and safety policy before updating");
fs.writeFileSync(out, JSON.stringify({
  sourceUrl: SOURCE_URL,
  source: "Yu et al., Understanding Generative AI Risks for Youth: A Taxonomy Based on Empirical Data (arXiv 2502.16383). Public sheet gid=0.",
  note: "Data in the source came from parents of 13-17-year-olds and young adults 18-25. Applying it to ages 10-14 is an extrapolation.",
  count: risks.length, risks,
}, null, 2));
const byHigh = {};
for (const r of risks) byHigh[r.high] = (byHigh[r.high] || 0) + 1;
console.log(`wrote ${risks.length} risks → ${out}`);
console.log(byHigh);
