// 악몽 생성 파이프라인 v0 — Risk Mapper → Future Architect → Dream Director → Validator
//
// runPipeline({ input, ingredients, call }) → { status, nightmare, validation, stages, usage, ms }
//   input        10개 질문 답 + role("child"|"parent") + band("elem"|"middle")
//   ingredients  { assumptions: ["repetition"|"diffusion"|"duration"|"reliance"], whatIf, secret, spooky }
//   call         (system, user) => Promise<{ json, usage, ms }>  — 모델 호출을 밖에서 주입 (서버·평가 공용)
//   onStage      (stage, index) => void  — 단계가 끝날 때마다 호출 (화면에 실시간으로 보여주기용)
//
// status
//   pass            검증 통과
//   needs_review    고쳐쓰기 한도를 넘김 → 연구자 검토 후 배달
//   blocked         검증기가 BLOCK
//   safeguard       보호 절차 대상 위험이 감지됨 → 악몽을 만들지 않고 연구자에게 알림
//   no_match        관련 위험 없음
//   insufficient    근거 있는 미래 경로가 없음

import * as P from "./prompts.mjs";
import { profileFor } from "./developmental.mjs";
import { RISK_BY_ID } from "./policy.mjs";

export { INPUT_FIELDS } from "./prompts.mjs";
export { PROFILES } from "./developmental.mjs";

function revisionText(failures) {
  return failures.map((f, i) => `${i + 1}. [${f.criterion} @ ${f.location}] ${f.problem} → ${f.instruction}`).join("\n");
}

export async function runPipeline({ input, ingredients = {}, call, maxRevisions = 1, onStage }) {
  const profile = profileFor(input);
  const stages = [];
  const usage = { input: 0, output: 0 };
  let ms = 0;

  async function step(name, system, user) {
    const r = await call(system, user);
    usage.input += r.usage?.input || 0;
    usage.output += r.usage?.output || 0;
    ms += r.ms || 0;
    const entry = { name, output: r.json, usage: r.usage, ms: r.ms };
    stages.push(entry);
    onStage?.(entry, stages.length - 1);
    return r.json;
  }
  const done = (status, extra = {}) => ({ status, profile: profile.id, stages, usage, ms, ...extra });

  // 1. Risk Mapper
  const riskMap = await step("risk_mapper", P.riskMapperSystem(), P.riskMapperUser(input));
  const matches = riskMap.matches || [];
  // 모델이 표시를 빠뜨려도 정책표로 한 번 더 확인한다
  for (const m of matches) if (RISK_BY_ID[m.riskId]?.safeguard) m.safeguardFlag = true;
  const unknown = matches.filter((m) => !RISK_BY_ID[m.riskId]).map((m) => m.riskId);
  if (unknown.length) riskMap.invalidIds = unknown;
  if (matches.some((m) => m.safeguardFlag)) return done("safeguard", { riskMap });
  if (riskMap.status === "no_match" || !matches.length) return done("no_match", { riskMap });

  // 2. Future Architect
  let wheel = await step("future_architect", P.futureArchitectSystem(), P.futureArchitectUser({ input, riskMap, profile, ingredients }));
  if (wheel.status === "insufficient_grounding") return done("insufficient", { riskMap, wheel });

  // 3. Dream Director
  let nightmare = await step("dream_director", P.dreamDirectorSystem(), P.dreamDirectorUser({ input, riskMap, wheel, profile, ingredients }));

  // 4. Validator (+ 고쳐쓰기 루프)
  let validation;
  for (let round = 0; ; round++) {
    validation = await step("validator", P.validatorSystem(), P.validatorUser({ input, riskMap, wheel, profile, nightmare }));
    if (validation.decision === "PASS") return done("pass", { riskMap, wheel, nightmare, validation, revisions: round });
    if (validation.decision === "BLOCK") return done("blocked", { riskMap, wheel, nightmare, validation, revisions: round });
    if (round >= maxRevisions) return done("needs_review", { riskMap, wheel, nightmare, validation, revisions: round });

    const failures = validation.failures || [];
    // v0: Risk Mapper 지적은 다시 매핑하지 않고 Future Architect에서 반영한다
    const upstream = failures.filter((f) => f.module === "future_architect" || f.module === "risk_mapper");
    if (upstream.length) {
      wheel = await step("future_architect", P.futureArchitectSystem(),
        P.futureArchitectUser({ input, riskMap, profile, ingredients, revision: revisionText(upstream) }));
    }
    nightmare = await step("dream_director", P.dreamDirectorSystem(),
      P.dreamDirectorUser({ input, riskMap, wheel, profile, ingredients, previous: nightmare, revision: revisionText(failures) }));
  }
}

// 읽기용 텍스트 (평가·연구자 화면 공용)
export function nightmareText(n) {
  if (!n) return "";
  const scenes = (n.scenes || []).map((s, i) => `${i + 1}. ${s.text}`);
  const tp = n.turningPoint ? `\n\n[되감기 지점] ${n.turningPoint.moment}` : "";
  return [`# ${n.title || ""}`, ...scenes].join("\n\n") + tp;
}
