// 연구용 꿈 생성 (7일 연구 웹앱). 참여자가 재료를 보내면 서버가 뒤에서 만들고, 다 되면 그 사람의 기록에 써 넣는다.
// 앱은 /api/study/me를 주기적으로 다시 읽어 도착을 알아챈다.
//
// 꿈의 status (앱에 보이는 것)
//   brewing  만드는 중
//   arrived  도착 (읽으면 앱이 shelved로 바꾼다)
//   failed   만들다 실패 → 참여자가 다시 보낼 수 있다 (gen.why: "retry" | "limit")
//   held     만들지 않음: 안전 검토(safeguard)·검증기 BLOCK → 연구자에게 알림
//   thin     재료에서 관련 위험·근거 있는 경로를 찾지 못함 (no_match, insufficient)
// 꿈의 gen (연구자만 본다): { state, result, attempts, startedAt, finishedAt, ms, usage, revisions, validation, error, why, images }
//
// choosing: 미래 후보를 선택할 때까지 중단. skipped: 참여자가 건너뜀.
// 검증 실패는 배달하지 않는다. 이미지도 실제 픽셀 검토를 통과해야 저장한다.
import { exploreFutures, completeFutures } from "./pipeline/index.mjs";
import { randomInt } from "node:crypto";
import { drawScenes, imagesEnabled, IMAGE_MODEL } from "./images.mjs";
import { imageUrls, logEvent } from "./storage.mjs";
import { patchDream, findById } from "./study.mjs";
import demoDreams from "../src/webapp/demoDreams.json" with { type: "json" };

const MAX_REVISIONS = Math.max(0,Math.min(2,Number(process.env.NIGHTMAIRE_MAX_REVISIONS ?? 1)||0));
// Validation failures are never automatically delivered.
const DAILY_LIMIT = Number(process.env.NIGHTMAIRE_DAILY_LIMIT ?? 5); // 한 사람이 하루에 실제로 생성할 수 있는 꿈 수 (링크가 새도 비용이 커지지 않게)
const MAX_ATTEMPTS = 2;
const DEMO_MS = 8000;
const STALE_MS = 90 * 1000;

let reviewImage = null;
let call = null; // (system, user) => { json, usage, ms }
let isLive = () => false;
export function initDreamJobs(opts) {
  call = opts.call;
  reviewImage = opts.reviewImage;
  isLive = opts.live;
}

const running = new Set(); // `${participantId}/${dreamId}` — 이 서버 프로세스에서 지금 만드는 중인 꿈
const key = (pid, did) => `${pid}/${did}`;

// 웹앱 나이대 → 파이프라인 발달 프로필
const BAND = { concrete: "elem", formal: "middle", parent: "parent", elem: "elem", middle: "middle" };
const WHO = {
  elem: "a Korean elementary-school child, about 11 years old",
  middle: "a Korean middle-school student, about 14 years old",
  parent: "a Korean child, about 12 years old",
};

const today = () => new Date().toISOString().slice(0, 10);
function overLimit(p, dreamId) {
  if (!DAILY_LIMIT) return false;
  const n = (p.state?.dreams || []).filter((d) => d.id !== dreamId && d.gen?.live && d.gen?.day === today()).length;
  return n >= DAILY_LIMIT;
}

// 새로 들어온 꿈(또는 다시 보내기)을 만들기 시작한다. 기다리지 않는다.
export function startDream(p, dreamId) {
  const k = key(p.id, dreamId);
  if (running.has(k)) return;
  running.add(k);
  make(p, dreamId)
    .catch((err) => console.error("[dream-job]", dreamId, err.message))
    .finally(async () => {running.delete(k);const fresh=await findById(p.id).catch(()=>null);const d=fresh?.state?.dreams?.find(x=>x.id===dreamId);if(d?.status==="brewing"&&d.gen?.state==="queued")startDream(fresh,dreamId);});
}

