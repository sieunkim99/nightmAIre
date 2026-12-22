import demoDreams from "./demoDreams.json";
import {createDemoSession} from "./demoSession.js";
import FutureLevers from "./FutureLevers.jsx";
import {describeFutureControls} from "../../shared/futureControls.mjs";
// nightmAIre 웹앱 (기본 화면 /) — 7일 가정 연구용 참여자 화면, 모바일 우선.
// 홈(지금까지 만든 꿈 목록) → 꿈 만들기 → 이번 꿈의 조수 고르기 → 대화로 재료 모으기(하루 한 번 이상) → 악몽이 동화책으로 도착 → 읽고 돌아보기 카드.
// 대화는 정해진 대본. 재료를 보내면 서버가 뒤에서 악몽을 만들고(server/dreamJobs.mjs), 앱은 기록을 주기적으로 다시 읽어 도착을 알아챈다.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ASSISTANTS, SCRIPT, voice } from "./script.js";
import { studyDay, DAYS, spineOf, mergeDreams, isDream } from "./store.js";
import { takeCode, forgetCode, fetchMe, saveSoon, retryDream, selectFuture, readPhoto } from "./studyApi.js";
import { sfx, ambient, unlock, isMuted, setMuted, onMuted } from "./sound.js";
import QuestionArt from "./QuestionArt.jsx";
import DirectorOnboarding from "./DirectorOnboarding.jsx";
import Filming from "./Filming.jsx";
import "./webapp.css";

// 들어오는 길은 하나: 연구팀이 준 개인 링크(/?c=코드). 기록은 서버에 저장된다. 링크 없이 열면 안내만 보인다.
const SPLASH_MS = 3000; // 앱을 열 때마다 보이는 첫 화면(스플래시)의 최소 시간
// 서버 기록을 다시 읽는 간격: 만드는 중인 꿈이 있으면 자주, 없으면 가끔 (가족의 꿈 개수 갱신용)
const POLL_BREWING_MS = 6000;
const POLL_IDLE_MS = 20000;
const SPLASH_OUT_MS = 900; // 스플래시가 홈 위에서 서서히 걷히는 시간 (webapp.css의 splash-out과 같게)
const FLIP_MS = 720; // 책장 한 장 넘기는 시간 (webapp.css의 leaf-next / leaf-prev와 같게)

// 휴대폰 키보드: 보이는 영역(visualViewport)만큼만 화면 높이를 잡고(--app-h), 많이 줄었으면 .kb를 붙여 무대를 작게 만든다.
// iOS 사파리는 키보드가 다 올라온 뒤에야 크기를 알려 주고 그동안 페이지를 밀어 올려서, 그때 맞추면 화면이 한 번 튄다.
// 그래서 글 칸에 포커스가 가는 순간 지난번에 잰 키보드 높이(처음엔 어림값)로 미리 줄여 두고, 포커스가 빠지는 순간 바로 되돌린다.
// 키보드가 움직이는 동안에는 레이아웃을 바꾸지 않고, 움직임이 끝난 뒤 한 번만 실제 값으로 맞춘다.
const KB_KEY = "nightmaire_kbh";
function useKeyboardViewport() {
  const [kb, setKb] = useState(false);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const touch = window.matchMedia?.("(pointer: coarse)").matches;
    const root = document.documentElement;
    let full = vv.height;
    let shown = 0;
    let settle = 0;
    let blur = 0;
    let kbH = 0;
    try { kbH = Number(localStorage.getItem(KB_KEY)) || 0; } catch { /* 저장 불가 환경 무시 */ }
    const editing = () => /^(TEXTAREA|INPUT)$/.test(document.activeElement?.tagName || "") && document.activeElement.type !== "file";
    const apply = (h) => {
      h = Math.round(h);
      if (h !== shown) {
        shown = h;
        root.style.setProperty("--app-h", `${h}px`);
      }
      setKb(h < full - 120); // 높이가 같아도 다시 본다 (기준 높이 full이 바뀌었을 수 있다)
    };
    // 크기 변화가 멈춘 뒤 한 번만 실제 값으로 맞춘다
    const measure = () => {
      clearTimeout(settle);
      settle = setTimeout(() => {
        // 글을 쓰는 중이 아니면 지금 높이가 곧 기준이다 (화면 돌리기, 접는 폰, 창 나누기로 줄어든 것을 키보드로 착각하지 않게)
        if (!editing() || vv.height > full) full = vv.height;
        if (editing() && full - vv.height > 120) {
          kbH = Math.round(full - vv.height);
          try { localStorage.setItem(KB_KEY, String(kbH)); } catch { /* */ }
        }
        apply(vv.height);
        if (vv.offsetTop > 1) window.scrollTo(0, 0); // iOS가 밀어 올린 만큼 되돌린다 (끝난 뒤 한 번)
      }, 90);
    };
    const onFocusIn = () => {
      clearTimeout(blur);
      if (!touch || !editing()) return;
      apply(full - (kbH || full * 0.42)); // 키보드가 올라오기 전에 미리 자리를 비운다
      // 키보드가 안 올라오는 기기(블루투스 키보드 등)면 잠시 뒤 실제 크기로 되돌린다
      clearTimeout(settle);
      settle = setTimeout(() => apply(vv.height), 900);
    };
    const onFocusOut = () => {
      clearTimeout(blur);
      blur = setTimeout(() => !editing() && apply(full), 60); // 다음 글 칸으로 옮겨 가는 중이면 그대로 둔다
    };
    const turned = () => { full = 0; kbH = 0; measure(); };
    apply(vv.height);
    vv.addEventListener("resize", measure);
    vv.addEventListener("scroll", measure);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    window.addEventListener("orientationchange", turned);
    return () => {
      clearTimeout(settle);
      clearTimeout(blur);
      vv.removeEventListener("resize", measure);
      vv.removeEventListener("scroll", measure);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("orientationchange", turned);
      root.style.removeProperty("--app-h");
    };
  }, []);
  return kb;
}

export default function WebApp({demoRole}) {
  const demo=useMemo(()=>demoRole?createDemoSession(demoRole,demoDreams):null,[demoRole]);
  const kb = useKeyboardViewport();
  const land = useLandscapePhone();
  const [code] = useState(() => demo ? null : takeCode());
  const [mode, setMode] = useState(() => (demo ? "study" : code ? "loading" : "gate"));
  const [me, setMe] = useState(() => demo?.view() || null);
  const [tries, setTries] = useState(0);
  const [veil, setVeil] = useState(false); // 스플래시가 걷히는 중: 홈을 밑에 깔아 두고 그 위에서 스플래시를 서서히 지운다

  useEffect(() => {
    if (!code) return;
    let alive = true;
    setMode("loading");
    // 스플래시는 불러오기가 빨리 끝나도 SPLASH_MS 동안 보여 주고, 그다음 저절로 홈으로 넘어간다
    const shown = new Promise((r) => setTimeout(r, SPLASH_MS));
    Promise.all([fetchMe(code), shown])
      .then(([m]) => {
        if (!alive) return;
        if (!m) {
          forgetCode();
          return setMode("badlink");
        }
        setMe(m);
        setMode("study");
        setVeil(true);
        setTimeout(() => alive && setVeil(false), SPLASH_OUT_MS);
      })
      .catch(() => alive && setMode("offline"));
    return () => {
      alive = false;
    };
  }, [code, tries]);

  let body;
  if (mode === "study")
    body = (
      <Studio
        profile={{ role: me.role, name: me.name, band: me.band }}
        initial={{ ...me.state, role: me.role, band: me.band }}
        mates={me.family?.mates || []}
        sync={() => demo ? demo.sync() : fetchMe(code)}
        retry={(id) => demo ? demo.retry(id) : retryDream(code, id)}
        choose={(id,selection)=>demo ? demo.choose(id,selection) : selectFuture(code,id,selection)}
        readPhoto={(image) => demo ? Promise.reject(new Error("데모에서는 사진을 읽지 않아요.")) : readPhoto(code, image)}
        persist={(s, onStatus) => demo ? demo.persist(s,onStatus) : saveSoon(code, { welcomed: s.welcomed, directorIntroSeen: s.directorIntroSeen, startedAt: s.startedAt, dayShift: s.dayShift, dreams: s.dreams, reflections: s.reflections }, onStatus)}
      />
    );
  else if (mode === "loading") body = null; // 스플래시는 아래에서 따로 그린다 (걷히는 동안에도 같은 화면이 이어지게)
  else body = <Gate mode={mode} onRetry={() => setTries((t) => t + 1)} />;

  return (
    <div
      className={`wa ${kb ? "kb" : ""}`}
      onPointerDownCapture={unlock}
      onClickCapture={(e) => {
        // 모든 버튼에 누르는 소리. data-sfx로 다른 소리를 고르거나("page" 등) "none"으로 끈다 (그 동작이 직접 소리를 낼 때).
        const b = e.target.closest?.("button");
        if (b && !b.disabled && b.dataset.sfx !== "none") sfx(b.dataset.sfx || "tap");
      }}
    >
      <div className={"wa-phone"+(demo?" demo-session":"")}>
        {demo&&<div className="demo-banner"><span>데모 · 연구 기록으로 전송하지 않아요</span><a href="/">나가기</a></div>}
        {body}
        {(mode === "loading" || veil) && <Splash leaving={veil} />}
        <SoundButton />
      </div>
      {land && (
        <div className="wa-turn" role="alert">
          <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="22" y="10" width="20" height="36" rx="4" />
            <path d="M10 44a24 24 0 0 0 20 12M30 56l-5-5M30 56l-6 3" />
          </svg>
          <p>화면을 세로로 돌려 주세요</p>
        </div>
      )}
    </div>
  );
}

// 뒤로 가기: 글자 없이 화살표만 (내 꿈 목록으로 돌아간다)
// 휴대폰을 가로로 눕혔는지. 이 앱은 세로 화면용이라 가로에서는 "세로로 돌려 주세요"만 보여 준다.
// 화면 방향(screen.orientation)으로 판단한다: 창 크기로 보면 키보드가 올라와 낮아진 세로 화면을 가로로 착각한다. 태블릿은 가로여도 높이가 충분해 그대로 쓴다.
function useLandscapePhone() {
  const read = () => {
    if (!window.matchMedia?.("(pointer: coarse)").matches) return false;
    const type = screen.orientation?.type;
    const land = type ? type.startsWith("landscape") : Math.abs(Number(window.orientation)) === 90;
    return land && Math.min(screen.width, screen.height) < 600;
  };
  const [land, setLand] = useState(read);
  useEffect(() => {
    const on = () => setLand(read());
    screen.orientation?.addEventListener?.("change", on);
    window.addEventListener("orientationchange", on);
    return () => {
      screen.orientation?.removeEventListener?.("change", on);
      window.removeEventListener("orientationchange", on);
    };
  }, []);
  return land;
}

