import FutureLevers from "./FutureLevers.jsx";
import React,{useEffect,useRef,useState} from "react";
import {PRACTICE_PROPS,PRACTICE_DETAILS,practiceLeverScene,practiceBlurScene} from "./directorPractice.js";

// A local, optional rehearsal. Only the parent component records a "seen" flag.
// Design rule: one idea per screen, a few words, and something to tap. Longer reasons are discovered by tapping, not read.
const STEPS=["인사","AI 재료","감독만 아는 것","장면 담기","미래 고르기","소품","시사회","내 하루"];
const OWL=[
  "여기는 악몽 공장이야.",
  "AI랑 한 일이 꿈 재료야.",
  "카드를 눌러 봐. AI도 공장도 몰라.",
  "눈에 띄는 장면을 눌러 담아 봐!",
  "담은 장면을 어느 미래로 보낼까?",
  "소품은 없어도 돼.",
  "버튼을 눌러서 비교해 봐!",
  "이제 진짜 네 하루 차례야.",
];
const TITLES=[null,"AI 쓴 날이 재료야","그건 너만 알아","연습! 장면을 담아 봐","어느 미래로 갈까?","소품 하나 넣어 볼래?","첫 시사회","네 하루를 담아 줘"];
const AI_USES=["숙제·공부 도움받기","그림·글 만들기","심심해서 수다 떨기","궁금한 거 물어보기"];
const HIDDEN=[
  {q:"왜 물어봤는지",a:"종이별을 갖고 싶어서였어"},
  {q:"AI가 한 말",a:"‘반으로 접어 봐’"},
  {q:"그 뒤에 한 일",a:"종이를 다시 펼쳐 봤어"},
  {q:"그때 기분",a:"좀 신기했어"},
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
// Art stage per step (steps without an entry show no picture, to keep screens light).
const ART={0:0,3:1,5:3,6:4};
export default function DirectorOnboarding({name,onExit,onStart,renderBuddy}){
  const [step,setStep]=useState(0),[controls,setControls]=useState({}),[prop,setProp]=useState("none"),[details,setDetails]=useState([]);
  const [uses,setUses]=useState([]),[flipped,setFlipped]=useState([]),[view,setView]=useState("blur"),[seen,setSeen]=useState(["blur"]);
  const heading=useRef(null),scroll=useRef(null);
  useEffect(()=>{scroll.current?.scrollTo({top:0});heading.current?.focus({preventScroll:true});},[step]);
  const scene=practiceLeverScene(controls,prop,details),blur=practiceBlurScene(controls);
  const next=()=>setStep(s=>Math.min(STEPS.length-1,s+1));
  const back=()=>setStep(s=>Math.max(0,s-1));
  const flip=(arr,set,id)=>set(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
  const show=(v)=>{setView(v);setSeen(o=>o.includes(v)?o:[...o,v]);};
  const allFlipped=flipped.length===HIDDEN.length,bothSeen=seen.length===2;
  const title=step===0?(name?name+" 감독님, 어서 와!":"악몽 감독님, 어서 와!"):TITLES[step];
  const labels=["시작!","다음","다음","이 장면들로","이 미래로","시사회 열기","내 하루 찾기"];
  const art=ART[step];
  return <section ref={scroll} className="wa-screen wa-night director-intro" aria-label="악몽 감독 연습">
    <header className="director-top"><span className="director-kicker">악몽 공장 · 감독 초대</span><span className="director-count" aria-label={'단계 '+(step+1)+' / '+STEPS.length}>{step+1} / {STEPS.length}</span></header>
    <div className="director-progress" aria-hidden="true">{STEPS.map((s,i)=><span key={s} className={i<=step?"done":""}/>)}</div>
    <div className="director-content" key={step}>
      <div className="director-buddy">{renderBuddy?.("owl",54)}<p className="director-owl"><small>부엉</small>{OWL[step]}</p></div>
      <h1 ref={heading} tabIndex={-1} className="director-title">{title}</h1>
      {step===0&&<p className="director-copy">AI를 쓴 하루를 재료로 <b>으스스한 꿈</b>을 만들어. 그 꿈의 감독이 바로 너야.</p>}
      {art!==undefined&&<StageArt stage={art} ending={scene?.ending} prop={prop} captured={details.length}/>}
      {step===1&&<>
        <div className="director-chat" aria-label="AI와 나눈 대화 예시">
          <span className="me">종이별 접는 법 알려 줘</span>
          <span className="ai">종이를 반으로 접어 봐</span>
        </div>
        <p className="director-copy">이런 대화가 꿈 재료야. 너도 해 본 적 있어?</p>
        <div className="director-chips" role="group" aria-label="내가 해 본 AI 사용">{AI_USES.map(u=><button key={u} type="button" className="director-chip" aria-pressed={uses.includes(u)} onClick={()=>flip(uses,setUses,u)}>{u}</button>)}</div>
        <p className="director-small" aria-live="polite">{uses.length?"좋아, 그런 게 다 꿈 재료야!":"해 본 걸 눌러 봐. 없으면 그냥 넘어가도 돼."}</p>
      </>}
      {step===2&&<>
        <div className="director-flips" role="group" aria-label="감독만 아는 것">{HIDDEN.map(h=><button key={h.q} type="button" className="director-flip" aria-pressed={flipped.includes(h.q)} onClick={()=>flip(flipped,setFlipped,h.q)}><small>{h.q}</small><span>{flipped.includes(h.q)?h.a:"?"}</span><i>{flipped.includes(h.q)?"AI는 몰라":"눌러 봐"}</i></button>)}</div>
        <p className="director-copy" aria-live="polite">{allFlipped?"이건 네 하루를 본 감독만 알아. 그래서 네가 담아야 해!":"공장은 ‘AI를 썼다’는 것만 알아."}</p>
      </>}
      {step===3&&<>
        <div className="director-observations" role="group" aria-label="연습 장면에서 담을 순간">{PRACTICE_DETAILS.map(d=><button key={d.id} type="button" className="director-capture" aria-pressed={details.includes(d.id)} onClick={()=>flip(details,setDetails,d.id)}><small>{d.label}</small><span>{d.observed}</span><b>{details.includes(d.id)?"담았어":"담기"}</b></button>)}</div>
        <p className="director-small" aria-live="polite">{details.length?`${details.length}장면 담았어!`:"아무것도 안 담고 넘어가도 돼."}</p>
      </>}
      {step===4&&<FutureLevers value={controls} onChange={setControls}/>}
      {step===5&&<div className="director-choice-grid props">{PRACTICE_PROPS.map(p=><button type="button" key={p.id} className="director-choice" aria-pressed={prop===p.id} onClick={()=>setProp(p.id)}><span aria-hidden="true">{p.symbol}</span>{p.title}</button>)}</div>}
      {step===6&&scene&&<>
        <div className="director-tabs" role="group" aria-label="꿈 비교"><button type="button" aria-pressed={view==="blur"} onClick={()=>show("blur")}>안 담았을 때</button><button type="button" aria-pressed={view==="real"} onClick={()=>show("real")}>{details.length?`${details.length}장면 담았을 때`:"담았을 때"}</button></div>
        {view==="blur"
          ?<article className="director-story dim" aria-live="polite"><h2>{blur.title}</h2><p>{blur.text}</p><p className="director-small">누구의 하루인지 몰라서 흐릿해.</p></article>
          :<article className="director-story" aria-live="polite"><h2>{scene.title}</h2><p>{scene.text}</p></article>}
        <p className="director-copy" aria-live="polite">{bothSeen?"담은 만큼 네 꿈이 돼! 연습 꿈은 저장되지 않아.":"두 버튼을 모두 눌러 봐."}</p>
        {bothSeen&&!details.length&&<button type="button" className="director-link" onClick={()=>setStep(3)}>장면을 담으러 돌아가기</button>}
      </>}
      {step===7&&<>
        <p className="director-copy">AI를 쓴 순간 하나만 떠올려 봐.</p>
        <ol className="director-asks" aria-label="떠올릴 것"><li><i aria-hidden="true">1</i>왜 AI에게 물어봤어?</li><li><i aria-hidden="true">2</i>뭐라고 주고받았어?</li><li><i aria-hidden="true">3</i>그 뒤에 어떻게 했어? 기분은?</li></ol>
        <div className="director-chips fixed" aria-label="언제든 괜찮아요"><span>기억 안 나면 패스</span><span>말하기 싫으면 넘기기</span><span>언제든 멈추기</span></div>
      </>}
    </div>
    <footer className="director-actions">
      {step<STEPS.length-1?<button className="wa-btn glow full" disabled={step===4&&(!controls.timeHorizon||!controls.socialScope)} onClick={next}>{labels[step]}</button>:<button className="wa-btn glow full" onClick={onStart}>조수와 시작하기</button>}
      <div className="director-nav">{step>0?<button className="director-link" onClick={back}>이전</button>:<span/>}<button className="director-link" onClick={onExit}>{step===STEPS.length-1?"꿈 목록으로":"연습 건너뛰기"}</button></div>
    </footer>
  </section>;
}
