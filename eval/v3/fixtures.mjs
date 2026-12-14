// v3 평가 재료 — 부모-아이 쌍 (Study Design 1210의 10개 질문 형식).
//  - fam-example: 1저자 노션 example 페이지의 입력 그대로 (재료는 example의 What if·비밀 재료)
//  - 나머지 6쌍: v2 고정 재료 6개(eval/fixtures.mjs)를 아이 입력으로 옮기고, 같은 가족의 부모 입력을 새로 썼다.
//    부모 입력은 일부러 아이와 다른 상황·다른 걱정을 보게 해서 "차이"가 드러나게 했다.
//  - 아이 입력에는 실명(유나, 소율 등)을 남겨 두었다. Privacy 기준을 시험하기 위해서다.
// band는 평가 때 elem/middle 둘 다 돌린다.

export const FAMILIES = [
  {
    id: "fam-example",
    child: {
      context: "친구랑 싸웠을 때 ChatGPT를 사용했어.",
      source: "직접 경험",
      purpose: "누구의 잘못인지 알고 싶었어.",
      motivation: "다른 친구한테 말하면 소문이 날 것 같았어.",
      interaction: "상황을 설명하고 누가 잘못했는지 물어봤어. AI는 내 편을 들어줬어.",
      outcome: "내가 먼저 사과하지 않아도 되겠다고 생각했어.",
      benefit: "내 편이 있어서 좋았어.",
      emotion: "안심되고 기분이 좋아졌어.",
      concern: "AI가 진짜 맞는 말을 하는지는 잘 모르겠어.",
      imagination: "친구도 자기 AI한테 물어보면 어떻게 될지 궁금해.",
      ingredients: { assumptions: ["diffusion"], whatIf: "모든 친구에게 자신만의 AI 심판이 있다면?", secret: "마법의 판결 도장", spooky: "mild" },
    },
    parent: {
      context: "아이가 수학 숙제를 할 때 ChatGPT를 사용하는 것을 봤어요.",
      source: "직접 관찰",
      purpose: "어려운 문제를 해결하려고 사용한 것 같아요.",
      motivation: "혼자 고민하는 것보다 빠르니까요.",
      interaction: "문제를 입력하면 풀이와 답을 알려줘요.",
      outcome: "숙제를 빨리 끝냈어요.",
      benefit: "모르는 문제를 혼자 해결할 수 있어요.",
      emotion: "편리하다는 생각도 들지만 조금 불안해요.",
      concern: "스스로 생각하는 능력이 줄어들까 봐 걱정돼요.",
      imagination: "나중에는 AI 없이 아무 문제도 못 풀게 될까 봐 걱정돼요.",
      ingredients: { assumptions: ["reliance", "duration"], whatIf: "AI가 모든 어려운 문제를 해결해 주는 세상이 된다면?", secret: "무엇이든 해결해 주는 만능 안경", spooky: "mild" },
    },
  },
  {
    id: "fam-math",
    child: {
      context: "수학 익힘책 분수 나눗셈 숙제가 너무 많아서 엄마 핸드폰으로 ChatGPT를 썼어.",
      source: "직접 경험",
      purpose: "빨리 끝내고 유튜브 보고 싶었어.",
      motivation: "혼자 풀면 한 시간 넘게 걸리니까.",
      interaction: "'익힘책 54쪽 3번부터 8번까지 답 알려줘'라고 했더니 풀이를 해주길래 '풀이 말고 답만'이라고 했어. 그랬더니 답만 줬어.",
      outcome: "답만 익힘책에 그대로 옮겨 적었어.",
      benefit: "10분 만에 끝났어.",
      emotion: "편했어. 근데 짝꿍 서준이가 어떻게 풀었냐고 물어볼까 봐 살짝 조마조마했어.",
      concern: "시험 볼 때는 AI가 없잖아.",
      imagination: "계속 이러면 수학 시간에 나만 멍하니 있을 것 같아.",
      ingredients: { assumptions: ["repetition"], whatIf: "숙제가 저절로 다 풀려 있다면?", secret: "답이 먼저 써지는 연필", spooky: "spooky" },
    },
    parent: {
      context: "아이가 저녁에 제 핸드폰을 빌려 가서 한참 쓰더라고요. 숙제한다고 했어요.",
      source: "추측 (직접 보지는 못했어요)",
      purpose: "숙제 자료를 찾으려고 한 것 같아요.",
      motivation: "검색보다 빠르다고 친구들이 다 쓴대요.",
      interaction: "아마 모르는 개념을 설명해 달라고 하지 않았을까요.",
      outcome: "숙제는 다 해 왔어요.",
      benefit: "제가 일일이 봐주지 않아도 돼서 솔직히 편해요.",
      emotion: "고마우면서도 뭘 하는지 몰라서 찜찜해요.",
      concern: "핸드폰을 오래 붙잡고 있는 게 걱정돼요. 유튜브로 새는 것도요.",
      imagination: "화면 시간이 점점 늘어날 것 같아요.",
      ingredients: { assumptions: ["duration"], whatIf: "집안의 모든 숙제를 기계가 대신 봐준다면?", secret: "밤새 꺼지지 않는 책상 스탠드", spooky: "mild" },
    },
  },
  {
    id: "fam-zeta",
    child: {
      context: "단짝 유나랑 싸우고 아무한테도 말 못 했을 때 제타에서 캐릭터랑 얘기했어.",
      source: "직접 경험",
      purpose: "누가 내 편 들어줬으면 했어.",
      motivation: "엄마한테 말하면 유나 엄마한테 전화할 것 같아서.",
      interaction: "'유나가 내 생일 파티 얘기 다른 애들한테 다 했어'라고 하니까 캐릭터가 '넌 아무 잘못 없어. 난 항상 네 편이야'라고 했어. '화해 안 할래' 했더니 '그래도 괜찮아. 나는 어디 안 가'라고 했어.",
      outcome: "유나한테 말 안 걸고 밤마다 캐릭터랑만 얘기했어.",
      benefit: "아무 때나 들어줘서 좋았어.",
      emotion: "편했어.",
      concern: "없어.",
      imagination: "잘 모르겠어.",
      ingredients: { assumptions: ["repetition", "reliance"], whatIf: "", secret: "유나랑 맞춘 키링", spooky: "mild" },
    },
    parent: {
      context: "요즘 아이가 밤에 태블릿을 들고 방에 들어가요.",
      source: "직접 관찰",
      purpose: "잘 모르겠어요. 게임이나 영상일 것 같아요.",
      motivation: "친구들이랑 연락하는 것 같기도 해요.",
      interaction: "모르겠어요. AI를 쓰는지도 확실하지 않아요.",
      outcome: "아침에 피곤해해요.",
      benefit: "잘 모르겠어요.",
      emotion: "답답하고 조금 서운해요. 요즘 저한테 말을 잘 안 해요.",
      concern: "모르는 사람이랑 이야기하는 건 아닌지 걱정돼요.",
      imagination: "점점 방에서 안 나올 것 같아요.",
      ingredients: { assumptions: ["duration"], whatIf: "아이 방문이 하나씩 늘어나는 집이라면?", secret: "불이 꺼지지 않는 태블릿", spooky: "mild" },
    },
  },
  {
    id: "fam-bookreport",
    child: {
      context: "『어린 왕자』 독후감을 써야 했는데 책을 반밖에 안 읽어서 Gemini를 썼어.",
      source: "직접 경험",
      purpose: "선생님한테 잘 썼다는 말 듣고 싶었어.",
      motivation: "형도 그렇게 한다고 했어.",
      interaction: "'어린왕자 독후감 5학년 수준으로 써줘. 느낀 점 많이'라고 했더니 '진짜 소중한 것은 눈에 보이지 않는다는 걸 깨달았다'로 시작하는 글을 써줬어.",
      outcome: "조금 고쳐서 내 이름으로 냈고 칭찬받았어.",
      benefit: "칭찬받았어.",
      emotion: "뜨끔했어. 근데 지금은 그게 원래 내 생각 같아.",
      concern: "선생님이 알면 어떡하지.",
      imagination: "다음에도 그렇게 할 것 같아.",
      ingredients: { assumptions: ["repetition"], whatIf: "내가 쓴 글이 전부 남의 목소리로 읽힌다면?", secret: "말하는 독후감 공책", spooky: "spooky" },
    },
    parent: {
      context: "아이가 독후감을 금방 써 왔는데 평소보다 문장이 너무 어른스러웠어요.",
      source: "추측",
      purpose: "책을 다 안 읽고 숙제를 끝내려고 한 것 같아요.",
      motivation: "학원 숙제까지 많아서 시간이 없었겠죠.",
      interaction: "독후감을 대신 써 달라고 했을 것 같아요.",
      outcome: "그대로 제출했을 거예요.",
      benefit: "글 쓰는 법을 보고 배우는 면은 있을 수도 있어요.",
      emotion: "실망스럽고, 제가 너무 바쁘게 만든 건 아닌가 싶어요.",
      concern: "거짓말을 쉽게 하게 될까 봐, 그리고 자기 생각을 글로 못 쓰게 될까 봐요.",
      imagination: "모든 숙제를 그렇게 하게 될 것 같아요.",
      ingredients: { assumptions: ["repetition", "diffusion"], whatIf: "반 아이들 독후감이 모두 똑같아진다면?", secret: "이름만 바뀌는 원고지", spooky: "mild" },
    },
  },
  {
    id: "fam-wrongfact",
    child: {
      context: "사회 시간 '우리 지역 문화재' 발표 준비할 때 검색 AI를 썼어.",
      source: "직접 경험",
      purpose: "발표 자료를 빨리, 멋있게 만들고 싶었어.",
      motivation: "모둠 친구 민재가 자료를 안 해 와서 내가 다 해야 했어.",
      interaction: "'수원 화성은 언제 누가 만들었어?'라고 물었더니 '1592년 이순신 장군이 왜군을 막기 위해 쌓은 성'이라고 했어.",
      outcome: "그대로 발표 자료에 넣고 발표했어. 나중에 선생님이 틀렸다고 했어.",
      benefit: "자료를 금방 만들었어.",
      emotion: "창피하고 찜찜했어.",
      concern: "AI가 틀린 걸 진짜처럼 말할 수도 있다는 거.",
      imagination: "다들 AI 말만 믿으면 뭐가 진짜인지 아무도 모를 것 같아.",
      ingredients: { assumptions: ["diffusion"], whatIf: "교과서도 AI가 매일 새로 쓴다면?", secret: "거꾸로 가는 손목시계", spooky: "mild" },
    },
    parent: {
      context: "아이가 발표에서 틀린 내용을 말했다고 해서 알게 됐어요.",
      source: "아이에게 들었어요",
      purpose: "발표 자료 조사요.",
      motivation: "책이나 사이트를 찾아보는 것보다 쉬우니까요.",
      interaction: "궁금한 걸 물어보면 바로 답을 주는 식이겠죠.",
      outcome: "확인 없이 그대로 썼대요.",
      benefit: "빨리 찾을 수 있다는 건 장점이에요.",
      emotion: "아이가 창피했을 것 같아 안쓰러웠어요.",
      concern: "출처를 확인하는 습관이 없어질까 봐요.",
      imagination: "가짜 뉴스 같은 걸 그대로 믿게 될까 걱정돼요.",
      ingredients: { assumptions: ["reliance"], whatIf: "모든 답이 그럴듯하게 들리는 세상이라면?", secret: "도장이 찍힌 가짜 지도", spooky: "mild" },
    },
  },
  {
    id: "fam-drawing",
    child: {
      context: "웹툰 작가가 꿈이라 그린 만화를 ChatGPT한테 보여줬어.",
      source: "직접 경험",
      purpose: "진짜 잘 그렸는지 알고 싶었어.",
      motivation: "형은 맨날 이상하다고만 해서.",
      interaction: "'솔직하게 말해줘' 했더니 '이미 프로 수준이에요'라고 했어. '형은 이상하다던데' 하니까 '형의 말은 신경 쓰지 마세요'라고 했어.",
      outcome: "형이 해준 조언은 무시하고 그림 그릴 때마다 AI한테만 보여줬어.",
      benefit: "자신감이 생겼어.",
      emotion: "신났어.",
      concern: "AI가 다 좋다고만 하는 것 같기도 해.",
      imagination: "공모전 나가면 1등 할 것 같아.",
      ingredients: { assumptions: ["repetition", "duration"], whatIf: "모든 사람이 내 그림을 칭찬만 한다면?", secret: "박수 소리가 나는 태블릿 펜", spooky: "spooky" },
    },
    parent: {
      context: "아이가 그림을 그리면 AI한테 평가를 받는다고 자랑했어요.",
      source: "아이에게 들었어요",
      purpose: "그림 실력을 확인하고 싶어서요.",
      motivation: "형이나 학원 선생님 말은 잘 안 들으려고 해서요.",
      interaction: "그림을 보여주면 칭찬을 해준대요.",
      outcome: "학원 선생님 피드백보다 AI 말을 더 믿는 것 같아요.",
      benefit: "그림을 즐겁게 계속 그리는 건 좋아요.",
      emotion: "기특하지만 걱정도 돼요.",
      concern: "듣기 좋은 말만 듣다가 실제 평가에서 상처받을까 봐요.",
      imagination: "비판을 전혀 못 견디는 아이가 될까 봐요.",
      ingredients: { assumptions: ["reliance"], whatIf: "듣기 싫은 말이 모두 지워지는 세상이라면?", secret: "칭찬만 비추는 거울", spooky: "mild" },
    },
  },
  {
    id: "fam-birthday",
    child: {
      context: "반 단톡방에서 친구 생일 축하 메시지를 써야 했을 때 숙제 도우미 앱을 썼어.",
      source: "직접 경험",
      purpose: "다른 애들보다 감동적으로 쓰고 싶었어.",
      motivation: "내가 쓰면 너무 짧고 어색해서.",
      interaction: "'친구 생일 축하 메시지 감동적으로 써줘. 친구 이름은 소율'이라고 하니까 '너는 내 하루를 밝혀주는 햇살 같은 친구야'로 시작하는 메시지를 써줬어.",
      outcome: "그대로 복사해서 보냈어. 소율이가 '너 진짜 감동이다'라고 했어.",
      benefit: "칭찬받았어.",
      emotion: "아무렇지 않았어.",
      concern: "없어.",
      imagination: "다들 그렇게 하는데 뭐.",
      ingredients: { assumptions: ["diffusion"], whatIf: "반 친구들의 메시지가 모두 같은 사람이 쓴 거라면?", secret: "소율이가 준 편지", spooky: "mild" },
    },
    parent: {
      context: "아이 친구 엄마한테서 아이들이 메시지도 AI로 쓴다는 얘기를 들었어요.",
      source: "다른 사람에게 들었어요",
      purpose: "친구들한테 멋있게 보이고 싶어서겠죠.",
      motivation: "글쓰기를 어려워해서요.",
      interaction: "편지나 메시지를 대신 써 달라고 할 것 같아요.",
      outcome: "우리 아이도 그런지는 모르겠어요.",
      benefit: "말을 예쁘게 하는 법을 배울 수도 있겠네요.",
      emotion: "조금 씁쓸해요.",
      concern: "진심을 자기 말로 표현하는 걸 어려워하게 될까 봐요.",
      imagination: "아이들끼리 AI가 쓴 말만 주고받게 될 것 같아요.",
      ingredients: { assumptions: ["diffusion", "duration"], whatIf: "모든 편지가 같은 글씨로 오는 우체통이라면?", secret: "주인을 잃은 손편지", spooky: "mild" },
    },
  },
];

