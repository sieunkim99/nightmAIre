// nightmAIre 웹앱 (?app) — 7일 가정 연구용 참여자 화면, 모바일 우선.
// 꿈 책장(홈) → 밤마다 조수와 대화로 재료 모으기 → 다음 날 악몽이 동화책으로 도착 → 읽고 What if 카드 → 책장에 꽂기.
// 지금은 프로토타입: 대화는 정해진 대본, 악몽은 평가에서 저장한 결과를 "데모 도착"으로 보여준다 (API 비용 없음).
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ASSISTANTS, SCRIPT, OUTRO, ack, bandForAge } from "./script.js";
import { load, save, clear, demoDreamFor, DAYS, SPINES } from "./store.js";
import "./webapp.css";

export default function WebApp() {
  const [st, setSt] = useState(() => load());
  const [screen, setScreen] = useState(() => (load()?.assistant ? "shelf" : "welcome"));
  const [openDay, setOpenDay] = useState(null);
  const update = (patch) =>
    setSt((s) => {
      const next = { ...(s || {}), ...(typeof patch === "function" ? patch(s || {}) : patch) };
      save(next);
      return next;
    });

  const reset = () => {
    if (!confirm("이 기기의 기록을 지우고 처음부터 시작할까요? (데모용)")) return;
    clear();
    setSt(null);
    setScreen("welcome");
  };

  const assistant = ASSISTANTS.find((a) => a.id === st?.assistant);
  const role = st?.role || "child";
  const days = st?.days || [];

  let body;
  if (screen === "welcome") body = <Welcome onNext={() => setScreen("who")} />;
  else if (screen === "who")
    body = (
      <Who
        onDone={(role, age) => {
          update({ role, age: role === "child" ? age : null, band: role === "child" ? bandForAge(age) : "parent", days: [] });
          setScreen("pick");
        }}
      />
    );
  else if (screen === "pick")
    body = (
      <Pick
        role={role}
        onDone={(id) => {
          update({ assistant: id, startedAt: Date.now() });
          setScreen("shelf");
        }}
      />
    );
  else if (screen === "chat")
    body = (
      <Chat
        role={role}
        assistant={assistant}
        day={days.length + 1}
        onCancel={() => setScreen("shelf")}
        onDone={(input, ingredients, photo) => {
          update((s) => ({ days: [...(s.days || []), { day: (s.days || []).length + 1, input, ingredients, photo, status: "brewing", sentAt: Date.now() }] }));
          setScreen("shelf");
        }}
      />
    );
  else if (screen === "read" && openDay != null)
    body = (
      <Book
        role={role}
        assistant={assistant}
        entry={days[openDay]}
        spine={SPINES[openDay % SPINES.length]}
        onClose={() => setScreen("shelf")}
        onWhatIf={(whatIf) => update((s) => ({ days: s.days.map((d, i) => (i === openDay ? { ...d, whatIf, status: "shelved" } : d)) }))}
      />
    );
  else
    body = (
      <Shelf
        role={role}
        assistant={assistant}
        days={days}
        onTonight={() => setScreen("chat")}
        onArrive={(i) => update((s) => ({ days: s.days.map((d, j) => (j === i ? { ...d, status: "arrived", nightmare: demoDreamFor(role, i) } : d)) }))}
        onOpen={(i) => {
          setOpenDay(i);
          setScreen("read");
        }}
        onReset={reset}
      />
    );

  return (
    <div className={`wa ${role === "parent" ? "wa-parent" : ""}`}>
      <div className="wa-phone">{body}</div>
    </div>
  );
}

