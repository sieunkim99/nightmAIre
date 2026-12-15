import FutureLevers from "./FutureLevers.jsx";
import React,{useEffect,useRef,useState} from "react";
import {ASSISTANTS} from "./script.js";

// A local, optional rehearsal of the real flow. Only the parent component records a "seen" flag; nothing here is sent anywhere.
// Order: what a nightmare is -> everyday things become nightmares -> our material is AI use -> what you will actually do
// (pick an assistant, answer questions into a notebook, set the two future levers) -> start.
// Design rule: one idea per screen, a few words, and something to tap.
const STEPS=["악몽","감독","일상 소재","AI 재료","원본 필름","수첩","조감독","질문","레버","시작"];
const OWL=[
  "평소에 악몽 꿔 본 적 있어?",
  "이제 네가 악몽 감독이야.",
  "일상 소재도 악몽이 돼.",
  "우리 악몽의 재료는 AI야!",
  "원본 필름은 AI 쓴 네 하루야.",
  "이야기하면 수첩에 적어 둘게.",
  "먼저 조감독을 골라 줘.",
  "나는 질문만 할게. 편하게 답해.",
  "시대와 출연진을 정해 줘.",
  "준비됐으면 슬레이트 쳐!",
];
const TITLES=["평소에 악몽 꿔 봤어?",null,"평범한 게 악몽이 된 적 있어?","일상 속 AI가 재료가 돼","오늘의 원본 필름: AI한테 한 일","조감독과 이야기하며 수첩에 적어","조감독을 골라 줘","조감독이 질문해 줘","시대와 출연진을 정해 봐","이제 진짜 촬영 시작"];
const BUTTONS=["다음","촬영장 입장!","다음","다음","다음 컷","다음 컷","이 조감독으로","다음","이 설정으로","슬레이트 치기 · 시작"];
const DREAM_FREQ=["응, 자주 꿔","가끔 꿔","잘 기억 안 나"];
const EVERYDAY=[["시험 보기 전날","시험지가 끝없이 나오는 꿈"],["양치하는 평범한 아침","이가 하나씩 빠지는 꿈"],["교실에서 발표하던 날","내 목소리만 안 나오는 꿈"]];
const AI_EXAMPLES=[["AI한테 숙제 답을 물어본 날","AI가 답을 다 써 주는 으스스한 꿈"],["AI랑 심심해서 수다 떤 날","AI가 내 말투를 따라 하는 꿈"],["엄마가 AI로 길을 찾는 걸 본 날","화면이 길을 알려 주는 꿈"]];
const SOURCES=[["내가 한 일","AI한테 숙제 물어보기"],["주변에서 본 일","친구가 AI한테 그림 만들어 달라 하는 걸 봤어"],["걱정됐던 일","AI가 나보다 더 잘 알면 어쩌지 싶었어"]];
const TODO=["조감독 고르기","질문에 대답하기 (넘어가기 OK)","시대·출연진 레버 맞추기","완성된 악몽 동화책 읽기","읽고 느낀 점 말하기"];

function Clapper(){
  return <svg className="director-art" viewBox="0 0 320 150" aria-hidden="true">
    <rect x="3" y="3" width="314" height="144" rx="16" fill="#241f3f" stroke="#8477a8" strokeWidth="1.5"/>
    <g transform="translate(70 18) rotate(-8 20 20)"><rect width="180" height="26" rx="3" fill="#f3dba6"/><path d="M12 0l22 26M52 0l22 26M92 0l22 26M132 0l22 26" stroke="#2b2540" strokeWidth="12"/></g>
    <rect x="70" y="50" width="180" height="74" rx="3" fill="#f6efdc"/>
    <text x="82" y="72" fontSize="11" fill="#40334c">작품 악몽 · 촬영 1일째</text>
    <text x="82" y="92" fontSize="11" fill="#40334c">감독 하린</text>
    <text x="82" y="112" fontSize="11" fill="#40334c">컷 ____ / 테이크 1</text>
  </svg>;
}
function Promise({short=false}){
  return <div className="director-promise"><svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true"><rect x="3" y="10" width="16" height="13" rx="3" fill="#f4d47c"/><path d="M6 10V7a5 5 0 0110 0v3" stroke="#f4d47c" strokeWidth="2.5" fill="none"/></svg>
    <p><b>비밀 약속</b>{short?<>수첩 내용은 부모님께 비밀이야. 부모님과 같이 보는 건 다 만든 <b>악몽 동화책</b>뿐이야.</>:<>수첩에 적은 내용은 <b>부모님께 비밀이야. 전달되지 않아</b>. 부모님과 같이 보는 건 다 만든 <b>악몽 동화책</b>뿐이야. 그러니까 있었던 일을 솔직하게 써도 괜찮아.</>}</p></div>;
}
const Pairs=({rows})=><div className="director-pairs">{rows.map(([a,b])=><div key={a}><span>{a}</span><i aria-hidden="true">→</i><span className="on">{b}</span></div>)}</div>;

