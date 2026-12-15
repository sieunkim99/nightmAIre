// 악몽 생성 파이프라인 v0 — Risk Mapper → Future Architect → Dream Director → Validator
//
// runPipeline({ input, ingredients, call }) → { status, nightmare, validation, stages, usage, ms }
//   input        10개 질문 답 + role("child"|"parent") + band("elem"|"middle")
//   ingredients  { timeHorizon: "soon"|"next_year"|"grown_up", socialScope: "self"|"close"|"community", secret, spooky }
//                Legacy/research callers may still supply assumptions and whatIf.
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
import { exploreFutures, completeFutures } from "./futures.mjs";
export { exploreFutures, completeFutures };
import { profileFor } from "./developmental.mjs";
import { RISK_BY_ID } from "./policy.mjs";

export { INPUT_FIELDS } from "./prompts.mjs";
export { PROFILES } from "./developmental.mjs";

// Research-only batch wrapper: autoSelect must be explicitly enabled for non-participant evaluations.
export async function runPipeline({input,ingredients={},call,maxRevisions=1,onStage,autoSelect=false}) {
  const exploration=await exploreFutures({input,ingredients,call,onStage});
  if(exploration.status!=="awaiting_selection"||!autoSelect)return exploration;
  const c=exploration.candidates[0];
  return completeFutures({input,ingredients,exploration,selection:{candidateId:c.id},call,maxRevisions,onStage});
}

// 읽기용 텍스트 (평가·연구자 화면 공용)
export function nightmareText(n) {
  if (!n) return "";
  const scenes = (n.scenes || []).map((s, i) => `${i + 1}. ${s.text}`);
  const tp = n.turningPoint ? `\n\n[되감기 지점] ${n.turningPoint.moment}` : "";
  return [`# ${n.title || ""}`, ...scenes].join("\n\n") + tp;
}
