// YAIR(Youth GenAI Risk) 분류표 CSV → server/pipeline/data/yair.json
// 출처: Yu et al., "Understanding Generative AI Risks for Youth: A Taxonomy Based on Empirical Data" (arXiv 2502.16383)
// 공개 시트(gid=0)를 CSV로 받은 뒤:  node scripts/build-yair.mjs <yair.csv>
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

const src = process.argv[2];
if (!src) throw new Error("usage: node scripts/build-yair.mjs <yair.csv>");
const [header, ...rows] = parseCsv(fs.readFileSync(src, "utf8"));
const col = (name) => header.findIndex((h) => h.trim().toLowerCase().startsWith(name));
const I = {
  high: col("high-level"), medium: col("medium-level"), low: col("low-level risk type"),
  def: col("low lvel risk definition") >= 0 ? col("low lvel risk definition") : col("low level risk definition"),
  incident: col("example (ai incident"), lit: col("prior literature"),
};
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
fs.writeFileSync(out, JSON.stringify({
  source: "Yu et al., Understanding Generative AI Risks for Youth: A Taxonomy Based on Empirical Data (arXiv 2502.16383). Public sheet gid=0.",
  note: "Data in the source came from parents of 13-17-year-olds and young adults 18-25. Applying it to ages 10-14 is an extrapolation.",
  count: risks.length, risks,
}, null, 2));
const byHigh = {};
for (const r of risks) byHigh[r.high] = (byHigh[r.high] || 0) + 1;
console.log(`wrote ${risks.length} risks → ${out}`);
console.log(byHigh);
