// 웹앱(?app) 데모용 악몽 — 평가에서 저장한 결과 중 마지막 꿈 연출(dream_director) 출력만 뽑아
// src/webapp/demoDreams.json으로 저장한다. 실제 생성을 붙이기 전까지 "꿈 도착"을 비용 없이 재현하는 용도.
//   node scripts/build-webapp-demo.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { examples } = JSON.parse(fs.readFileSync(path.join(root, "server/pipeline/data/examples.json"), "utf8"));
const dreams = examples
  .filter((e) => e.saved)
  .map((e) => {
    const dd = e.saved.stages.filter((s) => s.name === "dream_director").at(-1)?.output;
    if (!dd) return null;
    const { title, premise, rule, scenes, turningPoint, reflectionQuestion } = dd;
    return { id: e.id, role: e.role, title, premise, rule, scenes: scenes.map(({ beat, text, image }) => ({ beat, text, image })), turningPoint, reflectionQuestion };
  })
  .filter(Boolean);
const out = path.join(root, "src/webapp/demoDreams.json");
fs.writeFileSync(out, JSON.stringify(dreams, null, 1));
console.log(`wrote ${dreams.length} demo dreams (${dreams.filter((d) => d.role === "parent").length} parent) → ${out}`);
