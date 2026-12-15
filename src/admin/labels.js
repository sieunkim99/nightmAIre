// 대시보드에 쓰는 말과 배지 색. 색은 Badge 변형 이름으로만 정한다 (ui/badge.jsx):
//   secondary = 정상적으로 끝난 것, outline = 진행 중·중립, warning = 연구자가 확인할 것, destructive = 실패·만들지 않음, default = 강조
export const linkOf = (code) => `${location.origin}/?c=${code}`;
export const fmtTime = (t) => (t ? new Date(t).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "");

export const ROLE = { child: "아이", parent: "보호자" };

export const STATUS = {
  brewing: ["만드는 중", "outline"],
  choosing: ["미래 선택 대기", "outline"],
  skipped: ["참여자 건너뜀", "secondary"],
  arrived: ["도착 (안 읽음)", "outline"],
  shelved: ["읽고 답함", "secondary"],
  failed: ["실패", "destructive"],
  held: ["만들지 않음", "destructive"],
  thin: ["재료 부족", "warning"],
};

// 파이프라인 결과 (server/pipeline/index.mjs의 status)
export const RESULT = {
  pass: ["검증 통과", "secondary"],
  awaiting_selection: ["미래 선택 대기", "outline"],
  reselect: ["미래 다시 선택", "warning"],
  needs_review: ["검증 미통과 (배달 보류)", "warning"],
  blocked: ["검증기 BLOCK", "destructive"],
  safeguard: ["안전 검토 대상", "destructive"],
  no_match: ["관련 위험 없음", "warning"],
  insufficient: ["근거 부족", "warning"],
  demo: ["데모 꿈", "outline"],
  error: ["오류", "destructive"],
};

export const Q = {
  context: "상황", source: "출처", purpose: "목적", motivation: "이유", interaction: "주고받은 말",
  outcome: "그 뒤", emotion: "감정", benefit: "좋았던 점", concern: "걱정", imagination: "상상",
};

export const RELATIONS = ["엄마", "아빠", "할머니", "할아버지", "이모", "삼촌"];

// 연구자가 봐야 하는 꿈: 만들지 않은 꿈, 실패, 검증을 통과하지 못하고 배달된 꿈
export const needsLook = (d) => d.status === "held" || d.status === "failed" || d.gen?.result === "needs_review";