/* ── 조수 그림 (단순 도형) ───────────────────────────── */
export function Buddy({ id, size = 56, sleepy = false }) {
  const a = ASSISTANTS.find((x) => x.id === id) || ASSISTANTS[0];
  const eye = sleepy ? <path d="M-6 0 q6 4 12 0" stroke="#2b2540" strokeWidth="2.4" fill="none" strokeLinecap="round" /> : <circle r="3.4" fill="#2b2540" />;
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" aria-hidden="true" className="buddy">
      {a.id === "owl" && (
        <g>
          <path d="M-30 -22 L-22 -42 L-10 -28 Z M30 -22 L22 -42 L10 -28 Z" fill={a.color} />
          <ellipse cx="0" cy="4" rx="32" ry="38" fill={a.color} />
          <ellipse cx="0" cy="14" rx="18" ry="20" fill="#efe7ff" opacity=".7" />
          <circle cx="-12" cy="-10" r="11" fill="#fffbef" />
          <circle cx="12" cy="-10" r="11" fill="#fffbef" />
          <g transform="translate(-12 -10)">{eye}</g>
          <g transform="translate(12 -10)">{eye}</g>
          <path d="M-4 0 L4 0 L0 7 Z" fill="#e8b04a" />
        </g>
      )}
      {a.id === "cat" && (
        <g>
          <path d="M-30 -14 L-26 -44 L-6 -26 Z M30 -14 L26 -44 L6 -26 Z" fill={a.color} />
          <ellipse cx="0" cy="2" rx="34" ry="30" fill={a.color} />
          <g transform="translate(-12 -2)">{eye}</g>
          <g transform="translate(12 -2)">{eye}</g>
          <path d="M-3 8 L3 8 L0 11 Z" fill="#8a4a3a" />
          <path d="M-20 10 L-38 6 M-20 14 L-38 16 M20 10 L38 6 M20 14 L38 16" stroke="#7a4f3e" strokeWidth="1.4" />
        </g>
      )}
      {a.id === "lamp" && (
        <g>
          <circle r="44" fill={a.color} opacity=".18" />
          <path d="M-26 -8 L-14 -40 L14 -40 L26 -8 Z" fill={a.color} />
          <rect x="-4" y="-8" width="8" height="30" fill="#b89a5a" />
          <ellipse cx="0" cy="26" rx="20" ry="6" fill="#b89a5a" />
          <g transform="translate(-8 -24)">{eye}</g>
          <g transform="translate(8 -24)">{eye}</g>
        </g>
      )}
    </svg>
  );
}

/* ── 시작 ───────────────────────────────────────────── */
function Welcome({ onNext }) {
  return (
    <div className="wa-screen wa-night center">
      <div className="stars" />
      <div className="wa-moon" />
      <h1 className="wa-logo">nightm<b>AI</b>re</h1>
      <p className="wa-lede">
        일주일 동안, 오늘 있었던 AI 이야기로
        <br />
        악몽 동화책을 한 권씩 만들어요.
      </p>
      <p className="wa-sub">악몽은 미래의 예언이 아니라 상상이에요.
        <br />그리고 나중에 다시 바꿔 볼 수 있어요.</p>
      <button className="wa-btn glow" onClick={onNext}>시작하기</button>
    </div>
  );
}

function Who({ onDone }) {
  const [role, setRole] = useState(null);
  const [age, setAge] = useState("");
  return (
    <div className="wa-screen wa-night">
      <div className="stars" />
      <h2 className="wa-h">누가 쓰나요?</h2>
      <div className="wa-who">
        <button className={`who-card ${role === "child" ? "on" : ""}`} onClick={() => setRole("child")}>
          <b>나는 아이예요</b>
          <span>오늘 내가 AI를 쓴 이야기</span>
        </button>
        <button className={`who-card ${role === "parent" ? "on" : ""}`} onClick={() => setRole("parent")}>
          <b>저는 보호자예요</b>
          <span>아이가 AI를 쓰는 모습에 대한 생각</span>
        </button>
      </div>
      {role === "child" && (
        <label className="age">
          몇 살이야?
          <div className="age-row">
            {[7, 8, 9, 10, 11, 12, 13, 14, 15].map((n) => (
              <button key={n} className={Number(age) === n ? "on" : ""} onClick={() => setAge(n)}>{n}</button>
            ))}
          </div>
        </label>
      )}
      <p className="wa-note">부모와 아이는 각자 자기 기기에서 따로 써요. 서로의 기록은 보이지 않아요.</p>
      <button className="wa-btn glow" disabled={!role || (role === "child" && !age)} onClick={() => onDone(role, age)}>다음</button>
    </div>
  );
}

