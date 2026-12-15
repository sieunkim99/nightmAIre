import React,{useId} from "react";
import {TIME_HORIZONS,SOCIAL_SCOPES,describeFutureControls} from "../../shared/futureControls.mjs";
export default function FutureLevers({value,onChange,disabled=false}){
  const id=useId();
  return <div className="future-levers">
    {[["timeHorizon","언제의 미래로 갈까?",TIME_HORIZONS],["socialScope","누가 등장할까?",SOCIAL_SCOPES]].map(([key,title,options])=><fieldset key={key} disabled={disabled}><legend>{title}</legend><div className="lever-stops">{options.map(o=><label key={o.id}><input type="radio" name={id+key} value={o.id} checked={value[key]===o.id} onChange={()=>onChange({...value,[key]:o.id})}/><span>{o.label}</span></label>)}</div></fieldset>)}
    <p className="director-small" aria-live="polite">{value.timeHorizon&&value.socialScope?describeFutureControls(value):"레버에서 하나씩 골라 줘. 정답은 없어."}</p>
  </div>;
}
