// 처음 한 번 보는 안내(온보딩). 아이와 보호자가 같은 이야기를 본다. "본 적 있음" 표시만 부모 컴포넌트가 저장하고, 여기서 고른 것은 어디에도 보내지 않는다.
// 순서: 밤의 악몽 제작소 → 악몽은 하루로 만든다 → 제작소는 AI를 모른다, 그래서 너를 감독으로 → 연습 촬영(시작 → 조감독 소개와 고르기 → 조감독 질문에 고르기 → 수첩 → 미래 고르기 → 결과물) → 찍은 악몽은 책이 되어 책장에, 홈으로.
// 처음 볼 때는 건너뛸 수 없다(다시 볼 때만 닫기가 나온다). 1~3장은 단추 둘 중 하나를 고르고, 고른 것에 따라 다음 장의 첫 문장이 달라진다.
// 규칙: 한 장에 하나만 알려 준다. 글은 전부 copy.js의 onboarding에 있다.
import React,{useEffect,useRef,useState} from "react";
import Slate from "./Slate.jsx";
import {NightStudio,DayJars,NewIngredient,BookShelf} from "./StoryArt.jsx";
import {ASSISTANTS,scriptFor} from "./script.js";
import {COPY} from "./copy.js";
import {pickText,rich} from "./text.jsx";

const O=COPY.onboarding;
const STEPS=O.steps;
const TYPE_MS=45; // 제목 글자 하나가 나오는 간격

// 그림책처럼 글이 한 글자씩 나온다. 자리는 처음부터 다 잡아 두어 줄이 밀리지 않는다. 누르면 바로 다 나온다.
function Typed({text,tag:Tag="h1",className="director-title",headingRef,onDone}){
  const [n,setN]=useState(0);
  const finish=()=>{setN(text.length);onDone?.();};
  useEffect(()=>{
    if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){finish();return;}
    let k=0,timer;
    const step=()=>{k+=1;setN(c=>Math.max(c,k));if(k>=text.length)return onDone?.();const ch=text[k-1];timer=setTimeout(step,/[,.?!\n]/.test(ch)?300:TYPE_MS);};
    timer=setTimeout(step,350);
    return()=>clearTimeout(timer);
  },[]);
  return <Tag ref={headingRef} tabIndex={headingRef?-1:undefined} className={className} aria-label={text.replaceAll("\n"," ")} onClick={finish}><span aria-hidden="true">{text.slice(0,n)}</span><span className="untyped" aria-hidden="true">{text.slice(n)}</span></Tag>;
}