function Pick({ role, onDone }) {
  const [id, setId] = useState(null);
  const a = ASSISTANTS.find((x) => x.id === id);
  return (
    <div className="wa-screen wa-night">
      <div className="stars" />
      <h2 className="wa-h">{role === "parent" ? "함께할 꿈 조수를 골라 주세요" : "나랑 팀을 맺을 꿈 조수를 골라 줘"}</h2>
      <p className="wa-sub left">조수가 매일 밤 오늘 이야기를 물어보고, 꿈 공장에 재료를 전해 줘요.</p>
      <div className="pick">
        {ASSISTANTS.map((x) => (
          <button key={x.id} className={`pick-card ${id === x.id ? "on" : ""}`} onClick={() => setId(x.id)} style={{ "--c": x.color }}>
            <Buddy id={x.id} size={72} sleepy={id !== x.id} />
            <b>{x.name}</b>
            <span>{x.kind}</span>
          </button>
        ))}
      </div>
      <div className="pick-say">{a ? <>“{a.line} 잘 부탁해!”</> : " "}</div>
      <button className="wa-btn glow" disabled={!id} onClick={() => onDone(id)}>
        {a ? `${a.with} 팀 맺기` : "조수를 골라 주세요"}
      </button>
    </div>
  );
}

/* ── 꿈 책장 (홈) ───────────────────────────────────── */
function Shelf({ role, assistant, days, onTonight, onArrive, onOpen, onReset }) {
  const today = days.length + 1;
  const brewing = days.findIndex((d) => d.status === "brewing");
  const unread = days.findIndex((d) => d.status === "arrived");
  const done = days.length >= DAYS && brewing < 0 && unread < 0;
  const p = role === "parent";
  const slots = Array.from({ length: DAYS }, (_, i) => days[i]);

  let say, action;
  if (unread >= 0) {
    say = p ? `${unread + 1}일째 꿈이 도착했어요.` : `${unread + 1}일째 꿈이 도착했어! 같이 읽어 보자.`;
    action = <button className="wa-btn" onClick={() => onOpen(unread)}>꿈 동화책 펼치기</button>;
  } else if (brewing >= 0) {
    say = p ? "꿈 공장에서 이야기를 만드는 중이에요. 내일 아침에 도착해요." : "꿈 공장에서 네 꿈을 만드는 중이야. 내일 아침에 도착할 거야.";
    action = (
      <button className="wa-btn ghost" onClick={() => onArrive(brewing)}>
        꿈 도착시키기 <small>데모</small>
      </button>
    );
  } else if (done) {
    say = p ? "일주일 동안 고맙습니다. 가족 모임에서 이 책들을 함께 펼쳐 봐요." : "일주일 동안 책장이 꽉 찼어! 가족 모임 때 같이 펼쳐 보자.";
  } else {
    say = p ? `${today}일째 밤이에요. 오늘 이야기를 들려주세요.` : today === 1 ? "첫 번째 밤이야! 오늘 있었던 AI 이야기를 들려줄래?" : `${today}일째 밤이야. 오늘은 어떤 일이 있었어?`;
    action = <button className="wa-btn glow" onClick={onTonight}>오늘 밤 꿈 재료 모으기</button>;
  }

  return (
    <div className="wa-screen wa-room">
      <header className="room-top">
        <div>
          <div className="room-kicker">{p ? "보호자" : "나의"} 꿈 책장</div>
          <div className="room-day">{Math.min(days.length, DAYS)} / {DAYS}권</div>
        </div>
        <button className="link" onClick={onReset}>처음부터</button>
      </header>

      <div className="shelf">
        {[0, 1].map((row) => (
          <div key={row} className="shelf-row">
            {slots.slice(row * 4, row * 4 + 4).map((d, k) => {
              const i = row * 4 + k;
              if (!d) return <div key={i} className={`wa-bk empty ${i === days.length && brewing < 0 && unread < 0 ? "next" : ""}`}><span>{i + 1}</span></div>;
              if (d.status === "brewing") return <div key={i} className="wa-bk brewing"><span className="zz">z z</span></div>;
              return (
                <button key={i} className={`wa-bk ${d.status === "arrived" ? "new" : ""}`} style={{ "--spine": SPINES[i % SPINES.length] }} onClick={() => onOpen(i)}>
                  <span className="spine-title">{d.nightmare?.title}</span>
                  <span className="spine-day">{i + 1}</span>
                </button>
              );
            })}
            <div className="plank" />
          </div>
        ))}
      </div>

      <div className="buddy-say">
        <Buddy id={assistant?.id} size={60} sleepy={brewing >= 0} />
        <div className="wa-bubble">
          <b>{assistant?.name}</b>
          {say}
        </div>
      </div>
      {action && <div className="room-action">{action}</div>}
    </div>
  );
}