async function make(p, dreamId) {
  const live = isLive();
  if (live && !p.state?.dreams?.find(d=>d.id===dreamId)?.gen?.exploration && overLimit(p, dreamId)) {
    await patchDream(p.id, dreamId, (d) => ({ status: "failed", gen: { ...d.gen, state: "failed", why: "limit", error: "daily limit", finishedAt: Date.now() } }));
    return;
  }
  const dream = await patchDream(p.id, dreamId, (d) => ({
    status: "brewing",
    gen: { ...d.gen, state: "running", live, day: today(), attempts: (d.gen?.attempts || 0) + 1, retried: d.gen?.retried, startedAt: Date.now() },
  }));
  if (!dream) return;
  const base = dream.gen;
  const finish = (status, gen, extra = {}) =>
    patchDream(p.id, dreamId, () => ({ status, ...extra, gen: { ...base, ...gen, state: status === "arrived" ? "done" : status, finishedAt: Date.now() } }));

  try {
    if (!live || dream.gen?.demoCandidates) return await finish(...(await demo(p, dream)));

    const profile = BAND[p.band] || (p.role === "parent" ? "parent" : "elem");
    // 이름은 넘기지 않는다: 재료 답과 역할·나이대만
    const input = { ...dream.input, role: p.role, band: profile };
    const exploration = dream.gen?.exploration || await exploreFutures({ input, ingredients: dream.ingredients || {}, call });
    if (!dream.selection && exploration.status === "awaiting_selection") {
      const presented = exploration.candidates.map(c => ({id:c.id,title:c.title,preview:c.preview}));
      for(let i=presented.length-1;i>0;i--){const j=randomInt(i+1);[presented[i],presented[j]]=[presented[j],presented[i]];}
      logEvent({type:"study_futures",sessionId:p.id,dreamId,exploration,presented});
      return await finish("choosing",{result:"awaiting_selection",exploration,presented, presentationHistory:[...(base.presentationHistory||[]),presented], risks:exploration.riskMap.matches.map(m=>({id:m.riskId,safeguard:!!m.safeguardFlag}))});
    }
    const result = dream.selection && exploration.status === "awaiting_selection"
      ? await completeFutures({input,ingredients:{...dream.ingredients,secret:dream.selection.creativeIngredient||""},exploration,selection:dream.selection,call,maxRevisions:MAX_REVISIONS})
      : exploration;
    const { stages, ...summary } = result;
    logEvent({ type: "study_dream", sessionId: p.id, dreamId, status: result.status, stages, usage: result.usage, ms: result.ms });
    const gen = {
      result: result.status,
      ms: result.ms,
      usage: result.usage,
      revisions: result.revisions ?? 0,
      validation: summary.validation ? { decision: summary.validation.decision, failures: summary.validation.failures || [] } : undefined,
      risks: (summary.riskMap?.matches || []).map((m) => ({ id: m.riskId, safeguard: Boolean(m.safeguardFlag) })),
    };

    if(result.status==="reselect"){
      const presented=(base.presented||[]).filter(c=>c.id!==dream.selection?.candidateId);
      if(presented.length){logEvent({type:"study_futures_reselect",sessionId:p.id,dreamId,presented});return await finish("choosing",{...gen,exploration,presented,presentationHistory:[...(base.presentationHistory||[]),presented]},{selection:null});}
    }
    const deliver = result.status === "pass";
    if (!deliver) {
      const status = result.status === "no_match" || result.status === "insufficient" ? "thin" : "held";
      return await finish(status, { ...gen, why: status });
    }

    const n = summary.nightmare;
    const nightmare = {
      title: n.title, premise: n.premise, rule: n.rule,
      scenes: (n.scenes || []).map(({ beat, text, image }) => ({ beat, text, image })),
      // 되감기 지점(turningPoint)은 저장하지도 보내지도 않는다 (2026-12-16 선명 결정: 기능을 없앰)
      reflectionQuestion: n.reflectionQuestion,
    };
    // 그림이 다 나온 뒤에 배달한다. 실패한 장면은 그림 없이 간다.
    // Only approved pixels are saved or delivered; failed/unavailable reviews leave text-only scenes.
    if (imagesEnabled() && reviewImage) {
      const t0 = Date.now();
      try {
        const story = { title: n.title, scenes: (n.scenes || []).map((s) => ({ beat: s.beat, text: s.text, image: s.image, place: s.place })) };
        const imageReviews=[];
        const files = await drawScenes({ story, material: { who: WHO[profile] }, review: async (buf,scene,i)=>{let decision;try{decision=await reviewImage(buf,scene);}catch(err){decision={pass:false,reason:"review unavailable"};}imageReviews[i]=decision;return decision?.pass===true;} });
        gen.imageReviews=imageReviews;
        files.forEach((f, i) => f && nightmare.scenes[i] && (nightmare.scenes[i].imgKey = f));
        gen.images = { model: IMAGE_MODEL, drawn: files.filter(Boolean).length, of: files.length, ms: Date.now() - t0 };
      } catch (err) {
        console.error("[dream-job] images failed:", err.message);
        gen.images = { error: String(err.message || err) };
      }
    }
    await finish("arrived", gen, { nightmare, arrivedAt: Date.now() });
  } catch (err) {
    console.error("[dream-job] failed:", dreamId, err.message);
    await finish("failed", { why: "retry", error: String(err.message || err).slice(0, 300) });
  }
}

