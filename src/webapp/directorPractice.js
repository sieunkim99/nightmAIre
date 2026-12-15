// Fictional, non-AI practice only. No participant input or API call.
// Keep distinct from real study risks to reduce priming.
export const PRACTICE_CONDITIONS = [
  {id:"repeat",title:"밤마다 별을 만든다면",symbol:"☾"},
  {id:"many",title:"여러 사람이 별을 만든다면",symbol:"✧"},
];
export const PRACTICE_PROPS = [
  {id:"key",title:"반짝이는 열쇠",symbol:"⚿",text:"반짝이는 열쇠가 별빛을 받아 빛났어."},
  {id:"hat",title:"별무늬 모자",symbol:"✦",text:"별무늬 모자 위에 작은 별 하나가 내려앉았어."},
  {id:"none",title:"재료 없이 만들기",symbol:"○",text:""},
];
const FUTURES = {
  repeat:[
    {id:"garden",title:"별빛 정원",preview:"매일 만든 별들이 정원에 작은 길을 만들어요.",scene:"밤마다 종이별이 하나씩 놓이자, 정원에 별빛 길이 생겼어.",ending:"garden"},
    {id:"cloud",title:"별 구름",preview:"별들이 하늘에 모여 커다란 구름이 돼요.",scene:"밤마다 만든 종이별이 위로 떠올라, 하늘에 커다란 별 구름이 생겼어.",ending:"cloud"},
  ],
  many:[
    {id:"garden",title:"모두의 별빛 정원",preview:"여러 사람이 만든 별들이 모여 정원이 반짝여요.",scene:"사람들이 만든 여러 모양의 종이별이 모여 반짝이는 정원이 됐어.",ending:"garden"},
    {id:"cloud",title:"하늘에 뜬 별 축제",preview:"여러 사람의 별들이 하늘에서 춤을 춰요.",scene:"사람들이 만든 종이별이 하늘에 떠올라 함께 빙글빙글 춤을 췄어.",ending:"cloud"},
  ],
  none:[
    {id:"garden",title:"별빛 산책",preview:"종이별 하나가 정원으로 이어지는 길을 만들어요.",scene:"종이별 하나가 정원으로 이어지는 작은 별빛 길을 만들었어.",ending:"garden"},
    {id:"cloud",title:"별의 여행",preview:"종이별 하나가 바람을 타고 하늘로 떠나요.",scene:"종이별 하나가 바람을 타고 하늘로 떠올랐어.",ending:"cloud"},
  ]
};
export function practiceFutures(condition) {return FUTURES[condition] || FUTURES.none;}
export function practiceScene(condition,futureId,propId){
  const f=practiceFutures(condition).find(x=>x.id===futureId);
  if(!f)return null;
  const prop=PRACTICE_PROPS.find(x=>x.id===propId)||PRACTICE_PROPS[2];
  return {...f,prop:prop.id,text:[f.scene,prop.text].filter(Boolean).join(" ")};
}