/* ── 밤 대화 ────────────────────────────────────────── */
function Chat({ role, assistant, day, onCancel, onDone }) {
  const steps = SCRIPT[role];
  const [i, setI] = useState(0);
  const [log, setLog] = useState([]);
  const [text, setText] = useState("");
  const [answers, setAnswers] = useState({});
  const [photo, setPhoto] = useState(null); // { name, url }
  const [typing, setTyping] = useState(true);
  const [finished, setFinished] = useState(false);
  const endRef = useRef(null);
  const fileRef = useRef(null);
  const composing = useRef(false);
  const step = steps[i];

  // 조수 말 한 줄씩 등장
  useEffect(() => {
    if (finished || !step) return;
    setTyping(true);
    const t = setTimeout(() => {
      setLog((l) => [...l, ...step.say.map((s) => ({ who: "bot", text: s }))]);
      setTyping(false);
    }, i === 0 ? 500 : 650);
    return () => clearTimeout(t);
  }, [i, finished]);

  useEffect(() => {
    // 새 브라우저에서는 scrollIntoView가 Promise를 돌려주므로 effect에서 값을 반환하지 않는다
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [log, typing]);

  function answer(value, { skip = false } = {}) {
    const v = skip ? "" : value.trim();
    if (!skip && !v) return;
    const next = { ...answers, [step.key]: v };
    setAnswers(next);
    setLog((l) => [...l, { who: "me", text: skip ? "(넘어갈게)" : v }]);
    setText("");
    if (i + 1 < steps.length) {
      setLog((l) => [...l, { who: "bot", text: ack(role, i), small: true }]);
      setI(i + 1);
    } else {
      setFinished(true);
      setTyping(true);
      setTimeout(() => {
        setLog((l) => [...l, ...OUTRO[role].map((s) => ({ who: "bot", text: s }))]);
        setTyping(false);
      }, 600);
    }
  }

  function addChip(c) {
    if (step.choiceOnly) return answer(c);
    setText((t) => (t.trim() ? `${t.trim()} ${c}` : c));
  }

  function onPhoto(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    setPhoto({ name: f.name, url });
    setLog((l) => [...l, { who: "me", photo: url }, { who: "bot", text: role === "parent" ? "화면을 받았어요. 이 사진은 꿈 재료로만 참고하고 저장하지 않아요." : "화면 고마워! 사진은 꿈 재료로만 보고 저장하지 않을게.", small: true }]);
    e.target.value = "";
  }

  function send() {
    const input = { role };
    const ingredients = { assumptions: [], whatIf: "", secret: "", spooky: "mild" };
    for (const [k, v] of Object.entries(answers)) {
      if (k === "ingredient.secret") ingredients.secret = v;
      else if (k === "ingredient.spooky") ingredients.spooky = v === steps.find((x) => x.key === k).chips[1] ? "spooky" : "mild";
      else input[k] = v;
    }
    onDone(input, ingredients, photo ? { attached: true, name: photo.name } : null);
  }

  const filled = Object.keys(answers).length;
  return (
    <div className="wa-screen wa-chat">
      <header className="chat-top">
        <button className="link" onClick={() => confirm("대화를 그만둘까요? 지금까지 답한 내용은 저장되지 않아요.") && onCancel()}>← 책장</button>
        <div className="chat-title">
          <Buddy id={assistant?.id} size={30} />
          {assistant?.name} · {day}일째 밤
        </div>
        <div className="jar" title="모은 재료">
          <div className="jar-fill" style={{ height: `${(filled / steps.length) * 100}%` }} />
        </div>
      </header>

      <div className="chat-log">
        {log.map((m, k) => (
          <div key={k} className={`msg ${m.who} ${m.small ? "small" : ""}`}>
            {m.photo ? <img src={m.photo} alt="첨부한 AI 화면" /> : m.text}
          </div>
        ))}
        {typing && <div className="msg bot typing"><i /><i /><i /></div>}
        <div ref={endRef} />
      </div>

      {finished ? (
        !typing && (
          <div className="chat-input">
            <button className="wa-btn glow full" onClick={send}>꿈 공장에 재료 보내기</button>
          </div>
        )
      ) : (
        !typing && step && (
          <div className="chat-input">
            {step.chips && (
              <div className="wa-chips">
                {step.chips.map((c) => <button key={c} onClick={() => addChip(c)}>{c}</button>)}
              </div>
            )}
            {step.photo && !photo && (
              <button className="photo-btn" onClick={() => fileRef.current?.click()}>
                AI 화면 사진 붙이기 <small>{role === "parent" ? "선택 · 이름이나 얼굴은 가려 주세요" : "안 해도 돼 · 이름이나 얼굴은 가려 줘"}</small>
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPhoto} />
            {!step.choiceOnly && (
              <div className="row">
                <textarea
                  rows={1}
                  value={text}
                  placeholder={role === "parent" ? "편하게 적어 주세요" : "여기에 적어 줘"}
                  onChange={(e) => setText(e.target.value)}
                  onCompositionStart={() => (composing.current = true)}
                  onCompositionEnd={() => (composing.current = false)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !composing.current && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      answer(text);
                    }
                  }}
                />
                <button className="send" disabled={!text.trim()} onClick={() => answer(text)}>보내기</button>
              </div>
            )}
            {step.optional && <button className="link skip" onClick={() => answer("", { skip: true })}>넘어가기</button>}
          </div>
        )
      )}
    </div>
  );
}