// 실제 생성이 꺼져 있을 때(키 없음·DEMO_MODE=1): 저장된 꿈을 잠시 뒤 배달한다. 비용이 들지 않는다.
// 화면 확인용: 첫 답에 [실패] [보류] [부족] 을 넣으면 그 상태를 만든다.
async function demo(p, dream) {
  await new Promise((r) => setTimeout(r, DEMO_MS));
  const t = String(dream.input?.context || "");
  if (t.includes("[실패]") && !dream.gen.retried) return ["failed", { result: "error", why: "retry", error: "demo failure" }];
  if (t.includes("[보류]")) return ["held", { result: "safeguard", why: "held" }];
  if (t.includes("[부족]")) return ["thin", { result: "no_match", why: "thin" }];
  const pool = demoDreams.filter((d) => (p.role === "parent" ? d.role === "parent" : d.role !== "parent"));
  if(!dream.selection){const demoCandidates=pool.slice(0,3).map(d=>({id:d.id,title:d.title,preview:"예시 꿈 · "+d.premise}));return ["choosing",{result:"demo",demoCandidates,presented:demoCandidates}];}
  const chosen=pool.find(d=>d.id===dream.selection.candidateId);if(!chosen)return ["held",{result:"demo",why:"held"}];
  const { id, role, ...nightmare } = chosen;
  return ["arrived", { result: "demo" }, { nightmare, temp: true, arrivedAt: Date.now() }];
}

// 참여자가 기록을 읽을 때 부른다: 서버가 다시 켜져서 멈춘 꿈을 이어서 만들거나 실패로 돌린다.
export async function reviveStale(p) {
  for (const d of p.state?.dreams || []) {
    if (d.status !== "brewing" || running.has(key(p.id, d.id))) continue;
    const started = d.gen?.startedAt || d.sentAt || 0;
    if (Date.now() - started < STALE_MS && d.gen) continue;
    if ((d.gen?.attempts || 0) >= MAX_ATTEMPTS) {
      await patchDream(p.id, d.id, (x) => ({ status: "failed", gen: { ...x.gen, state: "failed", why: "retry", error: "server restarted", finishedAt: Date.now() } }));
    } else startDream(p, d.id);
  }
}

// 참여자가 '다시 보내기'를 눌렀을 때
export async function retryDream(p, dreamId) {
  const d = (p.state?.dreams || []).find((x) => x.id === dreamId);
  if (!d || d.status !== "failed") return false;
  await patchDream(p.id, dreamId, (x) => ({ status: "brewing", sentAt: Date.now(), gen: { ...x.gen, attempts: 0, retried: true, why: undefined } }));
  startDream(await findById(p.id), dreamId);
  return true;
}

// 장면 그림 주소 붙이기. Supabase 서명 주소는 12시간짜리라 6시간 동안 기억해 두고 다시 쓴다.
const signed = new Map(); // imgKey → { url, at }
export async function attachImages(view) {
  // 내 꿈과, 가족이 만든 꿈(shared)의 장면 그림
  const all = [...(view.state?.dreams || []), ...(view.family?.mates || []).flatMap((m) => m.shared || [])];
  const scenes = all.flatMap((d) => d.nightmare?.scenes || []).filter((s) => s.imgKey);
  const need = [...new Set(scenes.filter((s) => !(signed.get(s.imgKey)?.at > Date.now() - 6 * 3600e3)).map((s) => s.imgKey))];
  if (need.length) {
    try {
      const urls = await imageUrls(need);
      need.forEach((k, i) => urls[i] && signed.set(k, { url: urls[i], at: Date.now() }));
    } catch (err) {
      console.error("[dream-job] image urls failed:", err.message);
    }
  }
  for (const s of scenes) s.img = signed.get(s.imgKey)?.url || null;
  return view;
}
