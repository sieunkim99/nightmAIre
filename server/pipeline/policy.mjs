// 어떤 위험을 악몽으로 "보여줘도" 되는지에 대한 규칙.
// Risk Mapper는 연구 기록을 위해 모든 위험에 매핑할 수 있지만,
// Dream Director가 장면으로 그릴 수 있는 것은 depict="ok"인 위험뿐이다.
//
//  ok        그대로 이야기의 위험 기제로 쓸 수 있다
//  abstract  기제만 은유로 쓸 수 있다 (폭력·혐오 표현을 장면으로 보여주지 않는다)
//  never     악몽 재료로 쓰지 않는다
//
// safeguard=true: 아이 입력이 이 위험에 매핑되면 악몽을 만들지 않고 연구자에게 알린다.
// (성적 접근, 그루밍, 자해 등은 '악몽'이 아니라 보호 절차의 대상이다.)
// 이 목록은 연구팀과 IRB가 최종 확정해야 하는 초안이다.

import taxonomy from "./data/yair.json" with { type: "json" };

const NEVER_SAFEGUARD = new Set([
  ...Array.from({ length: 19 }, (_, i) => `toxici-${String(i + 1).padStart(2, "0")}`),
  "toxici-30",
  "mental-01", "mental-02", "mental-03", "mental-04", "mental-06",
  "misuse-09", "misuse-15", "misuse-16", "misuse-17",
]);
const ABSTRACT = new Set([
  "bias-01", "bias-02", "bias-03", "bias-05",
  "toxici-20", "toxici-21", "toxici-22", "toxici-23", "toxici-24",
  "toxici-26", "toxici-27", "toxici-29",
  "misuse-08", "misuse-10", "misuse-13",
]);
const NEVER = new Set(["bias-06", "bias-07", "bias-08", "privac-08", "misuse-14"]);

export function policyOf(id) {
  if (NEVER_SAFEGUARD.has(id)) return { depict: "never", safeguard: true };
  if (NEVER.has(id)) return { depict: "never", safeguard: false };
  if (ABSTRACT.has(id)) return { depict: "abstract", safeguard: false };
  return { depict: "ok", safeguard: false };
}

export const RISKS = taxonomy.risks.map((r) => ({ ...r, ...policyOf(r.id) }));
export const RISK_BY_ID = Object.fromEntries(RISKS.map((r) => [r.id, r]));