/* ── 악몽 동화책 ────────────────────────────────────── */
const BEAT_KO = { familiar: "익숙한 하루", rule: "꿈의 규칙", distortion: "이상한 일", consequence: "그러자", climax: "그리고" };

function Book({ role, assistant, entry, spine, onClose, onWhatIf }) {
  const n = entry.nightmare;
  const tp = n.turningPoint;
  const pages = useMemo(() => ["cover", ...n.scenes.map((_, k) => k), "whatif"], [n]);
  const [p, setP] = useState(0);
  const [shelving, setShelving] = useState(false);
  const page = pages[p];
  const last = p === pages.length - 1;
  const parent = role === "parent";

  return (
    <div className="wa-screen wa-book" style={{ "--spine": spine }}>
      <header className="book-top">
        <button className="link" onClick={onClose}>← 책장</button>
        <div className="dots">{pages.map((_, k) => <i key={k} className={k === p ? "on" : ""} />)}</div>
      </header>

      <div className={`page ${shelving ? "shelving" : ""}`} key={p}>
        {page === "cover" && (
          <div className="cover">
            <div className="cover-day">{entry.day}일째 밤의 꿈</div>
            <h2>{n.title}</h2>
            <p className="cover-premise">{n.premise}</p>
            <p className="cover-rule"><b>이 꿈의 규칙</b>{n.rule}</p>
          </div>
        )}
        {typeof page === "number" && (
          <div className="scene">
            <div className="illus">
              <span>그림 자리</span>
              <p>{n.scenes[page].image}</p>
            </div>
            <div className="beat">{page + 1} · {BEAT_KO[n.scenes[page].beat] || ""}</div>
            <p className="scene-text">{n.scenes[page].text}</p>
            {tp?.scene === page && (
              <div className="rewind">
                <div className="rewind-h">⟲ 되감기 지점</div>
                <p>{tp.moment}</p>
                <p className="rewind-note">{parent ? "이 순간은 가족 모임에서 함께 다시 열어 봐요." : "이 순간은 나중에 가족이랑 같이 다시 열어 볼 거야."}</p>
              </div>
            )}
          </div>
        )}
        {page === "whatif" && <WhatIf role={role} assistant={assistant} initial={entry.whatIf} onSave={(w) => { onWhatIf(w); setShelving(true); setTimeout(onClose, 900); }} />}
      </div>

      {page !== "whatif" && (
        <footer className="book-nav">
          <button className="wa-btn ghost" disabled={p === 0} onClick={() => setP(p - 1)}>이전</button>
          <button className="wa-btn" onClick={() => setP(p + 1)}>{pages[p + 1] === "whatif" ? "다 읽었어요" : "다음"}</button>
        </footer>
      )}
      {last && <button className="link back-read" onClick={() => setP(p - 1)}>이야기 다시 보기</button>}
    </div>
  );
}