export default function DirectorOnboarding({name,onExit,onStart,renderBuddy}){
  const [step,setStep]=useState(0),[controls,setControls]=useState({timeHorizon:"next_year",socialScope:"close"}),[freq,setFreq]=useState(null),[sawIt,setSawIt]=useState(null);
  const [sources,setSources]=useState([]),[buddy,setBuddy]=useState("owl");
  const heading=useRef(null),scroll=useRef(null);
  useEffect(()=>{scroll.current?.scrollTo({top:0});heading.current?.focus({preventScroll:true});},[step]);
  const last=STEPS.length-1;
  const next=()=>setStep(s=>Math.min(last,s+1));
  const back=()=>setStep(s=>Math.max(0,s-1));
  const toggle=(arr,set,id)=>set(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
  const chosen=ASSISTANTS.find(a=>a.id===buddy)||ASSISTANTS[0];
  const title=step===1?(name?name+" 감독님, 촬영장에 어서 오세요":"감독님, 촬영장에 어서 오세요"):TITLES[step];
  return <section ref={scroll} className="wa-screen wa-night director-intro" aria-label="악몽 감독 연습">
    <header className="director-top"><span className="director-kicker">악몽 프로덕션 · 촬영 준비</span><span className="director-count" aria-label={'단계 '+(step+1)+' / '+STEPS.length}>{step+1} / {STEPS.length}</span></header>
    <div className="director-progress" aria-hidden="true">{STEPS.map((s,i)=><span key={s} className={i<=step?"done":""}/>)}</div>
    <div className="director-content" key={step}>
      <div className="director-buddy">{renderBuddy?.(step>=6?buddy:"owl",54)}<p className="director-owl"><small>조감독 {step>=6?chosen.name:"부엉"}</small>{OWL[step]}</p></div>
      <h1 ref={heading} tabIndex={-1} className="director-title">{title}</h1>
      {step===0&&<>
        <p className="director-copy">악몽은 자는 동안 꾸는 <b>무서운 꿈</b>이야. 쫓기거나, 떨어지거나, 이상한 일이 생기기도 해.</p>
        <div className="director-chips" role="group" aria-label="악몽을 꿔 본 적">{DREAM_FREQ.map(x=><button key={x} type="button" className="director-chip" aria-pressed={freq===x} onClick={()=>setFreq(x)}>{x}</button>)}</div>
        <div className="director-note"><b>괜찮아, 기억 안 나도!</b>꿈은 일어났던 일, 보고 들은 것이 섞여서 만들어져. 그래서 우리가 지금부터 악몽을 만들어 볼 거야.</div>
      </>}
      {step===1&&<>
        <Clapper/>
        <p className="director-copy">여기는 <b>악몽 프로덕션</b>. 아이들의 AI 쓴 하루를 필름 삼아 으스스한 악몽 영화를 찍는 촬영장이야.<br/><b>감독은 바로 너</b>. 재료를 잘 모을수록 최고의 악몽이 나와.</p>
        <div className="director-crew">{[["owl","조감독 부엉"],["cat","촬영 모모"],["lamp","조명 꼬마등"]].map(([id,t])=><span key={id}>{renderBuddy?.(id,26)}{t}</span>)}</div>
      </>}
      {step===2&&<>
        <p className="director-copy">악몽은 괴물이 나와서만 무서운 게 아니야. <b>평범한 일</b>이 이상하게 바뀌어서 악몽이 되기도 해. 이런 적 있어?</p>
        <Pairs rows={EVERYDAY}/>
        <div className="director-chips" role="group" aria-label="비슷한 적 있는지">{["나도 비슷한 적 있어","잘 모르겠어"].map(x=><button key={x} type="button" className="director-chip" aria-pressed={sawIt===x} onClick={()=>setSawIt(x)}>{x}</button>)}</div>
      </>}
      {step===3&&<>
        <p className="director-copy">앞에서 본 것처럼 평범한 하루가 악몽이 돼. 그럼 우리 악몽의 재료는?</p>
        <Pairs rows={AI_EXAMPLES}/>
        <div className="director-banner"><b>우리의 재료는 AI야!</b><span>AI를 쓴 평범한 하루를 있는 그대로 적을수록 진짜 같은 악몽이 나와.</span></div>
      </>}
      {step===4&&<>
        <div className="director-chat" aria-label="AI와 나눈 대화 예시"><span className="me">종이별 접는 법 알려 줘</span><span className="ai">종이를 반으로 접어 봐</span></div>
        <p className="director-copy">AI를 쓴 <b>그때 상황</b>이 원본 필름이야. <b>내가 겪은 일만이 아니야.</b> 걱정됐던 일, 주변에서 본 일도 다 돼!</p>
        <div className="director-sources" role="group" aria-label="AI 사용 사례의 종류">{SOURCES.map(([k,t])=><button key={k} type="button" aria-pressed={sources.includes(k)} onClick={()=>toggle(sources,setSources,k)}><small>{k}</small>{t}</button>)}</div>
        <p className="director-small">누구랑·언제·왜였는지까지 담으면 더 좋은 촬영 소재야!</p>
      </>}
      {step===5&&<>
        <div className="director-chat" aria-label="조감독과의 대화 예시"><span className="ai">왜 AI한테 물어봤어?</span><span className="me">종이별을 갖고 싶어서였어</span></div>
        <div className="director-notebook"><b>내 재료 수첩</b><span>· 상황: AI한테 종이별 접는 법을 물어봤어</span><span>· 이유: 종이별을 갖고 싶어서</span><span className="todo">· 기분: (다음 질문에서 적어요)</span></div>
        <p className="director-copy">조감독과 이야기하면 <b>수첩에 메모</b>가 쌓여. 그 메모로 네 악몽이 만들어져.</p>
        <Promise/>
      </>}
      {step===6&&<>
        <div className="director-picks" role="group" aria-label="조감독 고르기">{ASSISTANTS.map(a=><button key={a.id} type="button" aria-pressed={buddy===a.id} onClick={()=>setBuddy(a.id)}>{renderBuddy?.(a.id,56)}<b>{a.name}</b><small>{a.kind}</small></button>)}</div>
        <p className="director-quote" aria-live="polite">“{chosen.line}”</p>
        <p className="director-copy">조감독이 네 이야기를 물어보고 받아 적어 줘. 꿈을 만들 때마다 다른 조감독으로 바꿀 수 있어.</p>
      </>}
      {step===7&&<>
        <div className="director-dialog">오늘 AI를 쓰거나, 누가 쓰는 걸 본 적 있어?<br/>어떤 상황이었는지 들려줘.</div>
        <div className="director-answer">AI한테 종이별 접는 법을 물어봤어.</div>
        <div className="director-chips fixed" aria-label="대답하는 방법"><span>글로 대답하기</span><span>카드 고르기</span><span>사진 붙이기 / 없어</span></div>
        <p className="director-copy">질문은 13개야. 하나씩 대답하면 돼. 비밀 재료로 꿈에 데려갈 물건도 하나 골라. <b>모르겠으면 넘어가기!</b></p>
        <Promise short/>
      </>}
      {step===8&&<>
        <FutureLevers value={controls} onChange={setControls}/>
        <p className="director-small">질문이 끝나면 나와. 미래를 맞히는 게 아니라 상상할 범위야.</p>
      </>}
      {step===9&&<>
        <ol className="director-asks" aria-label="오늘 할 일">{TODO.map((t,i)=><li key={t}><i aria-hidden="true">{i+1}</i>{t}</li>)}</ol>
        <Promise short/>
      </>}
    </div>
    <footer className="director-actions">
      <button className="wa-btn glow full" onClick={step<last?next:onStart}>{BUTTONS[step]}</button>
      <div className="director-nav">{step>0?<button className="director-link" onClick={back}>이전</button>:<span/>}<button className="director-link" onClick={onExit}>{step===last?"꿈 목록으로":"건너뛰기"}</button></div>
    </footer>
  </section>;
}
