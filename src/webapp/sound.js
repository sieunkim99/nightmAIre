// 웹앱 소리: 음악 파일 없이 Web Audio로 직접 만든다 (저작권·내려받기 없음).
//   sfx(name)      짧은 효과음 — tap(버튼), pick(조수 고르기), plop(재료가 병에), whoosh(병을 꿈 공장으로), ding(꿈 도착), page(책장 넘김)
//   ambient(on)    잔잔한 배경음 — 낮은 화음 위에 오르골 소리가 드문드문. 무섭지 않게, 모든 꿈에서 같게 (악몽의 느낌을 음악이 바꾸지 않도록).
//   소리 끄기는 이 기기에 기억한다 (localStorage nightmaire_sound = "off").
// 브라우저는 사용자가 화면을 누르기 전에는 소리를 못 내므로, 첫 터치에서 AudioContext를 만든다.

const KEY = "nightmaire_sound";
let ctx = null;
let master = null;
let muted = (() => {
  try {
    return localStorage.getItem(KEY) === "off";
  } catch {
    return false;
  }
})();
const listeners = new Set();

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 1;
  master.connect(ctx.destination);
  return ctx;
}

// 첫 터치에서 소리 잠금을 푼다 (iOS는 터치 안에서 resume해야 한다)
export function unlock() {
  const c = ensure();
  if (c && c.state === "suspended") c.resume().catch(() => {});
  if (wantAmbient && !amb) startAmbient();
}

export const isMuted = () => muted;
export function setMuted(v) {
  muted = !!v;
  try {
    localStorage.setItem(KEY, muted ? "off" : "on");
  } catch {
    /* 저장 불가 환경 무시 */
  }
  if (master) master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.05);
  listeners.forEach((f) => f(muted));
}
export function onMuted(f) {
  listeners.add(f);
  return () => listeners.delete(f);
}

// 한 음: type 파형, f0→f1 주파수, dur 길이, vol 크기, at 시작 지연
function tone({ type = "sine", f0, f1 = f0, dur = 0.15, vol = 0.1, at = 0, attack = 0.005, dest = master }) {
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.05);
}

// 바람·종이 소리용 잡음
function noise({ dur = 0.3, vol = 0.05, type = "bandpass", f0 = 800, f1 = f0, q = 1 }) {
  const t = ctx.currentTime;
  const n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filt = ctx.createBiquadFilter();
  filt.type = type;
  filt.Q.value = q;
  filt.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) filt.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filt).connect(g).connect(master);
  src.start(t);
}

const SFX = {
  tap: () => tone({ f0: 700, f1: 540, dur: 0.07, vol: 0.07 }),
  pick: () => {
    tone({ f0: 523, dur: 0.12, vol: 0.08 });
    tone({ f0: 784, dur: 0.18, vol: 0.08, at: 0.08 });
  },
  plop: () => {
    tone({ f0: 280, f1: 640, dur: 0.13, vol: 0.16 });
    tone({ f0: 1280, dur: 0.25, vol: 0.03, at: 0.1 });
  },
  whoosh: () => {
    noise({ dur: 0.9, vol: 0.09, f0: 300, f1: 2600, q: 1.5 });
    tone({ f0: 392, f1: 1175, dur: 0.8, vol: 0.05, at: 0.1 });
  },
  ding: () => [784, 988, 1319].forEach((f, k) => tone({ f0: f, dur: 1.1, vol: 0.09, at: k * 0.14 })),
  type: () => tone({ f0: 1250, f1: 980, dur: 0.025, vol: 0.022 }), // 동화책 글자가 나올 때 (아주 작게)
  page: () => noise({ dur: 0.16, vol: 0.05, type: "highpass", f0: 1800 }),
};

export function sfx(name) {
  if (muted || !ensure()) return;
  const play = () => {
    try {
      (SFX[name] || SFX.tap)();
    } catch {
      /* 소리는 실패해도 앱에 영향 없음 */
    }
  };
  // 첫 터치에서는 소리 잠금이 풀리는 중일 수 있다: 풀린 뒤에 낸다
  if (ctx.state === "running") play();
  else ctx.resume().then(play).catch(() => {});
}

/* ── 배경음 ── */
const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5]; // 도 레 미 솔 라 도 (장조 5음: 밝고 차분하게)
let amb = null;
let wantAmbient = false;

function startAmbient() {
  if (amb || !ensure()) return;
  if (ctx.state !== "running") {
    ctx.resume().then(() => wantAmbient && startAmbient()).catch(() => {});
    return;
  }
  const out = ctx.createGain();
  out.gain.value = 0.0001;
  out.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 2.5);
  out.connect(master);
  // 낮은 화음 (도·솔), 아주 작게, 천천히 숨 쉬듯
  const oscs = [130.81, 196, 261.63].map((f, k) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = f;
    g.gain.value = [0.03, 0.02, 0.012][k];
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lfo.frequency.value = 0.07 + k * 0.03;
    lg.gain.value = g.gain.value * 0.5;
    lfo.connect(lg).connect(g.gain);
    o.connect(g).connect(out);
    o.start();
    lfo.start();
    return [o, lfo];
  });
  // 오르골: 2~4초에 한 번, 가끔 두 음
  let last = -1;
  const ring = () => {
    if (!amb) return;
    let k = Math.floor(Math.random() * NOTES.length);
    if (k === last) k = (k + 2) % NOTES.length;
    last = k;
    tone({ type: "triangle", f0: NOTES[k], dur: 2.2, vol: 0.035, attack: 0.01, dest: out });
    if (Math.random() < 0.35) tone({ type: "triangle", f0: NOTES[(k + 2) % NOTES.length], dur: 2, vol: 0.025, at: 0.45, attack: 0.01, dest: out });
    amb.timer = setTimeout(ring, 2000 + Math.random() * 2200);
  };
  amb = { out, oscs, timer: null };
  amb.timer = setTimeout(ring, 900);
}

function stopAmbient() {
  if (!amb) return;
  const a = amb;
  amb = null;
  clearTimeout(a.timer);
  a.out.gain.cancelScheduledValues(ctx.currentTime);
  a.out.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4);
  setTimeout(() => {
    a.oscs.flat().forEach((o) => { try { o.stop(); } catch { /* 이미 멈춤 */ } });
    a.out.disconnect();
  }, 2000);
}

export function ambient(on) {
  wantAmbient = !!on;
  if (on) startAmbient();
  else stopAmbient();
}
