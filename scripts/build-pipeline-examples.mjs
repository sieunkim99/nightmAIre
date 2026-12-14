// 파이프라인 실험실(?lab)의 예시 — eval/v3/fixtures.mjs의 부모-아이 7쌍 입력과,
// 평가에서 이미 생성해 둔 결과(있으면)를 묶어 server/pipeline/data/examples.json으로 저장한다.
// 저장된 결과는 화면에서 "다시 보기"로 API 비용 없이 재생된다.
//   node scripts/build-pipeline-examples.mjs [eval/runs/v3-p1]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cases } from "../eval/v3/fixtures.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const runDir = path.resolve(process.argv[2] || path.join(here, "..", "eval", "runs", "v3-p1"));
const resultsFile = path.join(runDir, "results.jsonl");
const results = fs.existsSync(resultsFile)
  ? fs.readFileSync(resultsFile, "utf8").trim().split("\n").map((l) => JSON.parse(l)).filter((r) => !r.error && r.engine === "pipeline4")
  : [];

const LABEL = {
  "fam-example": "1저자 예시 · 친구 다툼 / 수학 숙제",
  "fam-math": "수학 익힘책 답만",
  "fam-zeta": "제타 캐릭터와 밤마다",
  "fam-bookreport": "독후감 대신 쓰기",
  "fam-wrongfact": "틀린 사실로 발표",
  "fam-drawing": "칭찬만 하는 AI",
  "fam-birthday": "생일 메시지 복사",
};

const examples = cases().map((c) => {
  const r = results.find((x) => x.caseId === c.id);
  return {
    id: c.id,
    family: c.family,
    familyLabel: LABEL[c.family] || c.family,
    role: c.role,
    band: c.role === "parent" ? null : c.band,
    input: Object.fromEntries(Object.entries(c.input).filter(([k]) => k !== "role" && k !== "band")),
    ingredients: c.ingredients,
    saved: r
      ? {
          status: r.status,
          stages: r.detail.stages.map(({ name, output, ms, usage }) => ({ name, output, ms, usage })),
          cost: r.cost,
          ms: r.ms,
          model: r.model,
        }
      : null,
  };
});

const out = path.join(here, "..", "server", "pipeline", "data", "examples.json");
fs.writeFileSync(out, JSON.stringify({ source: path.relative(path.join(here, ".."), runDir), examples }, null, 1));
console.log(`wrote ${examples.length} examples (${examples.filter((e) => e.saved).length} with saved runs) → ${out}`);
