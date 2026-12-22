// 웹앱 상태의 모양과 날짜 계산. 기록은 서버에 저장된다 (studyApi.js). 부모와 아이는 각자 링크로 따로 쓴다.
// 사진은 저장하지 않고 "첨부했음"만 남긴다 (IRB·저장 조항 확정 전).
// 꿈은 하루에 하나 이상이다. dreams: [{ id, day, input, ingredients, photo, status, sentAt, nightmare, whatIf }]
//   status: brewing(만드는 중) → arrived(도착, 안 읽음) → shelved(돌아보기 카드까지 쓰고 꽂음)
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
  // 시작 날짜가 아직 안 왔으면(연구자가 앞날로 넣어 둠) 1일째로 본다
  return Math.max(1, Math.round((now - start) / 864e5) + 1 + (st.dayShift || 0));
}

// 서버에서 다시 읽은 꿈들을 화면의 꿈들에 합친다. 악몽·상태는 서버가 정하고, 아직 저장 전인 내 변경(읽음, 돌아보기 카드)은 지킨다.
export function mergeDreams(local = [], server = []) {
  const out = local.map((d) => {
    const s = server.find((x) => x.id === d.id);
    if (!s) return d;
    const keepMine = d.status === "shelved" && s.status === "arrived";
    return { ...s, whatIf: d.whatIf || s.whatIf, ...(d.picked || s.picked ? { picked: true } : {}), status: keepMine ? "shelved" : s.status };
  });
  for (const s of server) if (!local.some((d) => d.id === s.id)) out.push(s);
  return out;
}
// 꿈 개수에 세는 상태 (못 만든 꿈은 세지 않는다)
export const isDream = (d) => d.status === "brewing" || d.status === "arrived" || d.status === "shelved";

// 책 색 = 그 꿈을 같이 만든 조수의 색. 같은 조수와 만든 책끼리는 밝기만 조금씩 다르다(책장이 단조롭지 않게).
// 조수 캐릭터 색보다 조금 짙다: 책 색 위에 흰 글씨(단추, 표지 제목)를 올리기 때문.
const BOOK_COLORS = {
  owl: ["#7566b8", "#8677c6", "#6558a6"],
  cat: ["#c9785a", "#d48a6c", "#b5684c"],
  lamp: ["#b8923a", "#c6a24c", "#a37f2e"],
};
export function spineOf(dreams, k) {
  const shades = BOOK_COLORS[dreams[k]?.assistant] || BOOK_COLORS.owl;
  const nth = dreams.slice(0, k).filter((d) => d.assistant === dreams[k]?.assistant).length;
  return shades[nth % shades.length];
}
