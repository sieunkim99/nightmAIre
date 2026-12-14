// 꿈 제작소 방 목록 (Notion「꿈 제작소 v2 설계안 (1124)」 2장 플로우).
// minutes는 설계안의 추정치. collects는 그 방에서 material에 채우는 필드.
export const ROOMS = [
  { id: "lobby", no: 0, name: "로비", minutes: 3, collects: ["director"], blurb: "제작소 지도와 시연 20초, 역할 안내" },
  { id: "vault", no: 1, name: "기억 보관소", minutes: 3, collects: ["source", "service"], blurb: "필름 캔 선반에서 찍을 기억 고르기" },
  { id: "field", no: 2, name: "취재실", minutes: 6, collects: ["before", "chat", "applied", "after", "details"], blurb: "4컷 스토리보드로 실제 일을 다시 그려 보기" },
  { id: "interview", no: 3, name: "인터뷰 부스", minutes: 4, collects: ["liked", "feeling", "feelingIntensity", "worry"], blurb: "감독 인터뷰, 자유 입력" },
  { id: "multiverse", no: 4, name: "멀티버스실", minutes: 5, collects: ["wheel"], blurb: "그게 계속되면? 모두가 그러면?" },
  { id: "bedroom", no: 5, name: "침실 세트", minutes: 3, collects: ["bedside", "pillowNote", "spooky"], blurb: "머리맡 물건, 베개 밑 쪽지, 조명" },
  { id: "screening", no: 6, name: "상영관", minutes: 4, collects: [], blurb: "악몽 6장면 상영, 두 문 선택" },
  { id: "edit", no: 7, name: "편집실", minutes: 6, collects: ["afterDream"], blurb: "말이 돼요? 다시 찍기, 카드 남기기" },
];

export const roomById = Object.fromEntries(ROOMS.map((r) => [r.id, r]));
