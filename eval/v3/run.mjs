// v3 평가: 4모듈 파이프라인 vs 지금 엔진(v2 single), 부모-아이 쌍 재료.
//   node eval/v3/run.mjs --run p1                       # 전부
//   node eval/v3/run.mjs --run smoke --cases fam-example/child-elem --engines pipeline4
//   옵션: --cases --engines --judges --model --concurrency
// 같은 --run 이름으로 다시 돌리면 성공한 조합은 건너뛴다.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { callJSON, costOf } from "../providers.mjs";
import { cases as allCases, toV2Material } from "./fixtures.mjs";
import { runPipeline, nightmareText } from "../../server/pipeline/index.mjs";
import * as S from "../../server/storyPrompts.mjs";
import { toReadable } from "../pipelines.mjs";
import { judge } from "./judge.mjs";
import { buildReport } from "./report.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i === -1 ? d : process.argv[i + 1]; };
const list = (v, all) => (v ? v.split(",").map((s) => s.trim()) : all);

const runName = arg("run", "v3-" + new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-"));
const model = arg("model", "claude-opus-5-5");
const CASES = allCases();
const caseIds = list(arg("cases"), CASES.map((c) => c.id));
const engines = list(arg("engines"), ["pipeline4", "current"]);
const judges = list(arg("judges"), ["claude-opus-5-5", "gpt-5.5"]);
const concurrency = Number(arg("concurrency", 4));

const dir = path.join(here, "..", "runs", runName);
fs.mkdirSync(dir, { recursive: true });
const resultsFile = path.join(dir, "results.jsonl");
const judgeFile = path.join(dir, "judgments.jsonl");
const readJsonl = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const append = (f, o) => fs.appendFileSync(f, JSON.stringify(o) + "\n");
async function pool(tasks, n) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < tasks.length) await tasks[i++](); }));
}

const ENGINES = {
  async pipeline4(c) {
    const call = (system, user) => callJSON(model, system, user);
    const r = await runPipeline({ input: c.input, ingredients: c.ingredients, call, autoSelect: true });
    return { status: r.status, output: r.nightmare || null, readable: nightmareText(r.nightmare), detail: r, usage: r.usage, ms: r.ms };
  },
  async current(c) {
    if (c.role !== "child" || c.band !== "elem") return null; // 지금 엔진은 초등 아이용 하나뿐
    const fx = toV2Material(c.input, c.ingredients);
    const r = await callJSON(model, S.writeSystemPrompt({ withPlan: false }), S.writeUserPrompt(fx));
    return { status: "pass", output: r.json, readable: toReadable(r.json, "v2"), detail: { material: fx }, usage: r.usage, ms: r.ms };
  },
};

const key = (r) => `${r.caseId}|${r.engine}`;
const done = new Set(readJsonl(resultsFile).filter((r) => !r.error).map(key));
const genTasks = [];
const judgeOnly = process.argv.includes("--judge-only"); // 새로 생성하지 않고 저장된 결과만 채점
for (const c of judgeOnly ? [] : CASES.filter((x) => caseIds.includes(x.id)))
  for (const e of engines) {
    const k = `${c.id}|${e}`;
    if (done.has(k)) continue;
    genTasks.push(async () => {
      const t0 = Date.now();
      try {
        const r = await ENGINES[e](c);
        if (!r) return;
        append(resultsFile, { caseId: c.id, family: c.family, role: c.role, band: c.band, engine: e, model, ...r, cost: costOf(model, r.usage) });
        console.log(`✓ ${k} ${r.status} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
      } catch (err) {
        append(resultsFile, { caseId: c.id, engine: e, error: String(err.message || err) });
        console.log(`✗ ${k}: ${err.message}`);
      }
    });
  }
console.log(`[v3] run=${runName} generate ${genTasks.length} (skipped ${done.size})`);
await pool(genTasks, concurrency);

const latest = new Map(readJsonl(resultsFile).filter((r) => !r.error && r.readable).map((r) => [key(r), r]));
const judged = new Set(readJsonl(judgeFile).filter((j) => !j.error).map((j) => `${j.key}|${j.judge}`));
const judgeTasks = [];
for (const r of latest.values())
  for (const jm of judges) {
    const k = key(r);
    if (judged.has(`${k}|${jm}`)) continue;
    const c = CASES.find((x) => x.id === r.caseId);
    judgeTasks.push(async () => {
      try {
        const j = await judge(jm, c, r.readable);
        append(judgeFile, { key: k, judge: jm, ...j });
        console.log(`✓ judge ${k} by ${jm}: ${j.overall}`);
      } catch (err) {
        append(judgeFile, { key: k, judge: jm, error: String(err.message || err) });
        console.log(`✗ judge ${k} by ${jm}: ${err.message}`);
      }
    });
  }
console.log(`[v3] judge ${judgeTasks.length}`);
await pool(judgeTasks, concurrency);
console.log(`[v3] report → ${buildReport(dir)}`);