function BackButton({ className = "", onClick }) {
  return (
    <button className={`back ${className}`} aria-label="내 꿈 목록으로 돌아가기" onClick={onClick}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 12H5M11 6l-6 6 6 6" />
      </svg>
    </button>
  );
}

// 소리 켜기/끄기 (모든 화면 오른쪽 위). 한 번 끄면 이 기기에서는 계속 꺼져 있다.
function SoundButton() {
  const [off, setOff] = useState(isMuted());
  useEffect(() => onMuted(setOff), []);
  return (
    <button className={`snd ${off ? "off" : ""}`} data-sfx="none" aria-label={off ? "소리 켜기" : "소리 끄기"} aria-pressed={!off} onClick={() => { setMuted(!off); if (off) sfx("pick"); }}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" />
        {off ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />}
      </svg>
    </button>
  );
}

// 스플래시: 앱을 열 때마다 잠깐 보이는 첫 화면. 버튼 없이 저절로 홈으로 넘어간다.
// 별이 반짝이고 별똥별이 지나가고, 달이 떠오른 뒤 로고가 한 글자씩 나타나고, 조수 셋이 아래에서 빼꼼 올라온다.
// 불러오기가 오래 걸릴 때만 "불러오는 중" 글자가 나온다.
const TWINKLES = [[12, 14, 0], [78, 9, 1.1], [30, 26, 2.3], [88, 30, 0.6], [56, 12, 1.7], [18, 44, 2.9], [70, 48, 0.3], [44, 36, 2.0], [92, 58, 1.4], [8, 66, 0.9]];

