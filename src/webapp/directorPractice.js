import {readFutureControls,TIME_HORIZONS} from "../../shared/futureControls.mjs";
// Fictional everyday AI-use scene; no participant input, risk example or API call.
// Observation and dream invention are explicitly separated.
export const PRACTICE_PROPS = [
  {id:"key",title:"반짝이는 열쇠",symbol:"⚿",text:"반짝이는 열쇠가 별빛을 받아 빛났어."},
  {id:"hat",title:"별무늬 모자",symbol:"✦",text:"별무늬 모자 위에 작은 별 하나가 내려앉았어."},
  {id:"none",title:"재료 없이 만들기",symbol:"○",text:""},
];
export const PRACTICE_DETAILS = [
  {id:"paper",label:"눈에 들어온 것",observed:"책상 위에 파란 종이 한 장을 꺼냈어.",dream:"파란 종이별의 그림자가 벽에서 천천히 다른 모양으로 접혔어."},
  {id:"reply",label:"AI와 주고받은 말",observed:"AI가 ‘종이를 반으로 접어 봐’라고 답했어.",dream:"종이별 속에서 ‘반으로 접어 봐’라는 말이 조그맣게 울렸어."},
  {id:"action",label:"그 뒤 내가 한 일",observed:"접었던 종이를 다시 펼쳐 봤어.",dream:"종이별을 펼쳤는데, 접힌 자국 사이로 끝없는 밤하늘이 보였어."},
];
const castOf=(c)=>({self:"나는 혼자",close:"나는 상상 속 친구와",community:"나는 상상 속 마을 사람들과"}[c.socialScope]);
const whenOf=(c)=>TIME_HORIZONS.find(x=>x.id===c.timeHorizon).label;
const pickDetails=(ids)=>{const list=[].concat(ids??[]);return PRACTICE_DETAILS.filter(d=>list.includes(d.id));};
// detailIds: one id, an array of ids, or nothing. Every captured piece appears in both source and dream.
export function practiceLeverScene(controls,propId,detailIds){
  if(!controls.timeHorizon||!controls.socialScope)return null;
  const c=readFutureControls(controls);
  const when=whenOf(c),cast=castOf(c);
  const prop=PRACTICE_PROPS.find(x=>x.id===propId)||PRACTICE_PROPS[2];
  const details=pickDetails(detailIds);
  const dream=details.length?details.map(d=>d.dream).join(" "):"종이별의 그림자가 혼자 천천히 움직였어.";
  return {source:details.length?details.map(d=>d.observed).join(" "):"AI에게 종이별 접는 법을 물었어.",captured:details.length,title:when+"의 종이별",ending:"garden",prop:prop.id,text:`${when}, ${cast} 종이별을 펼쳐 봤어. 그 별에 낮의 기억이 남아 있다면 어떨까? ${dream} ${prop.text} 이건 일어날 일이 정해진 게 아니라 내가 골라 본 상상이야.`};
}
// What the factory could make if the director captured nothing: same levers, but no piece of a real day, so it stays generic.
export function practiceBlurScene(controls){
  if(!controls.timeHorizon||!controls.socialScope)return null;
  const c=readFutureControls(controls);
  return {title:"누군가의 종이별",text:`${whenOf(c)}, 누군가가 어딘가에서 무언가를 펼쳐 봤어. 무슨 일이었는지는 아무도 몰라서, 꿈은 흐릿한 안개 속에서 아무 모양이나 그려 냈어.`};
}
