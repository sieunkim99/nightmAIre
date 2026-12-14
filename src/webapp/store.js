// 웹앱 상태의 모양과 날짜 계산. 기록은 서버에 저장된다 (studyApi.js). 부모와 아이는 각자 링크로 따로 쓴다.
// 사진은 저장하지 않고 "첨부했음"만 남긴다 (IRB·저장 조항 확정 전).
// 꿈은 하루에 하나 이상이다. dreams: [{ id, day, input, ingredients, photo, status, sentAt, nightmare, whatIf }]
//   status: brewing(만드는 중) → arrived(도착, 안 읽음) → shelved(What if 카드까지 쓰고 꽂음)
//           못 만든 꿈: failed(다시 보낼 수 있음) · held(만들지 않음) · thin(재료 부족). 서버가 정한다 (server/dreamJobs.mjs)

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

// 서버에서 다시 읽은 꿈들을 화면의 꿈들에 합친다. 악몽·상태는 서버가 정하고, 아직 저장 전인 내 변경(읽음, What if)은 지킨다.
export function mergeDreams(local = [], server = []) {
  const out = local.map((d) => {
    const s = server.find((x) => x.id === d.id);
    if (!s) return d;
    const keepMine = d.status === "shelved" && s.status === "arrived";
    return { ...s, whatIf: d.whatIf || s.whatIf, status: keepMine ? "shelved" : s.status };
  });
  for (const s of server) if (!local.some((d) => d.id === s.id)) out.push(s);
  return out;
}
// 꿈 개수에 세는 상태 (못 만든 꿈은 세지 않는다)
export const isDream = (d) => d.status === "brewing" || d.status === "arrived" || d.status === "shelved";

export const SPINES = ["#7d6bb8", "#c9785a", "#5f8f7a", "#c9a24a", "#6b84b8", "#b86b8c", "#8c7a5f"];
