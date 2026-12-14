// 발달 프로필 — Future Architect와 Dream Director가 위험의 표현, 인과 복잡도,
// 시간·사회 범위를 조정할 때 쓰는 기준. 나이만으로 능력을 진단하지 않는다(1저자 원칙).
// 근거: 구체적 조작기 → 형식적 조작기 전환(만 11~12세 전후, Piaget)과 초기 청소년기의
// 자율성·또래 중요도 증가에 대한 일반적인 발달심리 지식. 연구팀 검토가 필요한 초안이다.

export const PROFILES = {
  elem: {
    id: "elem",
    label: "초등 5~6학년 (만 10~12세)",
    audience: "child",
    relevance: "숙제와 배움, 단짝·모둠 친구 관계, 가족과의 약속, 좋아하는 것(그림·게임·영상)",
    causalDepth: "원인 → 결과를 두 단계까지. 한 장면에 변화 하나. 추상적인 결과는 반드시 보이는 행동이나 물건으로",
    temporalScope: "며칠 ~ 다음 학기. '어른이 되면'처럼 먼 미래는 쓰지 않는다",
    socialScope: "나, 짝꿍, 우리 반, 우리 집",
    language: "초등 5학년이 혼자 소리 내어 읽기 쉬운 말. 한 문장 30자 안팎. 한자어·외래어 최소화",
    fear: "낯섦과 조용히 사라지는 것에서 오는 무서움까지. 위협·추격·괴물 없음",
  },
  middle: {
    id: "middle",
    label: "중학교 1~2학년 (만 12~14세)",
    audience: "child",
    relevance: "성적과 평가, 또래 안에서의 평판과 소속, 자기 정체성(나는 어떤 사람인가), 부모로부터의 자율",
    causalDepth: "세 단계 인과까지 가능. 여러 사람에게 퍼지는 결과(확산)도 다룰 수 있다. 대신 각 단계가 장면으로 보여야 한다",
    temporalScope: "다음 학기 ~ 몇 년 뒤(고등학생이 되었을 때)",
    socialScope: "나, 친구 무리, 반과 학교, 온라인 커뮤니티",
    language: "중학생이 유치하다고 느끼지 않는 담백한 말. 반말 서술 가능. 의성어·과한 귀여움 줄이기",
    fear: "불안과 긴장은 허용하되 폭력·수치심·절망은 없음",
  },
  parent: {
    id: "parent",
    label: "부모",
    audience: "parent",
    relevance: "아이의 배움, 관계, 정서, 자율성 — 부모가 걱정하거나 기대하는 것",
    causalDepth: "세 단계 인과와 사회적 확산까지 가능",
    temporalScope: "몇 년 뒤 ~ 아이가 어른이 되었을 때",
    socialScope: "가족, 학교, 사회",
    language: "성인 독자용 담백한 문장. 이야기체",
    fear: "불안을 과장하지 않는다. 부모를 탓하거나 겁주지 않는다. 아이도 나중에 읽으므로 아이를 실패한 사람으로 그리지 않는다",
  },
};

export function profileFor({ role, band }) {
  if (role === "parent") return PROFILES.parent;
  return PROFILES[band] || PROFILES.elem;
}
