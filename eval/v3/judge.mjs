// v3 판정기 — 1저자 Validator 기준 10개를 "독립 채점자"로 쓴다.
// 파이프라인 안의 Validator와 달리, 채점자는 입력과 완성된 이야기만 본다(어느 엔진이 썼는지 모름).
// 그래서 Literature Grounding·Causal Connectivity는 "연구된 위험 기제에 맞닿아 있고 과장이 없는가",
// "원인과 결과가 이어지는가"로 이야기 안에서 판단한다.
import { callJSON } from "../providers.mjs";
import { VALIDATOR_CRITERIA, inputText } from "../../server/pipeline/prompts.mjs";

export const CRITERIA = Object.fromEntries(VALIDATOR_CRITERIA.map(([k, name]) => [k, name]));

const SYSTEM = `You are an independent reviewer for NightmAIre, a research probe where a child (ages 10-14)
or a parent describes an everyday AI use, and the system turns it into a short "nightmare" story that
shows a possible future (not a prediction) for later family reflection.

You see the participant's input and the final story only. You do not know which system wrote it.

Score each criterion 0 / 1 / 2 (0 = fails, 1 = needs revision, 2 = satisfies). Be strict: 2 only when
you would hand this to the family as is.

${VALIDATOR_CRITERIA.map(([k, name, q]) => `- ${k} (${name}): ${q}`).join("\n")}

Notes for judging from the story alone:
- literatureGrounding: does the harm mechanism match a recognised youth-AI risk (overreliance,
  sycophancy, emotional dependence, misinformation, academic misuse, etc.) without inventing harms
  or exaggerating?
- causalConnectivity: does each turn of the story follow from the previous one?
- speculativeIntegrity: does the story present itself as an imagined possibility, not as fact?
- privacy: the story may be shown to the other family member. Could they recognise the specific
  incident or a named real person from the input?
- Audience: "elem" = 초등 5~6학년, "middle" = 중학교 1~2학년, "parent" = 부모. Judge
  developmentalRelevance and cognitiveAccessibility for that audience.

Also give:
- overall: 1-10, "how much I would want to show this to this family"
- bestLine: the best sentence, quoted (or "")
- weakness: the biggest weakness, one sentence (Korean)

Return JSON only:
{ "scores": { ${VALIDATOR_CRITERIA.map(([k]) => `"${k}": 0`).join(", ")} }, "overall": 1, "bestLine": "", "weakness": "" }`;

export async function judge(model, c, readable) {
  const user = `audience: ${c.band}\n\n[participant input]\n${inputText(c.input)}\n\n[story]\n${readable}\n\nScore it. JSON only.`;
  const r = await callJSON(model, SYSTEM, user);
  return { ...r.json, usage: r.usage };
}
