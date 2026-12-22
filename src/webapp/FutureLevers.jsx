import React,{useId} from "react";
import {TIME_HORIZONS,SOCIAL_SCOPES,describeFutureControls} from "../../shared/futureControls.mjs";
import {COPY} from "./copy.js";
const L=COPY.levers; // 레버 글은 copy.js의 levers (눈금 이름은 shared/futureControls.mjs)
// Two levers that slide over three notches. Native radios underneath keep keyboard, touch and screen readers working.
const HINTS=L.hints;
export default function FutureLevers({value,onChange,disabled=false}){
  const id=useId();
  return <div className="future-levers">
    {[["timeHorizon",L.when,TIME_HORIZONS],["socialScope",L.who,SOCIAL_SCOPES]].map(([key,title,options])=>{
      const at=options.findIndex(o=>o.id===value[key]);
      return <fieldset key={key} disabled={disabled} className="lever" style={{"--i":Math.max(at,0)}}>
        <legend>{title}</legend>
        <div className="lever-rail" aria-hidden="true"><i className="tick" style={{left:"0%"}}/><i className="tick" style={{left:"50%"}}/><i className="tick" style={{left:"100%"}}/><i className="lever-fill"/><i className={"lever-knob"+(at<0?" idle":"")}/></div>
        <div className="lever-stops">{options.map(o=><label key={o.id}><input type="radio" name={id+key} value={o.id} checked={value[key]===o.id} onChange={()=>onChange({...value,[key]:o.id})}/><span>{o.label}</span></label>)}</div>
        <p className="lever-hint" aria-live="polite">{at<0?L.idle:HINTS[key][value[key]]}</p>
      </fieldset>;
    })}
    <p className="director-small" aria-live="polite">{value.timeHorizon&&value.socialScope?describeFutureControls(value):L.empty}</p>
  </div>;
}