export default function DirectorOnboarding({role,canExit,onExit,onStart,renderBuddy}){
  const p=role==="parent";
  const T=(entry,...args)=>pickText(entry,p,...args);
  const [step,setStep]=useState(0),[typed,setTyped]=useState(-1),[picks,setPicks]=useState({}),[buddy,setBuddy]=useState(null); // typed: 제목이 다 나온 장 · picks: 장마다 고른 단추(0부터). 저장하지 않는다
  const heading=useRef(null),scroll=useRef(null);
  useEffect(()=>{scroll.current?.scrollTo({top:0});heading.current?.focus({preventScroll:true});},[step]);
  const last=STEPS.length-1;
  const next=()=>setStep(s=>Math.min(last,s+1));
  const back=()=>setStep(s=>Math.max(0,s-1));
  const start=()=>onStart(); // 마지막 장: 홈으로 간다
  const S=O["s"+(step+1)];
  const asker=ASSISTANTS.find(a=>a.id===buddy)||null; // 5장에서 고른, 연습 촬영을 돕는 조감독
  // 제목: 앞 장에서 고른 단추에 따라 첫 문장이 달라지는 장(lead), 조감독이 묻는 장(6장: 대본의 실제 질문을 고른 조감독 말투로), 그 밖(title)
  const title=step===5?"“"+(p?S.parentTic[asker?.id]||"":"")+scriptFor(role,asker?.id).find(q=>q.key==="motivation").say[0]+"”":S.lead?T(S.lead)[picks[step-1]||0]+"\n"+T(S.body):T(S.title);
  const choices=S.choices?T(S.choices):null;
  const choose=(k)=>{setPicks(v=>({...v,[step]:k}));next();};
  const why=picks[5]||0,when=picks[7]||0; // 연습 촬영에서 고른 이유와 미래
  const button=step===4?(asker?S.go(asker.with):T(COPY.pick.goEmpty)):S.button?T(S.button):O.next;
  return <section ref={scroll} className="wa-screen wa-night director-intro" aria-label={O.label}>
    <header className="director-top"><span className="director-kicker">{O.kicker}</span><span className="director-count" aria-label={O.stepLabel(step+1,STEPS.length)}>{step+1} / {STEPS.length}</span></header>
    <div className="director-progress" aria-hidden="true">{STEPS.map((s,i)=><span key={s} className={i<=step?"done":""}/>)}</div>
    <div className={"director-content story s"+(step+1)+(typed===step?"":" typing")} key={step}>
      <Typed text={title} headingRef={heading} onDone={()=>setTyped(step)}/>
      {step===0&&<NightStudio label={S.art}/>}
      {step===1&&<DayJars label={S.art} names={S.jars}/>}
      {step===2&&<NewIngredient label={S.art} name={T(S.jar)}/>}
      {step===3&&<Slate number={1} width={140} className="director-slate"/>}
      {step===4&&<div className={"director-pickwrap"+(typed===step?"":" waiting")}>
        <div className="pick">{ASSISTANTS.map(x=><button key={x.id} type="button" data-sfx={`pick-${x.id}`} aria-pressed={buddy===x.id} className={`pick-card ${buddy===x.id?"on":""}`} onClick={()=>setBuddy(x.id)} style={{"--c":x.color}}>{renderBuddy?.(x.id,64,buddy!==x.id)}<b>{x.name}</b><span>{x.kind}</span></button>)}</div>
        {asker?<div className="pick-info" key={asker.id} style={{"--c":asker.color}}>
          <div className="pick-say">“{asker.line[p?1:0]}”</div>
          <div className="pick-tags">{asker.tags.map(t=><span key={t}>{t}</span>)}</div>
          <p className="pick-about">{asker.about[p?1:0]}</p>
        </div>:<p className="pick-hint">{T(COPY.pick.hint)}</p>}
      </div>}
      {step===5&&asker&&<div className="director-buddy">{renderBuddy?.(asker.id,52)}<span>{S.asker(asker.name)}</span></div>}
      {step===6&&<>
        <div className="director-notebook"><b>{S.notebookTitle}</b><span>{T(S.did)}</span><span className="new">{S.why[why]}</span></div>
        <div className="director-promise"><svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true"><rect x="3" y="10" width="16" height="13" rx="3" fill="#f3dba6"/><path d="M6 10V7a5 5 0 0110 0v3" stroke="#f3dba6" strokeWidth="2.5" fill="none"/></svg>
        <p><b>{S.promiseTitle}</b>{rich(T(S.promise))}</p></div>
      </>}
      {step===7&&<div className="director-notebook"><b>{O.s7.notebookTitle}</b><span>{T(O.s7.did)}</span><span>{O.s7.why[why]}</span></div>}
      {step===8&&typed===step&&<div className="director-page">
        <small>{S.label(O.s8.choices[when])}</small>
        <Typed tag="p" className="director-page-text" text={T(S.results)[why][when]}/>
      </div>}
      {step===8&&<p className="director-copy">{T(S.note)}</p>}
      {step===9&&<BookShelf label={S.art}/>}
    </div>
    <footer className="director-actions">
      {choices?<div className={"director-choices"+(typed===step?"":" waiting")} role="group" aria-label={O.choicesLabel}>{choices.map((c,k)=><button key={c} type="button" className="director-choice" onClick={()=>choose(k)}>{c}</button>)}</div>
        :<button className="wa-btn glow full" disabled={step===4&&!asker} onClick={step<last?next:start}>{button}</button>}
      <div className="director-nav">{step>0?<button className="director-link" onClick={back}>{O.prev}</button>:<span/>}{canExit?<button className="director-link" onClick={onExit}>{O.close}</button>:<span/>}</div>
    </footer>
  </section>;
}
