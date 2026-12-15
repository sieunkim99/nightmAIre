import React,{useId} from "react";
import {TIME_HORIZONS,SOCIAL_SCOPES,describeFutureControls} from "../../shared/futureControls.mjs";
// Two levers that slide over three notches. Native radios underneath keep keyboard, touch and screen readers working.
const HINTS={
  timeHorizon:{soon:"며칠 뒤, 지금과 거의 같은 내가 나와",next_year:"1년 뒤, 아직 어린이인 내가 나와",grown_up:"어른이 된 내가 나와. 상상이야"},
  socialScope:{self:"나와 AI만 나와",close:"나와 가까운 친구·가족 몇 명이 나와",community:"학교나 동네 사람들까지 나와"},
};
export default function FutureLevers({value,onChange,disabled=false}){
  const id=useId();
  return <div className="future-levers">
    {[["timeHorizon","언제의 미래로 갈까?",TIME_HORIZONS],["socialScope","누가 등장할까?",SOCIAL_SCOPES]].map(([key,title,options])=>{
      const at=options.findIndex(o=>o.id===value[key]);
      return <fieldset key={key} disabled={disabled} className="lever" style={{"--i":Math.max(at,0)}}>
        <legend>{title}</legend>
        <div className="lever-rail" aria-hidden="true"><i className="tick" style={{left:"0%"}}/><i className="tick" style={{left:"50%"}}/><i className="tick" style={{left:"100%"}}/><i className="lever-fill"/><i className={"lever-knob"+(at<0?" idle":"")}/></div>
        <div className="lever-stops">{options.map(o=><label key={o.id}><input type="radio" name={id+key} value={o.id} checked={value[key]===o.id} onChange={()=>onChange({...value,[key]:o.id})}/><span>{o.label}</span></label>)}</div>
        <p className="lever-hint" aria-live="polite">{at<0?"레버를 눌러서 골라 봐":HINTS[key][value[key]]}</p>
      </fieldset>;
    })}
    <p className="director-small" aria-live="polite">{value.timeHorizon&&value.socialScope?describeFutureControls(value):"레버에서 하나씩 골라 줘. 정답은 없어."}</p>
  </div>;
}
