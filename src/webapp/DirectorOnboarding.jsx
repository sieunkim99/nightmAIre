import React,{useEffect,useRef,useState} from "react";
import {PRACTICE_CONDITIONS,PRACTICE_PROPS,practiceFutures,practiceScene} from "./directorPractice.js";

// A local, optional rehearsal. Only the parent component records a "seen" flag.
const STEPS=["감독실","꿈 재료","미래 조종기","비밀 재료","연습 꿈"];
function StageArt({stage=0,ending,prop}){
  const stars=[[39,30,4],[78,58,3],[119,20,4],[196,32,3],[252,26,4],[280,68,3]];
  return <svg className="director-art" viewBox="0 0 320 170" aria-hidden="true">
    <defs><linearGradient id="director-night" x2="0" y2="1"><stop stopColor="#34305c"/><stop offset="1" stopColor="#17172c"/></linearGradient></defs>
    <rect x="5" y="5" width="310" height="160" rx="18" fill="url(#director-night)" stroke="#8477a8" strokeWidth="1.5"/>
    {stars.map(([x,y,r],i)=><g key={i} stroke="#f4d99b" strokeWidth="1.5" opacity=".8"><path d={'M'+(x-r)+' '+y+'h'+(2*r)+'M'+x+' '+(y-r)+'v'+(2*r)}/></g>)}
    {stage===0&&<g>
      <path d="M99 66l13-28 31 20 33-20 13 28-12 25h-66z" fill="#b9a6df" stroke="#f1db9e" strokeWidth="2"/>
      <path d="M97 94q63 13 126 0l-12 12H109z" fill="#c99d66"/>
      <rect x="91" y="108" width="138" height="35" rx="8" fill="#635586" stroke="#d8c7ec"/>
      <text x="160" y="130" textAnchor="middle" fill="#fff4d1" fontSize="13">꿈 감독실</text>
    </g>}
    {stage===1&&<g>
      <rect x="105" y="50" width="110" height="93" rx="12" fill="#615581" stroke="#d7c2ed" strokeWidth="2"/>
      <rect x="124" y="66" width="72" height="26" rx="5" fill="#222039"/>
      <text x="160" y="84" fill="#f5dc9f" textAnchor="middle" fontSize="12">종이별 공장</text>
      <circle cx="160" cy="111" r="12" fill="#f3dba6" stroke="#fff5d7" strokeWidth="2"/>
      <path d="M231 71l6-15 6 15 16 1-12 10 4 15-14-8-14 8 4-15-12-10z" fill="#f5dc9f"/>
    </g>}
    {stage===2&&<g>
      <path d="M85 115Q160 5 235 115" stroke="#70648e" strokeWidth="10" fill="none" strokeLinecap="round"/>
      {[85,235].map((x,i)=><circle key={x} cx={x} cy="115" r="16" fill={(ending==="garden"&&i===0)||(ending==="cloud"&&i===1)?"#f3dba6":"#51466e"} stroke="#d8c7ec" strokeWidth="2"/>)}
      <line x1="160" y1="135" x2={ending==="garden"?85:ending==="cloud"?235:160} y2={ending?115:88} stroke="#e0d4f4" strokeWidth="9" strokeLinecap="round"/>
      <circle cx="160" cy="135" r="17" fill="#7f70a0" stroke="#dccaf2" strokeWidth="2"/>
    </g>}
    {stage===3&&<g>
      <path d="M91 60h138l-14 83H105z" fill="#665581" stroke="#dec9ee" strokeWidth="2"/>
      <path d="M89 59q71-30 142 0" fill="#ab94cf" stroke="#e2d0ee" strokeWidth="2"/>
      <rect x="146" y="80" width="28" height="19" rx="4" fill="#e3c27f"/>
      {prop==="hat"?<path d="M131 54l18-37 31 37zM119 57h75" fill="#b8a2dd" stroke="#f2dba4" strokeWidth="3"/>:prop==="key"?<g stroke="#f4db9e" strokeWidth="5" fill="none"><circle cx="162" cy="28" r="10"/><path d="M162 38v24h12m-12-9h9"/></g>:null}
    </g>}
    {stage===4&&<g>
      {ending==="garden"?<><path d="M20 144q80-50 145-10 65-35 135 10v15H20z" fill="#5f8d83"/><path d="M125 159q-18-24 43-44 25-8 13-30" fill="none" stroke="#e6c78e" strokeWidth="8" strokeLinecap="round"/></>:<g fill="#b5a9d5"><ellipse cx="125" cy="85" rx="45" ry="25"/><ellipse cx="166" cy="70" rx="40" ry="30"/><ellipse cx="207" cy="86" rx="43" ry="24"/></g>}
      {[[76,101],[114,82],[166,47],[211,104],[249,72]].map(([x,y],i)=><text key={i} x={x} y={y} fontSize="24" textAnchor="middle" fill="#ffe3a5">✦</text>)}
      {prop==="key"&&<g stroke="#f5dd9f" strokeWidth="4" fill="none" transform="translate(245 116)"><circle cx="0" cy="0" r="7"/><path d="M0 7v21h10M0 20h7"/></g>}
      {prop==="hat"&&<g fill="#c4afe6" stroke="#f5dd9f" strokeWidth="2" transform="translate(245 122)"><path d="M-17 8l17-31L17 8zM-24 10h48"/><text x="0" y="1" textAnchor="middle" fill="#f5dd9f" stroke="none" fontSize="13">✦</text></g>}
    </g>}
  </svg>;
}
export default function DirectorOnboarding({name,onExit,onStart,renderBuddy}){
  const [step,setStep]=useState(0),[condition,setCondition]=useState(null),[future,setFuture]=useState(null),[prop,setProp]=useState("none");
  const heading=useRef(null),scroll=useRef(null);
  useEffect(()=>{scroll.current?.scrollTo({top:0});heading.current?.focus({preventScroll:true});},[step]);
  const futures=practiceFutures(condition),scene=practiceScene(condition,future,prop);
  const next=()=>setStep(s=>Math.min(4,s+1));
  const back=()=>setStep(s=>Math.max(0,s-1));
  const captions=[
    ["오늘부터 네가 꿈 감독이야!","꿈 공장에 온 걸 환영해. 조수는 네 이야기를 듣고, AI는 여러 가지 미래를 상상해 줘. 어떤 꿈을 만들지는 네가 골라."],
    ["평범한 일도 꿈 재료가 돼","연습용 종이별 공장이야. 단추를 누르면 종이별이 하나 만들어져. 어떤 일이 이어질지 네가 골라 봐."],
    ["미래 조종기를 움직여 봐","같은 재료로도 다른 미래가 나올 수 있어. 궁금한 이야기 하나를 선택해 줘."],
    ["꿈에 비밀 재료를 넣어 볼까?","네가 고른 물건이 꿈속에 등장할 거야. 넣지 않아도 좋아."],
    ["네가 고른 연습 꿈이야","조수와 꿈 공장이 네 선택을 모아 이런 이야기를 만들었어. 실제 꿈에서는 네 일상 속 AI 이야기가 재료가 돼."],
  ];
  return <section ref={scroll} className="wa-screen wa-night director-intro" aria-label="꿈 감독 연습">
    <header className="director-top"><span className="director-kicker">꿈 공장 · 감독 안내</span><span className="director-count" aria-label={'단계 '+(step+1)+' / 5'}>{step+1} / 5</span></header>
    <div className="director-progress" aria-hidden="true">{STEPS.map((s,i)=><span key={s} className={i<=step?"done":""}/>)}</div>
    <div className="director-content" key={step}>
      <div className="director-buddy">{renderBuddy?.("owl",54)}<span>부엉 · 감독실 조수</span></div>
      <h1 ref={heading} tabIndex={-1} className="director-title">{step===0&&name?name+"아, 꿈 공장에 온 걸 환영해!":captions[step][0]}</h1>
      {step===0&&name&&<p className="director-role">오늘부터 네가 꿈 감독이야.</p>}
      <p className="director-copy">{captions[step][1]}</p>
      <StageArt stage={step} ending={scene?.ending} prop={prop}/>
      {step===0&&<div className="director-note"><b>감독이 하는 일</b><span>이야기 들려주기 · 미래 고르기 · 꿈 재료 넣기</span><small>악몽은 실제 미래를 맞히는 이야기가 아니야. 마음에 들지 않으면 만들지 않아도 돼.</small></div>}
      {step===1&&<><div className="director-choice-grid">{PRACTICE_CONDITIONS.map(c=><button key={c.id} type="button" className="director-choice" aria-pressed={condition===c.id} onClick={()=>{setCondition(old=>old===c.id?null:c.id);setFuture(null);}}><span aria-hidden="true">{c.symbol}</span>{c.title}</button>)}</div><p className="director-small">선택하지 않고 넘어가도 돼.</p></>}
      {step===2&&<div className="director-futures">{futures.map((f,i)=><button type="button" key={f.id} className="director-choice future" aria-pressed={future===f.id} onClick={()=>setFuture(f.id)}><span className="director-letter" aria-hidden="true">{["A","B"][i]}</span><span><b>{f.title}</b><small>{f.preview}</small></span></button>)}</div>}
      {step===3&&<div className="director-choice-grid props">{PRACTICE_PROPS.map(p=><button type="button" key={p.id} className="director-choice" aria-pressed={prop===p.id} onClick={()=>setProp(p.id)}><span aria-hidden="true">{p.symbol}</span>{p.title}</button>)}</div>}
      {step===4&&scene&&<article className="director-story" aria-live="polite"><span>연습 꿈 · 실제 기록에 저장되지 않아</span><h2>{scene.title}</h2><p>{scene.text}</p><p className="director-small">네가 상상한 미래와 물건이 이렇게 이야기가 됐어.</p></article>}
      {step===4&&<div className="director-note"><b>꿈 감독의 세 가지 약속</b><span>꿈은 상상이야. 정답은 없어. 언제든 그만해도 괜찮아.</span><small>네가 실제로 느낀 점이 중요해. AI의 이야기에 동의하지 않아도 돼.</small></div>}
    </div>
    <footer className="director-actions">
      {step<4?<button className="wa-btn glow full" disabled={step===2&&!future} onClick={next}>{["감독 연습 시작","미래 후보 보기","이 미래로 만들기","연습 꿈 펼치기"][step]}</button>:<button className="wa-btn glow full" onClick={onStart}>내 첫 이야기로 꿈 만들기</button>}
      <div className="director-nav">{step>0?<button className="director-link" onClick={back}>이전</button>:<span/>}<button className="director-link" onClick={onExit}>{step===4?"꿈 목록으로":"연습 건너뛰기"}</button></div>
    </footer>
  </section>;
}