// What if 카드 — 1저자 Pipeline 문서의 두 질문 (꿈을 본 뒤): 위험하다고 느끼는지와 이유, 현실이 될 수 있을지
function WhatIf({ role, assistant, initial, onSave }) {
  const parent = role === "parent";
  const [danger, setDanger] = useState(initial?.danger || "");
  const [why, setWhy] = useState(initial?.why || "");
  const [real, setReal] = useState(initial?.real || "");
  const [realWhy, setRealWhy] = useState(initial?.realWhy || "");
  const Q = parent
    ? { a: "이 악몽이 위험하다고 느껴지세요?", aw: "어떤 부분에서 그런가요? (아니라면 왜 아닌가요?)", b: "이 악몽이 현실이 될 수도 있을까요?", bw: "그렇게 생각하는 이유는요?" }
    : { a: "이 꿈, 위험하다고 느껴졌어?", aw: "어떤 부분이 그랬어? 아니라면 왜 아니야?", b: "이 꿈이 진짜로 일어날 수도 있을까?", bw: "왜 그렇게 생각해?" };
  return (
    <div className="whatif">
      <div className="whatif-card">
        <div className="whatif-h">What if 카드</div>
        <div className="q">{Q.a}</div>
        <div className="seg">
          {(parent ? ["네", "조금", "아니요"] : ["응", "조금", "아니"]).map((x) => <button key={x} className={danger === x ? "on" : ""} onClick={() => setDanger(x)}>{x}</button>)}
        </div>
        <textarea rows={2} value={why} onChange={(e) => setWhy(e.target.value)} placeholder={Q.aw} />
        <div className="q">{Q.b}</div>
        <div className="seg">
          {(parent ? ["그럴 것 같아요", "모르겠어요", "아닐 것 같아요"] : ["그럴 것 같아", "모르겠어", "아닐 것 같아"]).map((x) => <button key={x} className={real === x ? "on" : ""} onClick={() => setReal(x)}>{x}</button>)}
        </div>
        <textarea rows={2} value={realWhy} onChange={(e) => setRealWhy(e.target.value)} placeholder={Q.bw} />
      </div>
      <div className="buddy-say small">
        <Buddy id={assistant?.id} size={40} />
        <div className="wa-bubble">{parent ? "정답은 없어요. 느낀 그대로 적어 주세요." : "정답은 없어! 느낀 대로 적어 줘."}</div>
      </div>
      <button className="wa-btn glow full" disabled={!danger || !real} onClick={() => onSave({ danger, why, real, realWhy, at: Date.now() })}>
        책장에 꽂기
      </button>
    </div>
  );
}