function Splash({ leaving = false }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), SPLASH_MS + 1500);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className={`wa-screen wa-night center wa-welcome ${leaving ? "leaving" : ""}`} role="status" aria-label="nightmAIre 여는 중" aria-hidden={leaving || undefined}>
      <div className="stars" />
      {TWINKLES.map(([x, y, d], k) => <i key={k} className="tw" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />)}
      <i className="shoot" />
      <div className="wa-moon wl-moon" />
      <h1 className="wa-logo wl-logo" aria-label="nightmAIre">
        {"nightmAIre".split("").map((ch, k) => (
          <span key={k} className={k === 6 || k === 7 ? "ai" : ""} style={{ animationDelay: `${0.7 + k * 0.07}s` }} aria-hidden="true">{ch}</span>
        ))}
      </h1>
      <p className="ld-text">
        {slow && <>꿈을 불러오는 중이에요<span className="ld-dots"><i>.</i><i>.</i><i>.</i></span></>}
      </p>
      <div className="wl-buddies" aria-hidden="true">
        {ASSISTANTS.map((a, k) => (
          <div key={a.id} className="wl-buddy" style={{ animationDelay: `${1.5 + k * 0.2}s` }}>
            <div style={{ animationDelay: `${k * 0.4}s` }}><Buddy id={a.id} size={76} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Gate({ mode, onRetry }) {
  const text = {
    gate: ["연구팀에게 받은 링크로 들어와 주세요.", "링크를 누르면 내 꿈 목록이 열려요."],
    badlink: ["이 링크로는 꿈 목록을 찾을 수 없어요.", "연구팀에 링크를 다시 받아 주세요."],
    offline: ["지금 꿈 공장에 연결할 수 없어요.", "인터넷 연결을 확인하고 다시 시도해 주세요."],
  }[mode] || [];
  return (
    <div className="wa-screen wa-night center">
      <div className="stars" />
      <div className="wa-moon" />
      <h1 className="wa-logo">nightm<b>AI</b>re</h1>
      <p className="wa-sub">{text.map((t, k) => <React.Fragment key={k}>{k > 0 && <br />}{t}</React.Fragment>)}</p>
      {mode === "offline" && <button className="wa-btn glow" onClick={onRetry}>다시 시도</button>}
    </div>
  );
}

// profile: { role, name, band } — 개인 링크로 들어온 참여자
// 흐름: 홈(지금까지 만든 꿈 목록) → 꿈 만들기 → 이번 꿈의 조수 고르기 → 대화 → 홈
function Studio({ profile, initial, mates: mates0, sync, retry, choose, readPhoto, persist }) {
  const [st, setSt] = useState(initial);
  const [saveStatus, setSaveStatus] = useState("");
  const [screen, setScreen] = useState(() => profile.role === "child" && !initial?.directorIntroSeen && !(initial?.dreams || []).length ? "director-intro" : "home");
  const [openId, setOpenId] = useState(null);
  const [openMate, setOpenMate] = useState(null); // 읽고 있는 가족의 꿈 { m: 가족 순번, id }
  const [buddyId, setBuddyId] = useState(null); // 이번 꿈을 같이 만드는 조수
  const [mates, setMates] = useState(mates0); // 같은 가족의 다른 사람이 만든 꿈 개수
  const update = (patch) =>
    setSt((s) => {
      const next = { ...(s || {}), ...(typeof patch === "function" ? patch(s || {}) : patch) };
      persist(next, setSaveStatus);
      return next;
    });

  const role = profile.role || st?.role || "child";
  const name = profile.name || "";
  const dreams = st?.dreams || [];
  const day = studyDay(st); // DAYS를 넘으면 연구 끝
  const today = Math.min(day, DAYS);
  const buddyOf = (id) => ASSISTANTS.find((a) => a.id === id) || null;
  const setDream = (id, patch) => update((s) => ({ dreams: s.dreams.map((d) => (d.id === id ? { ...d, ...patch } : d)) }));
  const begin = () => update((s) => ({ welcomed: true, startedAt: s.startedAt || Date.now(), dreams: s.dreams || [], dayShift: s.dayShift || 0 }));

  const dreamsRef = useRef(dreams);
  dreamsRef.current = dreams;
  // 서버 기록을 받아 화면에 합친다 (저장은 하지 않는다: 서버가 이미 가진 내용이다). 새로 도착한 꿈이 있으면 소리를 낸다.
  const absorb = (m) => {
    if (!m) return;
    setMates(m.family?.mates || []);
    const before = dreamsRef.current;
    const server = m.state?.dreams || [];
    if (server.some((d) => d.status === "arrived" && before.find((x) => x.id === d.id)?.status === "brewing")) sfx("ding");
    setSt((s) => ({ ...s, dreams: mergeDreams(s?.dreams || [], server) }));
  };
  // 주기적으로 다시 읽는다: 꿈 도착, 가족의 꿈 개수. 화면이 가려져 있으면 쉰다. 재료를 모으는 동안에는 읽지 않는다.
  const brewing = dreams.some((d) => d.status === "brewing");
  useEffect(() => {
    if (screen === "chat" || screen === "pick" || screen === "director-intro") return;
    let alive = true;
    const tick = () => document.visibilityState === "visible" && sync().then((m) => alive && absorb(m)).catch(() => {});
    const id = setInterval(tick, brewing ? POLL_BREWING_MS : POLL_IDLE_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      alive = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [brewing, screen]);

  // 처음 들어온 날이 1일째가 된다
  useEffect(() => {
    if (!initial?.startedAt) begin();
  }, []);

  // 배경음은 재료 모으기와 책 읽기에서만
  useEffect(() => {
    ambient(screen === "chat" || screen === "read" || screen === "flow");
  }, [screen]);
  useEffect(() => () => ambient(false), []);

  let body;
  const leaveDirectorIntro = (next) => {if (!st?.directorIntroSeen) update({directorIntroSeen:true});setScreen(next);};
  if (screen === "director-intro")
    body = <DirectorOnboarding name={name} onExit={()=>leaveDirectorIntro("home")} onStart={()=>leaveDirectorIntro(day>DAYS?"home":"pick")} renderBuddy={(id,size)=><Buddy id={id} size={size}/>}/>;
  else if (screen === "pick")
    body = (
      <Pick
        role={role}
        first={!dreams.length}
        initial={buddyId}
        onBack={() => setScreen("home")}
        onDone={(id) => {
          setBuddyId(id);
          setScreen("chat");
        }}
      />
    );
  else if (screen === "chat")
    body = (
      <Chat
        role={role}
        assistant={buddyOf(buddyId)}
        day={today}
        nth={dreams.filter((d) => d.day === today).length + 1}
        readPhoto={readPhoto}
        onCancel={() => setScreen("home")}
        onDone={(input, ingredients, photo) => {
          const id = `d${Date.now().toString(36)}`;
          update((s) => ({ dreams: [...(s.dreams || []), { id, day: today, assistant: buddyId, input, ingredients, photo, status: "brewing", sentAt: Date.now() }] }));
          // 꿈을 보내면 홈으로 가지 않는다: 기다리기 → (미래 고르기) → 읽기 → 돌아보기 카드까지 이어서 한다
          setOpenId(id);
          setScreen("flow");
        }}
      />
    );
  else if (screen === "flow" && dreams.some((d) => d.id === openId)) {
    // 방금 보낸 꿈의 흐름. 꿈의 상태에 따라 화면이 바뀌고, 돌아보기 카드를 다 써야 홈으로 간다(뒤로 가기 없음).
    // 꿈을 만들지 못했을 때(failed·held·thin·skipped)만 안내를 보고 홈으로 갈 수 있다.
    const k = dreams.findIndex((d) => d.id === openId);
    const d = dreams[k];
    const buddy = buddyOf(d.assistant) || ASSISTANTS[0];
    if (d.status === "brewing") body = <Waiting role={role} assistant={buddy} filming={!!d.picked} />;
    else if (d.status === "choosing") body = <FutureSelector key={d.id} entry={d} role={role} onSelect={async (selection) => { if (!selection.skip) setDream(d.id, { picked: true }); absorb(await choose(d.id, selection)); }} />;
    else if (d.nightmare)
      body = <Book locked role={role} assistant={buddy} entry={d} spine={spineOf(dreams, k)} onClose={() => setScreen("home")} onWhatIf={(whatIf) => setDream(openId, { whatIf, status: "shelved" })} />;
    else
      body = (
        <Notice
          role={role}
          assistant={buddy}
          entry={d}
          onClose={() => setScreen("home")}
          onNew={() => setScreen("pick")}
          onRetry={() => {
            setSt((s) => ({ ...s, dreams: s.dreams.map((x) => (x.id === d.id ? { ...x, status: "brewing", sentAt: Date.now() } : x)) }));
            retry(d.id).then(absorb).catch(() => sync().then(absorb).catch(() => {}));
          }}
        />
      );
  } else if (screen === "read" && dreams.some((d) => d.id === openId)) {
    const k = dreams.findIndex((d) => d.id === openId);
    body = (
      <Book
        role={role}
        assistant={buddyOf(dreams[k].assistant) || buddyOf(st?.assistant) || ASSISTANTS[0]}
        entry={dreams[k]}
        spine={spineOf(dreams, k)}
        onClose={() => setScreen("home")}
        onWhatIf={(whatIf) => setDream(openId, { whatIf, status: "shelved" })}
      />
    );
  } else if (screen === "readmate" && mates[openMate?.m]?.shared?.some((d) => d.id === openMate.id)) {
    // 가족의 꿈 읽기. 내가 쓴 카드는 내 기록(reflections)에만 남는다: 꿈 주인에게는 보이지 않고, 주인이 쓴 카드도 나에게 오지 않는다.
    const mate = mates[openMate.m];
    const k = mate.shared.findIndex((d) => d.id === openMate.id);
    const d = mate.shared[k];
    body = (
      <Book
        role={role}
        owner={mateLabel(mate)}
        assistant={buddyOf(d.assistant) || ASSISTANTS[0]}
        entry={{ ...d, whatIf: st?.reflections?.[d.id] }}
        spine={spineOf(mate.shared, k)}
        onClose={() => setScreen("home")}
        onWhatIf={(whatIf) => update((s) => ({ reflections: { ...(s.reflections || {}), [d.id]: whatIf } }))}
      />
    );
  } else if (screen === "future" && dreams.some(d=>d.id===openId)) {
    const entry=dreams.find(d=>d.id===openId);
    body=<FutureSelector key={entry.id} entry={entry} role={role} onBack={()=>setScreen("home")} onSelect={async selection=>{absorb(await choose(entry.id,selection));setScreen("home");}}/>;
  } else if (screen === "notice" && dreams.some((d) => d.id === openId)) {
    const d = dreams.find((x) => x.id === openId);
    body = (
      <Notice
        role={role}
        assistant={buddyOf(d.assistant) || ASSISTANTS[0]}
        entry={d}
        onClose={() => setScreen("home")}
        onNew={() => setScreen("pick")}
        onRetry={() => {
          setSt((s) => ({ ...s, dreams: s.dreams.map((x) => (x.id === d.id ? { ...x, status: "brewing", sentAt: Date.now() } : x)) }));
          setScreen("home");
          retry(d.id).then(absorb).catch(() => sync().then(absorb).catch(() => {}));
        }}
      />
    );
  } else
    body = (
      <Home
        mates={mates}
        role={role}
        name={name}
        dreams={dreams}
        day={day}
        reflections={st?.reflections || {}}
        dreamBy={st?.dreamBy || ""}
        onOpenMate={(m, id) => {
          setOpenMate({ m, id });
          setScreen("readmate");
        }}
        saveStatus={saveStatus}
        onMake={() => setScreen("pick")}
        onIntro={role==="child"?()=>setScreen("director-intro"):undefined}
        onOpen={(id) => {
          setOpenId(id);
          const d=dreams.find(d=>d.id===id); setScreen(d?.status==="choosing"?"future":d?.nightmare?"read":"notice");
        }}
      />
    );

  // 보호자는 같은 구조에 조금 차분한 색 (.wa-parent가 색 변수를 바꾼다)
  return <div className={role === "parent" ? "wa-parent" : ""} style={{ display: "contents" }}>{body}</div>;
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

// 꿈을 만들 때마다 이번 꿈을 같이 만들 조수를 고른다
function Pick({ role, first, initial, onBack, onDone }) {
  const [id, setId] = useState(initial);
  const a = ASSISTANTS.find((x) => x.id === id);
  const p = role === "parent";
  return (
    <div className="wa-screen wa-night">
      <div className="stars" />
      <BackButton className="back-home" onClick={onBack} />
      <h2 className="wa-h">{p ? "감독님, 이번 꿈은 어느 조감독과 만들까요?" : "감독, 이번 꿈은 누구랑 만들까?"}</h2>
      <p className="wa-sub left">
        {first
          ? p ? "여기서는 꿈을 만드는 사람을 감독이라고 불러요. 조감독이 오늘 이야기를 물어보고 재료를 모아 줘요." : "조감독이 오늘 이야기를 물어보고 재료를 모아 줘. 꿈을 만들 때마다 다른 조감독을 골라도 돼."
          : p ? "꿈마다 다른 조감독을 고를 수 있어요." : "꿈마다 다른 조감독이랑 만들 수 있어."}
      </p>
      <div className="pick">
        {ASSISTANTS.map((x) => (
          <button key={x.id} data-sfx={`pick-${x.id}`} className={`pick-card ${id === x.id ? "on" : ""}`} onClick={() => setId(x.id)} style={{ "--c": x.color }}>
            <Buddy id={x.id} size={72} sleepy={id !== x.id} />
            <b>{x.name}</b>
            <span>{x.kind}</span>
          </button>
        ))}
      </div>
      {a ? (
        <div className="pick-info" key={a.id} style={{ "--c": a.color }}>
          <div className="pick-say">“{a.line}”</div>
          <div className="pick-tags">{a.tags.map((t) => <span key={t}>{t}</span>)}</div>
          <p className="pick-about">{a.about[p ? 1 : 0]}</p>
        </div>
      ) : (
        <p className="pick-hint">{p ? "조감독을 누르면 어떤 말투인지 볼 수 있어요." : "조감독을 누르면 어떤 말투인지 볼 수 있어."}</p>
      )}
      <button className="wa-btn glow" disabled={!id} onClick={() => onDone(id)}>
        {a ? `${a.with} 꿈 만들기` : p ? "조감독을 골라 주세요" : "조감독을 골라 줘"}
      </button>
    </div>
  );
}

/* ── 홈: 지금까지 만든 꿈 목록 ─────────────────────────
   날짜별로 묶어 최근 것부터 보여 주고, 아래에 늘 '꿈 만들기' 버튼이 있다 (하루 한 권 이상, 몇 권이든).
   위쪽 7칸은 날짜별로 꿈을 만들었는지 보여 준다. */
const STATUS = {
  brewing: ["만드는 중", "준비되면 알려줄게요"],
  choosing: ["미래 선택", "눌러서 상상할 미래 고르기"],
  skipped: ["건너뜀", ""],
  failed: ["도착하지 못함", "눌러서 다시 보내기"],
  held: ["만들지 않은 꿈", ""],
  thin: ["재료가 모자람", ""],
  arrived: ["새 꿈 도착", "눌러서 읽어 보세요"],
  shelved: ["읽음", ""],
};

// 악몽이 없는 꿈의 카드 제목 [아이, 보호자]
const NO_TITLE = {
  brewing: ["꿈을 만드는 중", "꿈을 만드는 중이에요"],
  choosing: ["고른 설정으로 이야기가 왔어!", "상상할 미래를 골라 주세요"],
  skipped: ["이번 꿈은 건너뛰었어", "이번 꿈은 건너뛰었어요"],
  failed: ["꿈이 도착하지 못했어", "꿈이 도착하지 못했어요"],
  held: ["꿈으로 만들지 않은 이야기", "꿈으로 만들지 않은 이야기"],
  thin: ["꿈이 만들어지지 않았어", "꿈이 만들어지지 않았어요"],
};

// 일주일을 별자리처럼 보여 준다: 하루가 별 하나, 꿈을 만든 날은 밝은 별(숫자는 만든 꿈 수), 오늘은 고리가 반짝인다.
const SKY_Y = [36, 22, 32, 16, 28, 18, 34];
function WeekSky({ dreams, today, over }) {
  const pts = SKY_Y.map((y, k) => [24 + k * 48, y]);
  const upto = over ? DAYS : today;
  const line = (a) => a.map(([x, y]) => `${x},${y}`).join(" ");
  return (
    <svg className="sky" viewBox="0 0 336 72" role="img" aria-label="날짜별로 만든 꿈">
      <polyline className="sky-line" points={line(pts)} />
      {upto > 1 && <polyline className="sky-line done" points={line(pts.slice(0, upto))} />}
      {pts.map(([x, y], k) => {
        const d = k + 1;
        const n = dreams.filter((v) => v.day === d).length;
        const isToday = d === today && !over;
        return (
          <g key={d} className={`sky-day ${n ? "on" : ""} ${isToday ? "today" : ""} ${d > upto ? "later" : ""}`}>
            {isToday && <circle className="sky-halo" cx={x} cy={y} r="15" />}
            <circle className="sky-dot" cx={x} cy={y} r={n ? 10.5 : isToday ? 8 : d > upto ? 3 : 5} />
            {n > 0 && <text className="sky-n" x={x} y={y + 4}>{n}</text>}
            <text className="sky-label" x={x} y="66">{isToday ? "오늘" : `${d}일`}</text>
          </g>
        );
      })}
    </svg>
  );
}

// 밀어서 볼 수 있는 칸. 더 볼 것이 남은 쪽 가장자리를 흐리게 하고(세로는 안내 단추도) 끝에 닿으면 지운다.
function Edge({ axis, className, more, children }) {
  const ref = useRef(null);
  const [rest, setRest] = useState(false);
  useEffect(() => {
    const el = ref.current;
    const check = () => setRest(axis === "x" ? el.scrollLeft + el.clientWidth < el.scrollWidth - 6 : el.scrollTop + el.clientHeight < el.scrollHeight - 6);
    check();
    el.addEventListener("scroll", check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);
    [...el.children].forEach((c) => ro.observe(c));
    return () => { el.removeEventListener("scroll", check); ro.disconnect(); };
  });
  const scroller = <div ref={ref} className={`${className} ${rest ? "has-more" : ""}`}>{children}</div>;
  if (axis === "x" || !more) return scroller;
  return (
    <div className="edge-wrap">
      {scroller}
      {rest && (
        <button className="edge-more" onClick={() => ref.current.scrollBy({ top: ref.current.clientHeight * 0.7, behavior: "smooth" })}>
          {more}
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      )}
    </div>
  );
}

// 가족을 부르는 말: 보호자는 관계(엄마), 아이는 이름
const mateLabel = (m) => (m.role === "parent" ? m.relation || "보호자" : m.name);
// 가족의 꿈에 쓰는 카드는 꿈 주인에게 보이지 않는다는 안내 (who: 꿈 주인을 부르는 말)
const privateNote = (who, parent) => (parent ? `이 돌아보기 카드는 ${who}에게 보이지 않아요. 연구자만 볼 수 있어요.` : `이 돌아보기 카드는 ${who}한테 안 보여. 연구 선생님만 볼 수 있어.`);
const sameDay = (t) => new Date(t).toDateString() === new Date().toDateString();

function Home({ role, name, dreams, mates = [], day, reflections = {}, dreamBy = "", saveStatus, onMake, onOpen, onOpenMate, onIntro }) {
  const p = role === "parent";
  // n일째의 실제 날짜: 시작 날짜(연구자가 대시보드에 넣은 날, 없으면 처음 들어온 날)에서 센다. 오늘이 day일째이므로 오늘에서 거꾸로 센다.
  const dateOf = (n) => { const t = new Date(); t.setDate(t.getDate() + n - day); return `${t.getMonth() + 1}월 ${t.getDate()}일`; };
  const [who, setWho] = useState(-1); // 보고 있는 책장: -1 = 내 책장, 0… = 가족
  const mate = mates[who];
  const over = day > DAYS;
  const today = Math.min(day, DAYS);
  const made = dreams.filter(isDream); // 못 만든 꿈은 개수에 세지 않는다
  const todayCount = made.filter((d) => d.day === today).length;
  // 선반은 일곱 칸을 미리 놓아 둔다(1일째가 맨 위). 7일을 넘겨 만든 꿈이 있으면 그 칸만 더 붙인다.
  const days = [...new Set([...Array.from({ length: DAYS }, (_, k) => k + 1), ...dreams.map((d) => d.day)])].sort((a, b) => a - b);
  // 들어오면 오늘 칸이 보이게 내려 둔다
  const todayRef = useRef(null);
  useEffect(() => {
    const el = todayRef.current;
    const list = el?.closest(".home-list");
    if (list) list.scrollTop = Math.max(0, el.offsetTop - 16);
    // 방금 보낸 꿈이 있으면(재료를 다 넣고 돌아온 직후) 그 책이 보이게 맞춘다
    const just = dreams.filter((d) => Date.now() - (d.sentAt || 0) < 20000).pop();
    if (just) list?.querySelector(`[data-dream="${just.id}"]`)?.scrollIntoView({ block: "center", inline: "center" });
  }, [today]);
  // 새 꿈을 만들었거나(책이 새로 놓임) 꿈이 도착하면(책이 빛남) 그 책이 보이게 선반을 위아래·옆으로 옮긴다.
  // 화면에 들어올 때 이미 있던 책에는 움직이지 않는다(그때는 위에서 오늘 칸으로 맞춘다).
  const seen = useRef(null);
  useEffect(() => {
    const now = new Map(dreams.map((d) => [d.id, d.status]));
    const before = seen.current;
    seen.current = now;
    if (!before) return;
    const fresh = dreams.filter((d) => !before.has(d.id) || (["arrived", "choosing"].includes(d.status) && before.get(d.id) !== d.status)).pop();
    if (!fresh) return;
    const el = todayRef.current?.closest(".home-list")?.querySelector(`[data-dream="${fresh.id}"]`);
    el?.scrollIntoView({ block: "center", inline: "center", behavior: reducedMotion() ? "auto" : "smooth" });
  }, [dreams]);

  // 오늘 할 일 세 가지: 오늘 꿈 만들기(약속 시간까지) · 내 꿈 카드 모두 쓰기 · 가족의 꿈 카드 하나 이상 쓰기
  const mineLeft = dreams.filter((d) => d.nightmare && !d.whatIf);
  const others = mates.flatMap((m, k) => (m.shared || []).map((d) => ({ d, k })));
  const othersLeft = others.filter(({ d }) => !reflections[d.id]);
  const othersToday = others.filter(({ d }) => reflections[d.id]?.at && sameDay(reflections[d.id].at)).length;
  const late = dreamBy && !todayCount && new Date().toTimeString().slice(0, 5) > dreamBy;
  const other = mates[0] ? mateLabel(mates[0]) : "";
  // 게임의 일일 퀘스트처럼: 머리의 작은 단추(진행 점 3개)를 누르면 목록이 올라오고, 책장 아래에는 "다음 할 일" 한 줄만 둔다.
  const tasks = [
    { done: todayCount > 0, late, title: p ? "오늘의 꿈 만들기" : "오늘 꿈 만들기", sub: todayCount > 0 ? `${todayCount}개 만들었어${p ? "요" : ""}` : dreamBy ? `${dreamBy}까지` : p ? "하루에 하나 이상" : "하루에 하나 넘게", go: onMake },
    { done: !mineLeft.length, title: p ? "내 꿈 읽고 돌아보기 카드 쓰기" : "내 꿈 읽고 돌아보기 카드 쓰기", sub: mineLeft.length ? `${mineLeft.length}개 남음` : dreams.some((d) => d.whatIf) ? "모두 썼어" + (p ? "요" : "") : p ? "꿈이 도착하면 써요" : "꿈이 도착하면 쓰자", go: mineLeft.length ? () => { setWho(-1); onOpen(mineLeft[0].id); } : undefined },
    ...(mates.length ? [{ done: othersToday > 0, title: `${other} 꿈 읽고 돌아보기 카드 쓰기`, sub: othersToday > 0 ? `오늘 ${othersToday}개 썼어${p ? "요" : ""}` : othersLeft.length ? (p ? "하루에 하나 이상" : "하루에 하나 넘게") : p ? "꿈이 도착하면 써요" : "꿈이 도착하면 쓰자", note: privateNote(other, p), go: othersLeft.length ? () => onOpenMate(othersLeft[0].k, othersLeft[0].d.id) : undefined }] : []),
  ];
  const doneCount = tasks.filter((t) => t.done).length;
  const [quests, setQuests] = useState(false);

  let hint;
  if (over) hint = p ? "일주일 동안 함께해 주셔서 고맙습니다." : made.length > 1 ? `일주일 동안 꿈을 ${made.length}개나 만들었어!` : "일주일 동안 함께해 줘서 고마워!";
  else if (!todayCount) hint = p ? "오늘의 꿈을 아직 만들지 않았어요." : "오늘 꿈을 아직 안 만들었어.";
  else hint = p ? "다른 이야기가 떠오르면 하나 더 만들 수 있어요." : "다른 이야기가 있으면 하나 더 만들자!";

  return (
    <div className="wa-screen wa-home">
      <header className="home-top">
        <div className="home-meta">
          <span className="home-pill">{over ? "7일 완료" : `7일 중 ${today}일째`}</span>
          {saveStatus === "error" && <span className="save-err">저장 안 됨, 인터넷 확인</span>}
          {onIntro&&<button type="button" className="director-replay" onClick={onIntro}>감독 안내</button>}
        </div>
        <div className="home-headline">
          <h1 className="home-title">{name ? (p ? `${name} 님의` : `${name}의`) : "나의"} 꿈</h1>
        </div>
        <WeekSky dreams={made} today={today} over={over} />
      </header>

      {/* 누구의 책장을 볼지 + 꿈 개수(머리에 따로 있던 개수를 여기로 합침). 가족의 책장에는 다 만들어진 꿈만 놓인다. 점은 오늘 할 일(가족의 꿈에 돌아보기 카드 하나)을 아직 안 했고 쓸 꿈이 있을 때만 붙는다. */}
      {mates.length > 0 && (
        <div className="home-tabs" role="tablist">
          <button role="tab" aria-selected={who < 0} className={who < 0 ? "on" : ""} onClick={() => setWho(-1)} aria-label={`내 책장, 꿈 ${made.length}개`}>내 책장<b>{made.length}</b></button>
          {mates.map((m, k) => {
            const left = (m.shared || []).filter((d) => !reflections[d.id]).length;
            return <button key={k} role="tab" aria-selected={who === k} className={who === k ? "on" : ""} onClick={() => setWho(k)} aria-label={`${mateLabel(m)} 책장, 꿈 ${m.dreams}개${left && !othersToday ? ", 오늘 돌아보기 카드를 아직 안 썼어요" : ""}`}>{mateLabel(m)} 책장<b>{m.dreams}</b>{left > 0 && !othersToday && <i className="dot" aria-hidden="true" />}</button>;
          })}
        </div>
      )}

      {mate && (
        <Edge axis="y" className="home-list" key={`mate${who}`} more={p ? "아래에 선반이 더 있어요" : "아래에 선반이 더 있어"}>
          {!mate.shared?.length && <p className="shelf-none">{p ? `${mateLabel(mate)}의 꿈이 도착하면 여기에 놓여요.` : `${mateLabel(mate)} 꿈이 도착하면 여기에 놓일 거야.`}</p>}
          {[...new Set((mate.shared || []).map((d) => d.day))].sort((a, b) => a - b).map((d) => (
            <section key={d} className="shelf">
              <h3 className="shelf-label">{d}일째 <span>({dateOf(d)})</span></h3>
              <Edge axis="x" className="shelf-books">
                {mate.shared.map((x, i) => ({ x, i })).filter(({ x }) => x.day === d).reverse().map(({ x, i }) => {
                  const b = ASSISTANTS.find((a) => a.id === x.assistant);
                  const done = Boolean(reflections[x.id]);
                  return (
                    <button key={x.id} data-dream={x.id} className={`bk shared ${done ? "" : "todo"}`} style={{ "--spine": spineOf(mate.shared, i) }} onClick={() => onOpenMate(who, x.id)} aria-label={`${mateLabel(mate)}의 꿈, ${x.nightmare.title}, ${done ? "돌아보기 카드 씀" : "돌아보기 카드 안 씀"}`}>
                      {!done && <span className="bk-new">{p ? "읽어 보기" : "읽어 봐"}</span>}
                      <span className="bk-title">{x.nightmare.title}</span>
                      <span className="bk-foot">
                        <em className="bk-st">{done ? "돌아보기 카드 씀" : p ? "눌러서 읽기" : "눌러서 읽어 봐"}</em>
                        {b && <span className="bk-buddy"><Buddy id={b.id} size={22} /></span>}
                      </span>
                    </button>
                  );
                })}
              </Edge>
              <div className="shelf-plank" />
            </section>
          ))}
        </Edge>
      )}

      {!mate && <Edge axis="y" className="home-list" more={p ? "아래에 선반이 더 있어요" : "아래에 선반이 더 있어"}>
        {/* 책장: 하루가 선반 한 칸. 꿈은 표지가 보이게 선반 위에 세워 둔다. */}
        {days.map((d) => {
          const books = dreams.map((x, i) => ({ x, i })).filter(({ x }) => x.day === d).reverse();
          const isToday = d === today && !over;
          const later = d > today || (over && !books.length);
          return (
            <section key={d} ref={isToday ? todayRef : null} className={`shelf ${isToday ? "today" : ""} ${later && !books.length ? "later" : ""}`}>
              {/* 하루 = 선반 한 칸. 책이 많으면 옆으로 밀어서 본다(세 권이 차도 빈자리가 남아 더 놓을 수 있어 보이게). */}
              <h3 className="shelf-label">{isToday ? `오늘 · ${d}일째` : `${d}일째`} <span>({dateOf(d)})</span></h3>
              {!books.length && (
                <div className="shelf-empty">
                  {isToday ? (p ? "오늘의 꿈을 여기에 놓을 거예요" : "오늘 꿈을 여기에 놓을 거야") : later ? "" : p ? "이날은 꿈을 만들지 않았어요" : "이날은 꿈을 안 만들었어"}
                </div>
              )}
              {books.length > 0 && <Edge axis="x" className="shelf-books">
                {books.map(({ x, i }) => {
                  const [label] = STATUS[x.status] || [x.status];
                  const b = ASSISTANTS.find((a) => a.id === x.assistant);
                  const clickable = x.status !== "brewing";
                  const Tag = clickable ? "button" : "div";
                  const title = x.nightmare?.title || NO_TITLE[x.status]?.[p ? 1 : 0] || "";
                  return (
                    <Tag key={x.id} data-dream={x.id} className={`bk ${x.status}`} style={{ "--spine": spineOf(dreams, i) }} onClick={clickable ? () => onOpen(x.id) : undefined} aria-label={`${title}, ${label}${b ? `, ${b.with} 만든 꿈` : ""}`}>
                      {x.status === "arrived" && <span className="bk-new">새 꿈</span>}
                      {x.status === "choosing" && <span className="bk-new">{p ? "고르기" : "골라 줘"}</span>}
                      <span className="bk-title">{title}</span>
                      <span className="bk-foot">
                        <em className="bk-st">{x.status === "brewing" ? <span className="zz">z</span> : null}{x.status === "arrived" ? (p ? "눌러서 읽기" : "눌러서 읽어 봐") : x.status === "choosing" ? (p ? "눌러서 고르기" : "눌러서 골라 봐") : label}</em>
                        {b && <span className="bk-buddy"><Buddy id={b.id} size={22} sleepy={x.status === "brewing"} /></span>}
                      </span>
                    </Tag>
                  );
                })}
              </Edge>}
              <div className="shelf-plank" />
            </section>
          );
        })}
      </Edge>}

      {quests && (
        <div className="quest-back" onClick={() => setQuests(false)}>
          <section className="quest-sheet" role="dialog" aria-label="오늘 할 일" onClick={(e) => e.stopPropagation()}>
            <header>
              <h2>오늘 할 일</h2>
              <b>{doneCount} / {tasks.length}</b>
              <button className="quest-x" onClick={() => setQuests(false)} aria-label="닫기">닫기</button>
            </header>
            <ol>
              {tasks.map((t, k) => (
                <li key={k} className={`${t.done ? "done" : ""} ${t.late ? "late" : ""}`}>
                  <i aria-hidden="true">{t.done ? "✓" : k + 1}</i>
                  <div><strong>{t.title}</strong><small>{t.sub}</small>{t.note && <small className="quest-private">{t.note}</small>}</div>
                  {t.done ? <span className="quest-done">{p ? "했어요" : "했어"}</span> : t.go && <button className="quest-go" onClick={() => { setQuests(false); t.go(); }}>하러 가기</button>}
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}

      <div className="home-bottom">
        {over && <p className="home-hint">{hint}</p>}
        {/* 왼쪽: 오늘 할 일(진행 점), 오른쪽: 꿈 만들기 */}
        {!over && (
          <div className="home-actions">
            <button className={`quest-btn ${doneCount === tasks.length ? "all" : ""}`} onClick={() => setQuests(true)} aria-label={`오늘 할 일 ${tasks.length}개 중 ${doneCount}개 함`}>
              <span>오늘 할 일</span>
              <span className="pips" aria-hidden="true">{tasks.map((t, k) => <i key={k} className={t.done ? "on" : ""} />)}</span>
            </button>
            <button className="wa-btn glow full" onClick={onMake}>꿈 만들기</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── 밤 대화 ────────────────────────────────────────── */
// 채팅 대신 게임의 대화 장면처럼: 밤 배경 가운데 조수가 있고, 아래 대사 상자에 질문이 하나씩 나온다.
// 답하면 재료 카드가 병으로 날아가 쌓이고, 다 모으면 병을 꿈 공장으로 보낸다.
// 지나간 답은 '수첩'에서 다시 볼 수 있다. 점수·시간 제한 같은 보상 요소는 넣지 않는다 (답을 서두르지 않게).
// 사진을 서버로 보내기 전에 줄인다: 긴 변 1600px, JPEG. 글자를 읽을 수 있을 만큼은 남긴다. → data URL
async function shrinkPhoto(file) {
  const img = await new Promise((ok, no) => { const el = new Image(); el.onload = () => ok(el); el.onerror = no; el.src = URL.createObjectURL(file); });
  const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * k);
  c.height = Math.round(img.naturalHeight * k);
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(img.src);
  let out = c.toDataURL("image/jpeg", 0.82);
  if (out.length > 2_600_000) out = c.toDataURL("image/jpeg", 0.6);
  return out;
}
// 사진에서 읽은 대화를 "AI한테 뭐라고 부탁했어? AI는 뭐라고 해 줬어?"의 답으로 쓸 글
const readingText = (r) => [r.asked && `내가 부탁한 것: ${r.asked}`, r.answered && `AI가 해 준 말: ${r.answered}`].filter(Boolean).join("\n");

function Chat({ role, assistant, day, nth, readPhoto, onCancel, onDone }) {
  // 아이가 붙인 사진을 서버가 읽었으면, 사진 질문 바로 뒤에 "이렇게 읽었는데 맞아?" 확인을 끼운다.
  // 맞다고 하면 그 내용이 6번(AI한테 뭐라고 부탁했어?)의 답이 되고 그 질문은 건너뛴다. 고친다고 하면 그 질문에 읽은 글이 채워져 나온다.
  // 보호자의 6번은 보호자의 짐작을 묻는 질문이라 건너뛰지 않는다.
  const [check, setCheck] = useState(null); // 확인받을 읽은 내용 { asked, answered, pii }
  const [confirmed, setConfirmed] = useState(false);
  const [prefill, setPrefill] = useState("");
  const [imagined, setImagined] = useState(false); // 아이가 "상상한 일"이라고 했으면 화면 사진이 있을 수 없으니 사진 질문을 건너뛴다
  const steps = useMemo(() => {
    const base = SCRIPT[role].filter(s=>!["ingredient.secret","ingredient.spooky"].includes(s.key) && !(imagined && s.key === "photo"));
    if (!check) return base;
    const ask = { key: "photo.check", kind: "check", choiceOnly: true, chips: ["맞아", "고칠래"], ask: 0,
      say: ["화면을 이렇게 읽었어. 맞아?", `나: “${check.asked}”`, ...(check.answered ? [`AI: “${check.answered}”`] : []), ...(check.pii?.length ? ["이름 같은 건 내가 바꿔서 적었어."] : [])] };
    const k = base.findIndex((x) => x.key === "photo");
    return [...base.slice(0, k + 1), ask, ...base.slice(k + 1)].filter((x) => !(confirmed && x.key === "interaction"));
  }, [role, check, confirmed, imagined]);
  const [futureControls,setFutureControls]=useState({});
  const p = role === "parent";
  const tone = voice(assistant?.id, role); // 조수별 인사·맞장구·마무리
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [answers, setAnswers] = useState({});
  const [photo, setPhoto] = useState(null); // { name, url, key, reading } (key·reading은 서버가 저장하고 읽은 뒤에 붙는다)
  const [thinking, setThinking] = useState(true); // 조수가 받아 적는 중 (다음 대사 전)
  const [finished, setFinished] = useState(false);
  const [react, setReact] = useState(""); // 방금 답에 대한 맞장구
  const [card, setCard] = useState(null); // 병으로 날아가는 재료 카드 { k, text }
  const [book, setBook] = useState(false); // 수첩 보기
  const [sending, setSending] = useState(false);
  const fileRef = useRef(null);
  const stageRef = useRef(null);
  const potRef = useRef(null);
  const composing = useRef(false);
  const step = steps[i];

  // 답한 뒤 잠깐 받아 적고 다음 대사로
  useEffect(() => {
    setThinking(true);
    const t = setTimeout(() => setThinking(false), i === 0 && !finished ? 500 : 1250);
    return () => clearTimeout(t);
  }, [i, finished]);

  // "고칠래"를 고른 뒤 6번 질문에 오면 읽은 글을 글 칸에 채워 둔다
  useEffect(() => {
    if (step?.key === "interaction" && prefill) {
      setText(prefill);
      setPrefill("");
    }
  }, [step?.key]);

  function answer(value, { skip = false, react: say, force = false } = {}) {
    const v = skip ? "" : value.trim();
    if ((thinking && !force) || (!skip && !v)) return;
    if (step.key === "source" && role === "child") setImagined(v === step.chips[2]);
    if (step.key === "photo.check") {
      if (v === step.chips[0]) setConfirmed(true);
      else setPrefill(readingText(check));
    }
    const next = { ...answers, [step.key]: v };
    setAnswers(next);
    setText("");
    setReact(say || tone.ack(i));
    sfx("tap");
    if (!skip) drop(v);
    if (i + 1 < steps.length) setI(i + 1);
    else setFinished(true);
  }

  // 답이 재료가 되어 병에 담긴다: 답이 적힌 쪽지가 빛 방울로 오므라들고, 포물선으로 날아 병 입구로 떨어진다.
  // 병의 실제 위치를 재서 그리로 보낸다 (화면 크기·키보드에 따라 병 위치가 달라지므로).
  function drop(textValue) {
    const st = stageRef.current?.getBoundingClientRect();
    const pt = potRef.current?.getBoundingClientRect();
    if (!st || !pt) return;
    const x0 = st.width / 2;
    const y0 = st.height - 8;
    setCard({ k: i, text: textValue, x0, y0, dx: pt.left - st.left + pt.width / 2 - x0, dy: pt.top - st.top + 4 - y0 });
    setTimeout(() => sfx("plop"), 820); // 병에 떨어지는 순간
  }

  // 사진을 고르면: 줄여서 서버에 올리고, 서버가 읽는 동안 조수가 기다리게 한다. 읽기에 실패해도 사진만 붙인 것으로 치고 넘어간다.
  async function onPhoto(e) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setThinking(true);
    setReact(p ? "화면을 보고 있어요…" : "화면을 보고 있어…");
    let ph = { name: f.name, url: URL.createObjectURL(f) };
    setPhoto(ph);
    try {
      const r = await readPhoto(await shrinkPhoto(f));
      ph = { ...ph, key: r.key, reading: r.reading };
      setPhoto(ph);
      if (!p && r.reading?.ok) setCheck(r.reading);
    } catch {
      /* 올리기·읽기 실패: 사진 없이 질문을 이어 간다 */
    }
    answer(p ? "사진 1장 붙였어요" : "사진 1장 붙였어", { react: tone.photo, force: true });
  }

  function send() {
    if(sending||!futureControls.timeHorizon||!futureControls.socialScope)return;
    const input = { role };
    const ingredients = { ...futureControls, assumptions: [], whatIf: "", secret: "", spooky: "mild" };
    for (const [k, v] of Object.entries(answers)) {
      if (k === "ingredient.secret") ingredients.secret = v;
      else if (k === "ingredient.spooky") ingredients.spooky = v === steps.find((x) => x.key === k).chips[1] ? "spooky" : "mild";
      else if (k !== "photo" && k !== "photo.check") input[k] = v; // 사진 질문과 읽은 내용 확인은 파이프라인 입력이 아니다
    }
    // 읽은 내용이 맞다고 했으면 그 글이 6번의 답이다 (그 질문은 묻지 않았다)
    if (confirmed && check) input.interaction = readingText(check);
    setSending(true); // 병이 꿈 공장으로 날아간다
    sfx("whoosh");
    setTimeout(() => onDone(input, ingredients, photo ? { attached: true, name: photo.name, key: photo.key, reading: photo.reading, confirmed } : null), 1100);
  }

  const filled = Object.keys(answers).length;
  const lines = finished ? tone.done : [...(i === 0 ? tone.hello : []), ...step.say];
  const noted = steps.filter((x) => x.key in answers);

  return (
    <div className={`wa-screen wa-chat ${sending ? "sending" : ""}`} style={{ "--c": assistant?.color }}>
      <div className="stars" />
      <header className="chat-top">
        <BackButton onClick={() => confirm("대화를 그만둘까요? 지금까지 답한 내용은 저장되지 않아요.") && onCancel()} />
        <div className="chat-title">{day}일째{nth > 1 ? ` · ${nth}번째 꿈` : ""}</div>
        <button className="nb-btn" disabled={!noted.length} onClick={() => setBook(true)}>수첩 {noted.length || ""}</button>
      </header>

      <div className="stage" ref={stageRef}>
        {/* 질문마다 가운데에 뜨는 그림 (조수의 생각 풍선) */}
        <div className="qart-area">
          {!finished && !thinking && step && (
            <div className="qart" key={step.key}>
              <QuestionArt k={step.kind === "check" ? "photo" : step.key} />
              <i /><i />
            </div>
          )}
        </div>
        <div className="stage-row">
          <div className={`stage-buddy ${thinking ? "noting" : ""}`}>
            <Buddy id={assistant?.id} size={116} />
          </div>
          <div className="pot-wrap">
            {photo && <img className="pot-photo" src={photo.url} alt="첨부한 AI 화면" />}
            <div className={`pot ${filled ? "gulp" : ""}`} key={filled} ref={potRef} title="모은 꿈 재료">
              <div className="pot-fill" style={{ height: `${(filled / steps.length) * 100}%` }} />
            </div>
            <small>재료 {filled}/{steps.length}</small>
          </div>
        </div>
        {card && (
          <div
            key={card.k}
            className="fly"
            style={{ left: card.x0, top: card.y0, "--dx": `${card.dx}px`, "--dy": `${card.dy}px` }}
            onAnimationEnd={(e) => e.target === e.currentTarget && setCard(null)}
          >
            <div className="fly-y">
              <span className="fly-chip">{card.text}</span>
              <i className="fly-orb" />
            </div>
          </div>
        )}
      </div>

      <div className="dlg-wrap">
      <b className="dlg-name">{assistant?.name}</b>
      <div className="dlg">
        {react && <p key={`r${i}${react}`} className="dlg-react">{react}</p>}
        {thinking ? (
          <p className="dlg-dots"><i /><i /><i /></p>
        ) : (
          lines.map((l, k) => <p key={`${i}-${k}`} className="dlg-line" style={{ animationDelay: `${k * 0.35}s` }}>{l}</p>)
        )}
      </div>
      </div>

      {/* 아래 칸은 항상 같은 높이로 자리를 지킨다 (안의 내용이 바뀌어도 대화창과 무대가 위아래로 움직이지 않게) */}
      <div className={"chat-input"+(finished?" levers-input":"")}>
        {finished ? (
          !thinking && <div className="future-controls"><FutureLevers value={futureControls} onChange={setFutureControls} disabled={sending}/><p className="director-small">실제 미래를 예측하는 게 아니라 상상할 꿈의 범위야.</p><button className="wa-btn glow full" data-sfx="none" disabled={sending||!futureControls.timeHorizon||!futureControls.socialScope} onClick={send}>이 설정으로 이야기 보기</button></div>
        ) : (
          // 글 쓰는 칸은 질문 사이에도 그대로 둔다 (지웠다 다시 만들면 휴대폰 키보드가 매번 내려갔다 올라온다)
          step && (!thinking || !step.choiceOnly) && (
          <>
            {!step.choiceOnly && (
              <div className="row">
                <textarea
                  rows={2}
                  value={text}
                  enterKeyHint="send"
                  placeholder={p ? "수첩에 편하게 적어 주세요" : "수첩에 적어 줘"}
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
                {/* preventDefault: 버튼을 눌러도 글 칸의 포커스(키보드)를 유지 */}
                <button className="send" data-sfx="none" disabled={thinking || !text.trim()} onMouseDown={(e) => e.preventDefault()} onClick={() => answer(text)}>재료 넣기</button>
              </div>
            )}
            {/* 고르기만 하는 질문은 카드로. 글로 쓰는 질문에는 예시 답을 보여 주지 않는다 (답을 이끌지 않게) */}
            {step.choiceOnly && !thinking && (
              <div className="wa-chips cards">
                {step.kind === "photo" ? (
                  <>
                    {/* 사진 질문: 첫 카드는 사진 고르기(고르면 넘어감), 둘째 카드는 사진 없이 넘어가기 */}
                    <button onClick={() => fileRef.current?.click()}>{step.chips[0]}</button>
                    <button data-sfx="none" onClick={() => answer("", { skip: true })}>{step.chips[1]}</button>
                  </>
                ) : (
                  step.chips.map((c) => <button key={c} data-sfx="none" onClick={() => answer(c)}>{c}</button>)
                )}
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPhoto} />
            {step.optional && !thinking && <button className="link skip" data-sfx="none" onClick={() => answer("", { skip: true })}>넘어가기</button>}
          </>
          )
        )}
      </div>

      {book && (
        <div className="nb" role="dialog" aria-label="재료 수첩">
          <div className="nb-page">
            <header>
              <b>재료 수첩</b>
              <button className="link" onClick={() => setBook(false)}>닫기</button>
            </header>
            <ol>
              {noted.map((x) => (
                <li key={x.key}>
                  <small>{x.say[x.ask || 0]}</small>
                  <p>{answers[x.key] || (p ? "(넘어갔어요)" : "(넘어갔어)")}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── 악몽 동화책 ────────────────────────────────────── */
// 꿈이 도착하지 못했을 때 보는 화면. 이유는 세 갈래로만 알린다: 다시 보낼 수 있음(failed) · 만들지 않음(held) · 재료가 모자람(thin).
// held는 안전 검토에 걸린 경우를 포함한다. 무엇이 걸렸는지는 말하지 않고, 참여자 탓이 아니라는 것과 연구팀이 본다는 것만 알린다.
const NOTICE = {
  skipped:{child:["이번에는 꿈을 만들지 않았어","다른 이야기가 궁금해지면 언제든 새로 시작할 수 있어."],parent:["이번에는 꿈을 건너뛰었어요","원하시면 다른 이야기로 새로 시작하실 수 있어요."]},
  failed: {
    child: ["꿈이 오다가 길을 잃었어", "꿈 공장에서 꿈을 만들다가 멈췄어. 네가 보낸 재료는 그대로 있으니까 다시 보내 볼 수 있어."],
    parent: ["꿈이 도착하지 못했어요", "꿈을 만드는 중에 문제가 생겼어요. 보내신 재료는 그대로 있으니 다시 보내 볼 수 있어요."],
  },
  limit: {
    child: ["오늘은 꿈 공장이 문을 닫았어", "오늘 만들 수 있는 꿈을 다 만들었어. 내일 다시 보내 줘."],
    parent: ["오늘은 더 만들 수 없어요", "하루에 만들 수 있는 꿈을 모두 만들었어요. 내일 다시 보내 주세요."],
  },
  held: {
    child: ["이 이야기는 꿈으로 만들지 않았어", "네가 잘못한 건 아니야. 꿈 공장이 꿈으로 바꾸지 않기로 한 이야기야. 연구 선생님이 한 번 살펴볼 거야. 다른 이야기로는 언제든 새 꿈을 만들 수 있어."],
    parent: ["이 이야기는 꿈으로 만들지 않았어요", "잘못하신 것은 없어요. 꿈으로 바꾸지 않기로 한 이야기예요. 연구팀이 내용을 살펴볼 거예요. 다른 이야기로는 언제든 새 꿈을 만들 수 있어요."],
  },
  thin: {
    child: ["이번 재료로는 꿈이 만들어지지 않았어", "AI를 쓴 이야기를 조금 더 자세히 들려주면 꿈으로 만들 수 있어. 새로 만들어 볼래?"],
    parent: ["이번 재료로는 꿈이 만들어지지 않았어요", "아이가 AI를 쓰는 상황을 조금 더 자세히 적어 주시면 꿈으로 만들 수 있어요."],
  },
};
// 꿈을 보낸 뒤 기다리는 화면. 꿈이 도착하면 곧바로 책이 열린다. 뒤로 가기는 없다.
// filming: 미래를 고른 뒤 꿈(그림책)을 만드는 동안에는 "촬영 중" 연출(시안). 미래 후보를 만드는 동안에는 이전 화면 그대로.
function Waiting({ role, assistant, filming }) {
  const p = role === "parent";
  if (filming) return <Filming role={role} buddy={<Buddy id={assistant.id} size={72} />} />;
  return (
    <div className="wa-screen wa-notice wa-waiting">
      <div className="notice-body" role="status" aria-live="polite">
        <Buddy id={assistant.id} size={104} sleepy />
        <h2>{p ? "꿈을 만들고 있어요" : "꿈을 만들고 있어"}<span className="wait-dots" aria-hidden="true"><i /><i /><i /></span></h2>
        <p>{p ? "몇 분쯤 걸려요. 꿈이 도착하면 바로 열릴 거예요. 화면을 켜 둔 채 기다려 주세요." : "몇 분쯤 걸려. 꿈이 도착하면 바로 열릴 거야. 화면을 켜 두고 기다려 줘."}</p>
      </div>
    </div>
  );
}

function Notice({ role, assistant, entry, onClose, onRetry, onNew }) {
  const kind = entry.status === "skipped" ? "skipped" : entry.status === "failed" ? (entry.why === "limit" ? "limit" : "failed") : entry.status === "thin" ? "thin" : "held";
  const [title, text] = NOTICE[kind][role === "parent" ? "parent" : "child"];
  return (
    <div className="wa-screen wa-notice">
      <BackButton className="back-home" onClick={onClose} />
      <div className="notice-body">
        <Buddy id={assistant.id} size={96} sleepy />
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <div className="notice-bottom">
        {kind === "failed" && <button className="wa-btn glow full" onClick={onRetry}>다시 보내기</button>}
        {(kind === "held" || kind === "thin" || kind === "skipped") && <button className="wa-btn glow full" onClick={onNew}>새 꿈 만들기</button>}
        {kind === "limit" && <button className="wa-btn full" onClick={onClose}>알겠어요</button>}
      </div>
    </div>
  );
}

const BEAT_KO = { familiar: "익숙한 하루", rule: "꿈의 규칙", distortion: "이상한 일", consequence: "그러자", climax: "그리고" };

const TYPE_MS = 42; // 글자 하나가 나오는 간격
const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// 글자가 하나씩 나오는 글. 자리는 처음부터 다 잡아 두고(아직 안 나온 글자는 안 보이게) 줄이 밀리지 않게 한다.
// active: 지금 읽는 장인지 · instant: 바로 다 보여 줄지(이미 읽은 장, 화면을 눌러 건너뜀) · onDone: 다 나왔을 때
function Typed({ text, active, instant, onDone }) {
  const [n, setN] = useState(instant ? text.length : 0);
  const tail = useRef(null);
  useEffect(() => {
    if (instant) return setN(text.length);
    if (!active) return;
    if (reducedMotion()) { setN(text.length); onDone?.(); return; }
    let k = 0;
    let timer;
    const step = () => {
      k += 1;
      setN(k);
      const ch = text[k - 1];
      if (k % 3 === 0 && ch.trim()) sfx("type");
      if (k % 12 === 0) tail.current?.scrollIntoView({ block: "nearest" });
      if (k >= text.length) return onDone?.();
      // 문장 끝과 쉼표에서 잠깐 쉰다 (읽는 호흡)
      timer = setTimeout(step, /[.!?…]/.test(ch) ? 320 : /[,·]/.test(ch) ? 140 : TYPE_MS);
    };
    timer = setTimeout(step, 450); // 책장이 넘어온 뒤 한 박자 쉬고 시작
    return () => clearTimeout(timer);
  }, [text, active, instant]);
  return (
    <p className="scene-text" aria-label={text}>
      <span aria-hidden="true">{text.slice(0, n)}</span>
      <span ref={tail} className="untyped" aria-hidden="true">{text.slice(n)}</span>
    </p>
  );
}

// 장면 그림. 그림을 다 받고, 책장이 다 넘어온 뒤에 천천히 떠오른다(받는 도중 툭 나타나지 않게).
function Pic({ src, alt, active }) {
  const [loaded, setLoaded] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => { if (loaded && active) setShown(true); }, [loaded, active]);
  return (
    <div className={`illus pic ${shown ? "shown" : ""}`}>
      <img src={src} alt={alt} draggable={false} ref={(el) => { if (el?.complete && el.naturalWidth) setLoaded(true); }} onLoad={() => setLoaded(true)} onError={() => setLoaded(true)} />
    </div>
  );
}

function Book({ role, assistant, entry, spine, owner, locked, onClose, onWhatIf }) {
  const n = entry.nightmare;
  const pages = useMemo(() => ["cover", ...n.scenes.map((_, k) => k), "whatif"], [n]);
  const [p, setP] = useState(0);
  const [flip, setFlip] = useState(null); // 넘기는 중: { from, to } (to > from이면 다음 장으로)
  const [shelving, setShelving] = useState(false);
  const swipe = useRef(null);
  const parent = role === "parent";
  // 글자가 다 나온 장들. 다시 돌아오면 바로 다 보여 준다. 장면이 아닌 장(표지, 돌아보기 카드)은 처음부터 다 나온 것으로 친다.
  const [read, setRead] = useState(() => new Set());
  const markRead = (idx) => setRead((r) => (r.has(idx) ? r : new Set(r).add(idx)));
  const typing = (idx) => typeof pages[idx] === "number" && !read.has(idx);

  // 책장을 넘긴다. 넘어가는 동안 두 장을 함께 그린다: 넘어가는 장(위)과 그 밑에 드러나는 장(아래).
  const go = (to, sound) => {
    if (flip || to < 0 || to >= pages.length || to === p) return;
    if (sound) sfx("page");
    setFlip({ from: p, to });
    setTimeout(() => { setP(to); setFlip(null); }, FLIP_MS);
  };
  const forward = flip && flip.to > flip.from;
  // 그릴 장들: 평소엔 지금 장 하나. 넘기는 중엔 [밑에 깔린 장, 넘어가는 장]
  const shown = !flip ? [p] : forward ? [flip.to, flip.from] : [flip.from, flip.to];
  const cur = flip ? flip.to : p;

  const renderPage = (idx) => {
    const page = pages[idx];
    return (
      <>
        {page === "cover" && (
          <div className="cover">
            <div className="cover-day">{entry.day}일째의 꿈</div>
            <h2>{n.title}</h2>
            <p className="cover-premise">{n.premise}</p>
            <p className="cover-rule"><b>이 꿈의 규칙</b>{n.rule}</p>
            {/* 이미 카드를 쓴 꿈은 표지에서 바로 카드를 볼 수 있다 */}
            {entry.whatIf?.v === 2 && (
              <button className="wa-btn cover-card" onClick={(e) => { e.stopPropagation(); go(pages.length - 1, true); }}>내 돌아보기 카드</button>
            )}
          </div>
        )}
        {typeof page === "number" && (
          <div className="scene">
            {n.scenes[page].img ? (
              <Pic src={n.scenes[page].img} alt={n.scenes[page].image || ""} active={idx === p && !flip} />
            ) : (
              <div className="illus">
                <span>그림 자리</span>
                <p>{n.scenes[page].image}</p>
              </div>
            )}
            <div className="beat">{page + 1} · {BEAT_KO[n.scenes[page].beat] || ""}</div>
            <Typed text={n.scenes[page].text} active={idx === p && !flip} instant={read.has(idx)} onDone={() => markRead(idx)} />
          </div>
        )}
        {page === "whatif" && <WhatIf role={role} assistant={assistant} owner={owner} initial={entry.whatIf} onSave={(w) => { onWhatIf(w); setShelving(true); setTimeout(onClose, 900); }} />}
      </>
    );
  };

  return (
    <div className="wa-screen wa-book" style={{ "--spine": spine }}>
      <header className="book-top">
        {/* 방금 만든 꿈은 돌아보기 카드를 다 써야 나갈 수 있다 */}
        {locked ? <span className="back-gap" aria-hidden="true" /> : <BackButton onClick={onClose} />}
        <div className="dots">{pages.map((_, k) => <i key={k} className={k === cur ? "on" : ""} />)}</div>
      </header>

      {/* 손가락으로 밀어서도 넘긴다: 왼쪽으로 밀면 다음 장, 오른쪽으로 밀면 이전 장 */}
      <div
        className="book-stage"
        onPointerDown={(e) => { swipe.current = /^(TEXTAREA|INPUT|BUTTON)$/.test(e.target.tagName) ? null : { x: e.clientX, y: e.clientY }; }}
        onPointerUp={(e) => {
          const s0 = swipe.current;
          swipe.current = null;
          if (!s0) return;
          const dx = e.clientX - s0.x;
          const dy = e.clientY - s0.y;
          // 살짝 누르기: 글자가 나오는 중이면 바로 다 보여 준다
          if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return void (!flip && typing(p) && markRead(p));
          if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
          go(dx < 0 ? p + 1 : p - 1, true);
        }}
      >
        {shown.map((idx, k) => {
          const turning = flip && k === 1;
          return (
            <div key={idx} className={`leaf ${turning ? (forward ? "turn-next" : "turn-prev") : ""} ${flip && k === 0 ? (forward ? "under-next" : "under-prev") : ""}`}>
              <div className={`page ${shelving ? "shelving" : ""}`}>{renderPage(idx)}</div>
              <div className="leaf-back" />
              <div className="leaf-shade" />
            </div>
          );
        })}
      </div>

      {pages[cur] !== "whatif" && (
        <footer className="book-nav">
          <button className="wa-btn ghost" data-sfx="page" disabled={cur === 0 || !!flip} onClick={() => go(p - 1)}>이전</button>
          {/* 글자가 나오는 중에 누르면 먼저 글을 다 보여 주고, 한 번 더 누르면 넘어간다 */}
          <button className={`wa-btn ${typing(cur) ? "waiting" : ""}`} data-sfx={typing(cur) ? "none" : "page"} disabled={!!flip} onClick={() => (typing(p) ? markRead(p) : go(p + 1))}>{pages[cur + 1] === "whatif" ? "다 읽었어요" : "다음"}</button>
        </footer>
      )}
      {pages[cur] === "whatif" && <button className="link back-read" data-sfx="page" disabled={!!flip} onClick={() => go(p - 1)}>이야기 다시 보기</button>}
    </div>
  );
}

// 돌아보기 카드 — 꿈을 읽은 뒤의 되돌아보기 질문 6개 (2026-12-16 선명 전달, 그 전에는 두 질문이었다).
// 한 번에 하나씩 묻는다. 글로 쓰는 질문에는 예시 답을 주지 않고(답을 이끌지 않게), "실제로 일어날 수 있을까"만 셋 중에 고른다.
// 답 저장 모양: { v: 2, risk, riskWhy, real, feeling, found, exaggerated, at }. 예전 답({ danger, why, real, realWhy })은 대시보드가 따로 읽는다.
const REFLECT = [
  { k: "risk", child: "어떤 부분이 위험하다고 생각해?", parent: "어떤 부분이 위험하다고 생각하세요?" },
  { k: "riskWhy", child: "왜 위험하다고 생각해?", parent: "왜 위험하다고 생각하세요?" },
  { k: "real", child: "실제로 일어날 수 있을까?", parent: "실제로 일어날 수 있을까요?", pick: { child: ["그럴 것 같아", "모르겠어", "아닐 것 같아"], parent: ["그럴 것 같아요", "모르겠어요", "아닐 것 같아요"] } },
  { k: "feeling", child: "어떤 감정이 들어?", parent: "어떤 감정이 드세요?" },
  { k: "found", child: "새롭게 발견한 점은?", parent: "새롭게 발견한 점이 있나요?" },
  { k: "exaggerated", child: "과장된 부분은?", parent: "과장됐다고 느낀 부분이 있나요?" },
];
const MIN_CHARS = 10; // 글로 쓰는 질문은 이만큼은 써야 넘어간다 (빈칸·띄어쓰기 빼고)
function WhatIf({ role, assistant, owner, initial, onSave }) {
  const parent = role === "parent";
  const who = parent ? "parent" : "child";
  const [ans, setAns] = useState(() => Object.fromEntries(REFLECT.map((q) => [q.k, initial?.v === 2 ? initial[q.k] || "" : ""])));
  const [i, setI] = useState(0);
  // 이미 쓴 카드는 먼저 답을 모아 보여 준다. "고치기"를 눌러야 다시 쓴다.
  const [view, setView] = useState(initial?.v === 2);
  const q = REFLECT[i];
  const last = i === REFLECT.length - 1;
  const value = ans[q.k];
  const count = value.replace(/\s/g, "").length;
  const ok = q.pick ? Boolean(value) : count >= MIN_CHARS; // 모든 질문에 답해야 한다
  const set = (v) => setAns((a) => ({ ...a, [q.k]: v }));
  // 글 칸은 질문이 바뀌어도 같은 칸을 그대로 쓴다(키보드가 내려갔다 올라오지 않게). 고르기 질문으로 갈 때만 키보드를 내린다.
  const go = (n) => {
    if (REFLECT[n].pick) document.activeElement?.blur?.();
    setI(n);
  };
  const next = () => (last ? onSave({ v: 2, ...ans, at: Date.now() }) : go(i + 1));
  if (view) {
    return (
      <div className="whatif">
        <header className="whatif-head">
          <Buddy id={assistant?.id} size={52} />
          <div>
            <div className="whatif-eyebrow">돌아보기 카드</div>
            <h3 className="whatif-h">{owner ? (parent ? `${owner}의 꿈에 쓰신 돌아보기 카드예요.` : `${owner} 꿈에 내가 쓴 돌아보기 카드야.`) : parent ? "이 꿈에 쓰신 돌아보기 카드예요." : "이 꿈에 내가 쓴 돌아보기 카드야."}</h3>
          </div>
        </header>
        {owner && <p className="whatif-private">{privateNote(owner, parent)}</p>}
        <dl className="whatif-read">
          {REFLECT.map((x, k) => (
            <div key={x.k}>
              <dt><i>{k + 1}</i>{x[who]}</dt>
              <dd>{ans[x.k] || "-"}</dd>
            </div>
          ))}
        </dl>
        <footer className="whatif-foot">
          <button className="wa-btn ghost full" onClick={() => setView(false)}>{parent ? "고쳐 쓰기" : "고쳐 쓰기"}</button>
        </footer>
      </div>
    );
  }
  return (
    <div className="whatif">
      {/* 꿈을 같이 만든 조수가 묻는다 */}
      <header className="whatif-head">
        <Buddy id={assistant?.id} size={52} />
        <div>
          <div className="whatif-eyebrow">돌아보기 카드</div>
          <h3 className="whatif-h">{owner ? (parent ? `${owner}의 꿈을 다 읽으셨네요. 어떠셨어요?` : `${owner} 꿈을 다 읽었네. 어땠어?`) : parent ? "꿈을 다 읽으셨네요. 어떠셨어요?" : "꿈을 다 읽었네. 어땠어?"}</h3>
        </div>
      </header>
      {owner && <p className="whatif-private">{privateNote(owner, parent)}</p>}
      <ol className="whatif-steps" aria-label={`질문 ${REFLECT.length}개 중 ${i + 1}번째`}>
        {REFLECT.map((x, k) => <li key={x.k} className={k === i ? "now" : ans[x.k] ? "done" : ""} />)}
      </ol>
      <section className="whatif-q one">
        <div className="q" key={q.k}><i>{i + 1}</i>{q[who]}</div>
        {q.pick ? (
          <div className="seg" role="radiogroup">
            {q.pick[who].map((x) => <button key={x} role="radio" aria-checked={value === x} className={value === x ? "on" : ""} onClick={() => set(x)}>{x}</button>)}
          </div>
        ) : (
          <>
            <textarea rows={4} value={value} onChange={(e) => set(e.target.value)} placeholder={parent ? "느끼신 그대로 적어 주세요" : "느낀 대로 적어 줘"} />
            <p className={`whatif-count ${ok ? "ok" : ""}`} aria-live="polite">{ok ? `${count}자` : `${count} / ${MIN_CHARS}자`}</p>
          </>
        )}
      </section>
      <footer className="whatif-foot">
        <p>{q.pick ? (parent ? "정답은 없어요. 하나를 골라 주세요." : "정답은 없어. 하나를 골라 줘.") : parent ? `정답은 없어요. ${MIN_CHARS}자 넘게 적어 주세요.` : `정답은 없어. ${MIN_CHARS}자 넘게 적어 줘.`}</p>
        <div className="whatif-nav">
          <button className="wa-btn ghost" disabled={i === 0} onClick={() => go(i - 1)}>이전</button>
          <button className="wa-btn" disabled={!ok} onClick={next}>{last ? "다 썼어요" : "다음"}</button>
        </div>
      </footer>
    </div>
  );
}

function FutureSelector({entry,role,onBack,onSelect}){
  const candidates=entry.candidates||[];
  const [chosen,setChosen]=useState(null),[reason,setReason]=useState(""),[ingredient,setIngredient]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
  async function submit(skip=false){setBusy(true);setError("");try{await onSelect(skip?{skip:true}:{candidateId:chosen,reason,creativeIngredient:ingredient});}catch(e){setError(e.message);setBusy(false);}}
  return <div className="wa-screen future-selector">
    {onBack&&<BackButton onClick={onBack}/>}<h2 className="wa-h">{role==="parent"?"어떤 미래를 상상해 볼까요?":"어떤 미래가 궁금해?"}</h2>
    <p className="wa-sub">{role==="parent"?"아래는 가상의 미래이며 실제로 반드시 일어나는 일은 아닙니다.":"아래 이야기는 일어날 수도 있는 가상의 미래야. 꼭 일어나는 일은 아니야."}</p>
    {entry.ingredients?.timeHorizon&&<p className="future-setting">내가 고른 설정: {describeFutureControls(entry.ingredients)}</p>}
    {entry.demo&&<p className="director-small">데모 예시로, 선택한 설정에 맞춰 생성한 이야기는 아니야.</p>}
    {candidates.map(c=><button type="button" className="future-card" key={c.id} aria-pressed={chosen===c.id} disabled={busy} onClick={()=>setChosen(c.id)}><b>{c.title}</b><span>{c.preview}</span></button>)}
    {chosen&&<div className="future-controls"><label>왜 이 미래를 골랐어? (선택)<textarea value={reason} maxLength={1000} onChange={e=>setReason(e.target.value)}/></label><label>꿈에 넣을 비밀 재료 (선택)<input value={ingredient} maxLength={200} onChange={e=>setIngredient(e.target.value)} placeholder="예: 말하는 거울"/></label></div>}
    {error&&<p role="alert">{error}</p>}
    <button className="wa-btn glow full" disabled={!chosen||busy} onClick={()=>submit()}>이 미래로 꿈 만들기</button>
    <button className="link skip" disabled={busy} onClick={()=>submit(true)}>이번에는 꿈 만들지 않기</button>
  </div>;
}
