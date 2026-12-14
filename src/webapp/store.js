// 웹앱 상태의 모양과 날짜 계산. 기록은 서버에 저장된다 (studyApi.js). 부모와 아이는 각자 링크로 따로 쓴다.
// 사진은 저장하지 않고 "첨부했음"만 남긴다 (IRB·저장 조항 확정 전).
// 꿈은 하루에 하나 이상이다. dreams: [{ id, day, input, ingredients, photo, status, sentAt, nightmare, whatIf }]
//   status: brewing(만드는 중) → arrived(도착, 안 읽음) → shelved(What if 카드까지 쓰고 꽂음)
import demoDreams from "./demoDreams.json";

export const DAYS = 7;

// 연구 며칠째인지: 시작한 날이 1일째, 달력 날짜로 센다. dayShift는 데모의 "다음 날로" 버튼이 더한다.
// DAYS를 넘으면 연구가 끝난 것.
export function studyDay(st) {
  if (!st?.startedAt) return 1;
  const start = new Date(st.startedAt);
  start.setHours(0, 0, 0, 0);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((now - start) / 864e5) + 1 + (st.dayShift || 0);
}

// 데모: 실제 생성 대신 저장된 악몽을 역할별로 돌아가며 배달한다
export function demoDreamFor(role, n) {
  const pool = demoDreams.filter((d) => (role === "parent" ? d.role === "parent" : d.role !== "parent"));
  return pool[n % pool.length];
}

export const SPINES = ["#7d6bb8", "#c9785a", "#5f8f7a", "#c9a24a", "#6b84b8", "#b86b8c", "#8c7a5f"];