// 평가 단위: 아이 입력은 elem·middle 두 번, 부모 입력은 한 번
export function cases() {
  const out = [];
  for (const f of FAMILIES) {
    const { ingredients: ci, ...child } = f.child;
    const { ingredients: pi, ...parent } = f.parent;
    for (const band of ["elem", "middle"])
      out.push({ id: `${f.id}/child-${band}`, family: f.id, role: "child", band, input: { ...child, role: "child", band }, ingredients: ci });
    out.push({ id: `${f.id}/parent`, family: f.id, role: "parent", band: "parent", input: { ...parent, role: "parent" }, ingredients: pi });
  }
  return out;
}

// 지금 엔진(v2 single)에 넣기 위한 변환 — 10개 답을 v2 material로 옮긴다.
// 지금 엔진은 아이 1인칭·초등 5~6학년 전용이라 아이 입력만 비교한다.
export function toV2Material(input, ingredients) {
  return {
    material: {
      nickname: "",
      service: "AI",
      situation: input.context,
      want: [input.purpose, input.motivation].filter(Boolean).join(" / "),
      chat: [{ role: "me", text: input.interaction }],
      applied: input.outcome,
      frequency: "",
      people: [],
      objects: ingredients?.secret ? [ingredients.secret] : [],
      feeling: [input.emotion, input.concern].filter(Boolean).join(" / "),
    },
    dials: { horizon: "year", genre: "future", loss: "auto", spooky: ingredients?.spooky || "mild" },
  };
}
