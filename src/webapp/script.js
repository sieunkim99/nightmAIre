// 웹앱 대화 대본. 조수가 1저자 파이프라인의 10개 입력(INPUT_FIELDS와 같은 key)을
// 한 줄씩 묻고, 마지막에 꿈 재료(비밀 재료·으스스함)를 받는다. 정해진 대본이라 API 비용이 없다.
//   key       파이프라인 input 필드 (ingredient.* 는 ingredients로 감)
//   say       조수 말풍선 (여러 줄 가능)
//   chips     빠른 답 (누르면 입력칸에 들어감, 고쳐 쓸 수 있음)
//   optional  "넘어가기" 허용
//   photo     사진 첨부 버튼을 같이 보여줌

export const ASSISTANTS = [
  { id: "owl", name: "부엉", with: "부엉과", kind: "밤 부엉이", color: "#8a7bd1", line: "밤새 깨어 있는 게 내 특기야." },
  { id: "cat", name: "모모", with: "모모와", kind: "꿈 고양이", color: "#e39b6b", line: "나는 꿈과 꿈 사이를 걸어 다녀." },
  { id: "lamp", name: "꼬마등", with: "꼬마등과", kind: "머리맡 램프", color: "#e8c25a", line: "어두운 꿈도 내가 비춰 줄게." },
];

const CHILD = [
  { key: "context", say: ["오늘 AI를 쓰거나, 누가 쓰는 걸 본 적 있어?", "어떤 상황이었는지 들려줘."], chips: ["숙제할 때", "궁금한 게 있을 때", "친구 일로", "심심해서", "다른 사람이 쓰는 걸 봤어"], photo: true },
  { key: "source", say: ["그건 네가 직접 한 일이야? 아니면 보거나 들은 일? 상상한 일이어도 괜찮아."], chips: ["내가 직접 했어", "보거나 들었어", "상상한 일이야"], choiceOnly: true },
  { key: "purpose", say: ["AI로 무엇을 하고 싶었어?"] },
  { key: "motivation", say: ["다른 방법도 있었을 텐데, 왜 AI한테 물어봤어?"], chips: ["빨라서", "물어볼 사람이 없어서", "다른 사람한테 말하기 싫어서", "그냥"] },
  { key: "interaction", say: ["AI한테 뭐라고 부탁했어? AI는 뭐라고 해 줬어?"] },
  { key: "outcome", say: ["AI 답을 듣고 나서 어떻게 했어?"] },
  { key: "benefit", say: ["좋았던 점이나 편했던 점도 있었어?"], chips: ["빨리 끝났어", "내 편이 돼 줬어", "몰랐던 걸 알게 됐어", "재밌었어"] },
  { key: "emotion", say: ["그때 기분이 어땠어? 왜 그런 기분이 들었어?"], chips: ["좋았어", "안심됐어", "신났어", "그냥 그랬어", "찝찝했어", "불안했어"] },
  { key: "concern", say: ["혹시 조금이라도 찝찝하거나 걱정되는 부분도 있었어?", "아주 작은 거라도 좋은 꿈 재료가 돼."], chips: ["없었어", "AI 말이 맞는지 모르겠어", "들킬까 봐", "내가 안 한 것 같아서"], optional: true },
  { key: "imagination", say: ["마지막 질문! 이런 일이 계속되면 어떤 일이 생길 것 같아?"], optional: true },
  { key: "ingredient.secret", say: ["재료 수첩이 거의 다 찼어.", "꿈에 꼭 데려가고 싶은 물건 하나만 골라 줄래?"], chips: ["도장", "안경", "연필", "열쇠", "시계", "우산"], optional: true },
  { key: "ingredient.spooky", say: ["꿈은 얼마나 으스스했으면 좋겠어?"], chips: ["조금만", "꽤 으스스하게"], choiceOnly: true },
];

const PARENT = [
  { key: "context", say: ["안녕하세요. 오늘은 아이가 AI를 쓰는 모습을 떠올려 볼게요.", "아이가 생활 속 어떤 상황에서 AI를 사용한다고 생각하세요?"], chips: ["숙제·공부", "궁금한 게 있을 때", "친구 관계", "놀이·심심할 때", "잘 모르겠어요"], photo: true },
  { key: "source", say: ["직접 보셨나요, 아이에게 들으셨나요, 아니면 짐작이신가요?", "짐작이어도 좋은 재료예요."], chips: ["직접 봤어요", "아이에게 들었어요", "짐작이에요"], choiceOnly: true },
  { key: "purpose", say: ["아이가 무엇을 위해 AI를 사용한다고 생각하세요?"] },
  { key: "motivation", say: ["다른 방법 대신 AI를 쓰는 이유는 무엇이라고 생각하세요?"], chips: ["빨라서", "물어볼 사람이 없어서", "편해서", "잘 모르겠어요"] },
  { key: "interaction", say: ["아이가 AI에게 무엇을 부탁한다고 생각하세요?"] },
  { key: "outcome", say: ["아이가 AI의 답을 어떻게 활용한다고 생각하세요?"] },
  { key: "benefit", say: ["아이에게 어떤 도움이 된다고 생각하세요?"] },
  { key: "emotion", say: ["아이의 이런 AI 사용을 생각하면 어떤 감정이 드세요? 왜 그런가요?"], chips: ["든든해요", "편리해요", "조금 불안해요", "걱정돼요", "복잡해요"] },
  { key: "concern", say: ["어떤 부분이 불안하거나 걱정되세요?"], optional: true },
  { key: "imagination", say: ["이런 AI 사용이 계속된다면 어떤 일이 생길 수 있을까요?"], optional: true },
  { key: "ingredient.secret", say: ["꿈에 등장했으면 하는 물건이 있으면 하나 골라 주세요."], chips: ["안경", "시계", "열쇠", "공책", "등불"], optional: true },
  { key: "ingredient.spooky", say: ["꿈의 분위기는 어느 정도가 좋을까요?"], chips: ["잔잔하게", "조금 으스스하게"], choiceOnly: true },
];

export const SCRIPT = { child: CHILD, parent: PARENT };

const ACKS = {
  child: ["오, 좋은 재료다!", "수첩에 적었어.", "그렇구나.", "응응, 계속 들려줘.", "이건 꿈에 꼭 넣어야겠다."],
  parent: ["적어 둘게요.", "고맙습니다.", "좋은 재료예요.", "그렇군요."],
};
export const ack = (role, i) => ACKS[role][i % ACKS[role].length];

export const OUTRO = {
  child: ["재료 수첩이 꽉 찼어!", "꿈 공장에 보낼게. 내일 책장에 동화책 한 권으로 도착할 거야.", "잘 자!"],
  parent: ["재료를 모두 모았어요.", "꿈 공장에서 이야기를 만들어, 내일 책장에 동화책으로 도착해요."],
};

// 아이 나이 → 피아제 단계 (팀 결정 2026-12: 구체적 조작기 7~11 / 형식적 조작기 11~12 이후)
export function bandForAge(age) {
  return Number(age) >= 12 ? "formal" : "concrete";
}
