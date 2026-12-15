import FutureLevers from "./FutureLevers.jsx";
import React,{useEffect,useRef,useState} from "react";
import {PRACTICE_PROPS,PRACTICE_DETAILS,practiceLeverScene,practiceBlurScene} from "./directorPractice.js";

// A local, optional rehearsal. Only the parent component records a "seen" flag.
// Goal: the child feels like the director of a nightmare film, and understands why capturing moments of their own AI-use day matters.
const STEPS=["감독 초대","장면 포착","미래 연출","소품 선택","첫 시사회","진짜 촬영"];
const OWL=[
  "영사실 불이 꺼져 있어. 네 하루가 있어야 켜져.",
  "같은 장면이어도 뭘 담느냐에 따라 꿈이 달라져. 눈에 띄는 걸 골라 봐!",
  "담은 장면을 어떤 미래로 보낼지는 감독이 정해.",
  "소품은 없어도 돼. 있으면 꿈이 더 네 것처럼 보여.",
  "자, 상영 시작! 담은 만큼 선명해졌지?",
  "이제 진짜야. 네 하루를 본 사람은 너뿐이니까.",
];
function StageArt({stage=0,ending,prop,captured=0}){
  const stars=[[39,30,4],[78,58,3],[119,20,4],[196,32,3],[252,26,4],[280,68,3]];
  return <svg className="director-art" viewBox="0 0 320 170" aria-hidden="true">
    <defs><linearGradient id="director-night" x2="0" y2="1"><stop stopColor="#34305c"/><stop offset="1" stopColor="#17172c"/></linearGradient></defs>
    <rect x="5" y="5" width="310" height="160" rx="18" fill="url(#director-night)" stroke="#8477a8" strokeWidth="1.5"/>
    {stars.map(([x,y,r],i)=><g key={i} stroke="#f4d99b" strokeWidth="1.5" opacity=".8"><path d={'M'+(x-r)+' '+y+'h'+(2*r)+'M'+x+' '+(y-r)+'v'+(2*r)}/></g>)}
    {stage===0&&<g>
      <rect x="70" y="28" width="180" height="92" rx="8" fill="#0f0f1d" stroke="#d8c7ec" strokeWidth="2"/>
      <text x="160" y="72" textAnchor="middle" fill="#a79bc2" fontSize="13">아직 아무 장면도 없어</text>
      <text x="160" y="94" textAnchor="middle" fill="#f5dc9f" fontSize="11">네 하루가 필름이 돼</text>
      <path d="M140 120h40l8 22h-56z" fill="#635586"/>
      <rect x="100" y="142" width="120" height="12" rx="6" fill="#c99d66"/>
    </g>}
    {stage===1&&<g>
      <rect x="105" y="50" width="110" height="93" rx="12" fill="#615581" stroke="#d7c2ed" strokeWidth="2"/>
      <rect x="124" y="66" width="72" height="26" rx="5" fill="#222039"/>
      <text x="160" y="84" fill="#f5dc9f" textAnchor="middle" fontSize="12">일상의 한 장면</text>
      <circle cx="160" cy="111" r="12" fill="#f3dba6" stroke="#fff5d7" strokeWidth="2"/>
      <path d="M231 71l6-15 6 15 16 1-12 10 4 15-14-8-14 8 4-15-12-10z" fill="#f5dc9f"/>
      {[0,1,2].map(i=><rect key={i} x={118+i*30} y="130" width="22" height="9" rx="2" fill={i<captured?"#f3dba6":"#3b3354"} stroke="#d7c2ed"/>)}
    </g>}
    {stage===2&&<g stroke="#d8c7ec" strokeWidth="4">{[70,115].map(y=><g key={y}><path d={`M70 ${y}h180`}/>{[70,160,250].map(x=><circle key={x} cx={x} cy={y} r="10" fill="#f3dba6"/>)}</g>)}</g>}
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
  const [step,setStep]=useState(0),[controls,setControls]=useState({}),[prop,setProp]=useState("none"),[details,setDetails]=useState([]);
  const heading=useRef(null),scroll=useRef(null);
  useEffect(()=>{scroll.current?.scrollTo({top:0});heading.current?.focus({preventScroll:true});},[step]);
  const scene=practiceLeverScene(controls,prop,details),blur=practiceBlurScene(controls);
  const next=()=>setStep(s=>Math.min(STEPS.length-1,s+1));
  const back=()=>setStep(s=>Math.max(0,s-1));
  const toggle=(id)=>setDetails(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
  const total=PRACTICE_DETAILS.length;
  const captions=[
    ["악몽 감독님을 기다렸어","여기는 악몽 공장이야. 사람들이 AI를 쓰는 평범한 하루를 재료로, 그 일이 이어지면 생길 수 있는 으스스한 미래를 꿈으로 상영해. 그 꿈을 보고 ‘이게 진짜 위험할까? 현실이 될까?’ 같이 생각해 보려고 만들어."],
    ["감독의 첫 일은, 장면을 담는 거야","연습 장면이야. 종이별을 만들고 싶어서 AI에게 접는 법을 물었어. 눈에 들어오는 순간을 필름에 담아 봐. 많이 담아도, 하나만 담아도 돼."],
    ["담은 장면을, 어느 미래로 보낼까?","담은 조각에 ‘만약 이렇게 된다면?’ 하고 상상을 더하는 거야. 언제의 미래인지, 누가 등장할지는 감독인 네가 골라."],
    ["감독님의 소품 하나","상상 속 물건을 하나 더할 수도 있어. 꼭 넣을 필요는 없어. 어떤 장면이 될지 떠올려 봐."],
    ["감독님의 첫 시사회","같은 미래 설정인데, 장면을 담았을 때와 안 담았을 때 꿈이 얼마나 다른지 봐."],
    ["이제, 네 하루가 촬영장이야","연습은 가짜 장면이었어. 진짜 꿈은 네가 담아 주는 네 하루의 장면으로 만들어져."],
  ];
  const reel=step>=2&&step<=3&&<div className="director-reel" aria-label="수첩에 담은 장면"><b>수첩에 담은 장면 {details.length} / {total}</b><span>{details.length?PRACTICE_DETAILS.filter(d=>details.includes(d.id)).map(d=>d.label).join(" · "):"아직 비어 있어. 비어 있어도 괜찮아."}</span></div>;
  return <section ref={scroll} className="wa-screen wa-night director-intro" aria-label="악몽 감독 연습">
    <header className="director-top"><span className="director-kicker">악몽 공장 · 감독 초대</span><span className="director-count" aria-label={'단계 '+(step+1)+' / '+STEPS.length}>{step+1} / {STEPS.length}</span></header>
    <div className="director-progress" aria-hidden="true">{STEPS.map((s,i)=><span key={s} className={i<=step?"done":""}/>)}</div>
    <div className="director-content" key={step}>
      <div className="director-buddy">{renderBuddy?.("owl",54)}<p className="director-owl"><small>부엉</small>{OWL[step]}</p></div>
      <h1 ref={heading} tabIndex={-1} className="director-title">{step===0&&name?name+" 감독님, 꿈 공장에 온 걸 환영해!":captions[step][0]}</h1>
      {step===0&&name&&<p className="director-role">오늘부터 네가 악몽 감독이야.</p>}
      <p className="director-copy">{captions[step][1]}</p>
      {step!==5&&<StageArt stage={step} ending={scene?.ending} prop={prop} captured={details.length}/>}
      {step===0&&<>
        <div className="director-note"><b>그런데 공장에는 카메라가 없어.</b><span>AI는 네가 왜 물어봤는지, 뭐라고 답했는지, 그 뒤에 뭘 했는지, 그때 기분이 어땠는지 몰라. 그 하루를 본 사람은 너뿐이야. 그래서 네 하루를 담아 줄 감독이 필요해.</span></div>
        <div className="director-jobs" role="list" aria-label="악몽 감독이 하는 일"><b>악몽 감독이 하는 일</b>
          <span role="listitem"><i aria-hidden="true">1</i>내 하루에서 장면을 담는다</span>
          <span role="listitem"><i aria-hidden="true">2</i>그 장면을 어느 미래로 보낼지 고른다</span>
          <span role="listitem"><i aria-hidden="true">3</i>상영된 꿈을 보고 ‘진짜 위험할까?’ 생각한다</span>
        </div>
        <div className="director-credit"><span>일상의 장면을 담는 사람</span><b>{name||"너"} · 악몽 감독</b><span>부엉 · 이야기를 듣는 조수<br/>AI 꿈 공장 · 상상을 장면으로 만드는 곳</span></div>
      </>}
      {step===1&&<>
        <div className="director-observations" role="group" aria-label="연습 장면에서 담을 순간">{PRACTICE_DETAILS.map(d=><button key={d.id} type="button" className="director-capture" aria-pressed={details.includes(d.id)} onClick={()=>toggle(d.id)}><small>{d.label}</small><span>{d.observed}</span><b>{details.includes(d.id)?"수첩에 담았어":"이 순간 담기"}</b></button>)}</div>
        <p className="director-small" aria-live="polite">{details.length?`${details.length}장면을 담았어. 이 장면들이 꿈의 재료가 돼.`:"정답은 없어. 네 눈에 들어오는 순간이면 돼. 아무것도 안 담고 넘어가면 무슨 일이 생길까?"}</p>
        <div className="director-note"><b>느낌은 화면만 보고 알 수 없어.</b><span>실제 꿈에서는 직접 겪은 네 느낌을 들려줘. 좋았거나, 불편했거나, 별 느낌이 없었어도 괜찮아.</span></div>
      </>}
      {step===2&&<><FutureLevers value={controls} onChange={setControls}/>{reel}</>}
      {step===3&&<><div className="director-choice-grid props">{PRACTICE_PROPS.map(p=><button type="button" key={p.id} className="director-choice" aria-pressed={prop===p.id} onClick={()=>setProp(p.id)}><span aria-hidden="true">{p.symbol}</span>{p.title}</button>)}</div>{reel}</>}
      {step===4&&scene&&<>
        <div className="director-compare">
          <article className="director-story dim"><span>① 아무것도 안 담았다면 · 실제 기록에 저장되지 않아</span><h2>{blur.title}</h2><p>{blur.text}</p><p className="director-small">누구의 하루인지 알 수 없어서, 누구에게나 있을 법한 흐릿한 꿈이야.</p></article>
          <article className="director-story" aria-live="polite"><span>② {details.length?`네가 담은 ${details.length}장면으로`:"장면을 담지 않은 채로"} · 실제 기록에 저장되지 않아</span><h2>{scene.title}</h2><p>{scene.text}</p><p className="director-small">연습 장면에서 가져온 조각: {scene.source}</p></article>
        </div>
        {!details.length&&<button type="button" className="director-link" onClick={()=>setStep(1)}>장면을 담으러 돌아가기</button>}
        <div className="director-note"><b>담은 만큼, 네 꿈이 돼.</b><span>{details.length?"네가 담은 장면이 들어가서 꿈이 이렇게 또렷해졌어. 진짜 꿈에서는 네 하루의 장면이 이 자리에 들어가.":"장면을 담지 않으면 꿈은 누구의 것도 아닌 이야기가 돼. 진짜 꿈에서는 네 하루의 장면이 이 자리에 들어가."}</span><small>이건 예언도, AI가 위험하다는 정답도 아니야. 마음에 들지 않으면 만들지 않아도 돼.</small></div>
      </>}
      {step===5&&<>
        <div className="director-why"><b>왜 네 하루여야 할까?</b><span>네 장면이 구체적일수록 꿈이 너를 닮은 이야기가 돼. 그리고 그 꿈을 읽고 ‘이게 진짜 위험할까? 현실이 될까?’ 판단하는 건 그 하루를 아는 감독만 할 수 있어.</span></div>
        <div className="director-mission"><span>감독의 첫 촬영 노트</span><h2>AI를 쓰던 순간 하나, 그 앞뒤까지.</h2><ul><li>무엇을 하던 중이었어? 왜 AI를 찾았어?</li><li>어떤 말을 주고받았어? 그 뒤 어떻게 했어?</li><li>무엇이 편했거나 불편했어? 어떤 느낌이 남았어?</li></ul></div>
        <div className="director-note"><b>길게 쓰는 것보다, 네가 기억하는 대로.</b><span>작고 평범한 일도 충분해. 걱정되는 일을 일부러 찾거나, 꿈 재료를 만들려고 AI를 더 쓸 필요는 없어.</span><small>기억 안 나는 건 모른다고, 말하고 싶지 않은 건 넘어가도 돼. 실명이나 비밀은 쓰지 않아도 돼. 언제든 멈출 수 있어.</small></div>
        <p className="director-copy">나는 조수로서 하나씩 물어볼게. 감독님은 네가 본 장면과 느낀 점을 들려줘.</p>
      </>}
    </div>
    <footer className="director-actions">
      {step<STEPS.length-1?<button className="wa-btn glow full" disabled={step===2&&(!controls.timeHorizon||!controls.socialScope)} onClick={next}>{["감독 수첩 열기","이 장면들로 상상하기","이 설정으로 정하기","첫 시사회 열기","내 하루에서 장면 찾기"][step]}</button>:<button className="wa-btn glow full" onClick={onStart}>조수와 내 첫 장면 담기</button>}
      <div className="director-nav">{step>0?<button className="director-link" onClick={back}>이전</button>:<span/>}<button className="director-link" onClick={onExit}>{step===STEPS.length-1?"꿈 목록으로":"연습 건너뛰기"}</button></div>
    </footer>
  </section>;
}
