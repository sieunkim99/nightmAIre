import {readFutureControls} from "../shared/futureControls.mjs";
// 참여 가족 (7일 가정 연구). 로그인 대신 연구자가 사람마다 개인 링크(/?c=코드)를 발급한다.
//   family       { id, label, test, note, createdAt }
//   participant  { id, familyId, role: "child"|"parent", code, name, age, band, relation(보호자만: 엄마·아빠 등), state, createdAt, updatedAt }
//   state        웹앱이 보내는 그대로: { welcomed, startedAt, dayShift, dreams: [...] } — 조수는 꿈마다 dreams[].assistant
// 이름·나이는 사전 인터뷰·설문에서 받아 연구자가 넣는다 (참여자는 앱에서 개인정보를 입력하지 않는다).
// 이름은 화면에서 부르는 데만 쓰고, 악몽 생성(모델 호출)에는 넘기지 않는다.
//
// 저장: Supabase에 families·participants 표가 있으면 Supabase, 없으면 server/data/study.json.
// 표가 없을 때는 시작할 때 경고를 남기고 로컬 파일을 쓴다 (studyStorage()로 어느 쪽인지 확인).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { supabase, DATA_DIR } from "./storage.mjs";

const FILE = path.join(DATA_DIR, "study.json");
const ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz"; // 헷갈리는 글자(0 o 1 l i) 제외
const MAX_DREAMS = 300;

let mode = null; // "supabase" | "local"
let modeNote = "";
let checking = null;
function ready() {
  return (checking ??= check());
}
async function check() {
  if (mode) return mode;
  if (!supabase) return (mode = "local");
  const { error } = await supabase
    .from("participants")
    .select("id")
    .limit(1)
    .then((r) => r, (e) => ({ error: e }));
  if (error) {
    const offline = /fetch failed|network|ENOTFOUND|ECONN/i.test(error.message || "");
    modeNote = offline
      ? `Supabase에 연결할 수 없어 로컬 파일(server/data/study.json)을 씁니다: ${error.message}`
      : `Supabase에 participants 표가 없어 로컬 파일을 씁니다 (supabase/schema.sql 실행 필요): ${error.message}`;
    console.warn("[study]", modeNote);
    return (mode = "local");
  }
  return (mode = "supabase");
}
// 서버가 뜰 때 미리 확인해 둔다 (Supabase 연결이 안 되면 첫 요청이 시간 초과까지 기다리지 않게)
const warmup = ready().catch(() => {});
void warmup;

export async function studyStorage() {
  return { mode: await ready(), note: modeNote };
}

function newCode(len = 10) {
  let s = "";
  for (let i = 0; i < len; i++) s += ALPHABET[crypto.randomInt(ALPHABET.length)];
  return s;
}
const newId = (p) => `${p}_${crypto.randomBytes(6).toString("base64url")}`;
export const bandForAge = (age) => (Number(age) >= 12 ? "formal" : "concrete");

/* ── 로컬 파일 ─────────────────────────────────────── */
function readLocal() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    return { families: [], participants: [] };
  }
}
function writeLocal(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(FILE + ".tmp", JSON.stringify(db, null, 2));
  fs.renameSync(FILE + ".tmp", FILE);
}

/* ── Supabase 행 ↔ 객체 ──────────────────────────────── */
const famRow = (f) => ({ id: f.id, label: f.label, test: f.test, note: f.note, created_at: f.createdAt });
const famObj = (r) => ({ id: r.id, label: r.label, test: r.test, note: r.note, createdAt: r.created_at });
const partRow = (p) => ({
  id: p.id, family_id: p.familyId, role: p.role, code: p.code, name: p.name, age: p.age, band: p.band,
  state: p.state, revoked: Boolean(p.revoked), created_at: p.createdAt, updated_at: p.updatedAt,
  ...(p.relation ? { relation: p.relation } : {}), // 값이 있을 때만 보낸다 (relation 열이 아직 없는 DB에서도 등록이 되게)
});
const partObj = (r) => ({
  id: r.id, familyId: r.family_id, role: r.role, code: r.code, name: r.name, age: r.age, band: r.band,
  state: r.state || {}, revoked: Boolean(r.revoked), relation: r.relation || "", createdAt: r.created_at, updatedAt: r.updated_at,
});

/* ── 연구자 ────────────────────────────────────────── */
// input: { label, note, test, child: { name, age, code? }, parent: { name, relation?, code? } }
// code를 주지 않으면 무작위로 만든다. 줄 때는 영문 소문자·숫자 6~20자, 다른 사람과 겹치면 안 된다.
export async function createFamily(input) {
  const label = String(input?.label || "").trim();
  const child = input?.child || {};
  const parent = input?.parent || {};
  const age = Number(child.age);
  if (!label) throw new Error("가족 이름표가 필요해요");
  if (!String(child.name || "").trim() || !(age >= 5 && age <= 18)) throw new Error("아이 이름과 나이(5~18)가 필요해요");
  if (!String(parent.name || "").trim()) throw new Error("보호자 이름이 필요해요");

  for (const c of [child.code, parent.code].filter(Boolean)) {
    if (!/^[a-z0-9]{6,20}$/.test(c)) throw new Error(`코드 형식이 맞지 않아요: ${c}`);
    if (await findByCode(c)) throw new Error(`이미 쓰는 코드예요: ${c}`);
  }
  if (child.code && child.code === parent.code) throw new Error("아이와 보호자 코드가 같아요");

  const now = new Date().toISOString();
  const family = { id: newId("fam"), label, test: input.test !== false, note: String(input.note || ""), createdAt: now };
  const base = { familyId: family.id, state: {}, createdAt: now, updatedAt: now };
  const people = [
    { ...base, id: newId("p"), role: "child", code: child.code || newCode(), name: child.name.trim(), age, band: bandForAge(age) },
    { ...base, id: newId("p"), role: "parent", code: parent.code || newCode(), name: parent.name.trim(), age: null, band: "parent", relation: cleanRelation(parent.relation) },
  ];

  if ((await ready()) === "supabase") {
    const f = await supabase.from("families").insert(famRow(family));
    if (f.error) throw new Error(f.error.message);
    const p = await supabase.from("participants").insert(people.map(partRow));
    if (p.error) {
      await supabase.from("families").delete().eq("id", family.id); // 사람 없는 가족이 남지 않게
      throw new Error(hint(p.error.message));
    }
  } else {
    const db = readLocal();
    db.families.push(family);
    db.participants.push(...people);
    writeLocal(db);
  }
  return { ...family, participants: people };
}

// 보호자와 아이의 관계: 짧은 글자만 (엄마, 아빠, 할머니 …)
const cleanRelation = (v) => String(v || "").trim().slice(0, 10);

export async function listFamilies() {
  let families, participants;
  if ((await ready()) === "supabase") {
    const f = await supabase.from("families").select("*").order("created_at");
    if (f.error) throw new Error(f.error.message);
    const p = await supabase.from("participants").select("*").order("created_at");
    if (p.error) throw new Error(p.error.message);
    families = f.data.map(famObj);
    participants = p.data.map(partObj);
  } else {
    ({ families, participants } = readLocal());
  }
  return families.map((f) => ({ ...f, participants: participants.filter((p) => p.familyId === f.id) }));
}

/* ── 연구자: 고치기·지우기·링크 다시 발급 ───────────────── */
// 표에 새 열이 아직 없을 때 무엇을 하면 되는지 알려 준다
const hint = (msg) => (/Could not find the '(\w+)' column/.test(msg) ? `Supabase 표에 ${msg.match(/'(\w+)' column/)[1]} 열이 없어요. SQL Editor에서 supabase/schema.sql을 다시 실행해 주세요.` : msg);
async function patchRow(table, id, row) {
  const { error } = await supabase.from(table).update(row).eq("id", id);
  if (error) throw new Error(hint(error.message));
}

// 연구자가 가족 단위로 정하는 값을 그 가족 모두의 기록(state)에 같은 값으로 적는다.
//   dreamBy   가족이 같이 정한 "꿈 만들기 약속 시간" ("HH:MM", "" 이면 지운다)
//   startDate 연구 시작 날짜 ("YYYY-MM-DD"). 그날이 1일째가 된다. 비어 있으면 건드리지 않는다(처음 들어온 날이 1일째).
// 가족 표에 칸을 더하지 않으려고 각 사람의 state에 둔다 (state는 JSON이라 스키마를 바꾸지 않아도 된다).
export async function setFamilyPlan(familyId, { dreamBy, startDate } = {}) {
  const set = {};
  if (typeof dreamBy === "string") set.dreamBy = /^([01]\d|2[0-3]):[0-5]\d$/.test(dreamBy) ? dreamBy : "";
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(startDate || ""));
  // 그날 한국 시각 낮 12시로 적는다: 서버 시간대(UTC)와 참여자 폰의 시간대가 달라도 같은 날짜로 읽힌다
  if (m) set.startedAt = Date.UTC(+m[1], +m[2] - 1, +m[3], 3);
  if (!Object.keys(set).length) return {};
  let ids;
  if ((await ready()) === "supabase") {
    const { data, error } = await supabase.from("participants").select("id").eq("family_id", familyId);
    if (error) throw new Error(error.message);
    ids = data.map((x) => x.id);
  } else ids = readLocal().participants.filter((x) => x.familyId === familyId).map((x) => x.id);
  for (const id of ids) {
    await withLock(id, async () => {
      const p = await findById(id);
      const next = { ...(p.state || {}), ...set };
      if (!next.dreamBy) delete next.dreamBy;
      await writeState(id, next);
    });
  }
  return set;
}

// patch: { label?, note?, test? }
export async function updateFamily(id, patch = {}) {
  const row = {};
  if (typeof patch.label === "string" && patch.label.trim()) row.label = patch.label.trim();
  if (typeof patch.note === "string") row.note = patch.note;
  if (typeof patch.test === "boolean") row.test = patch.test;
  if ((await ready()) === "supabase") await patchRow("families", id, row);
  else {
    const db = readLocal();
    const f = db.families.find((x) => x.id === id);
    if (!f) return null;
    Object.assign(f, row);
    writeLocal(db);
  }
  return row;
}

// 가족과 그 가족의 참여자 기록을 모두 지운다 (되돌릴 수 없다)
export async function deleteFamily(id) {
  if ((await ready()) === "supabase") {
    const { error } = await supabase.from("families").delete().eq("id", id); // participants는 on delete cascade
    if (error) throw new Error(error.message);
  } else {
    const db = readLocal();
    db.families = db.families.filter((f) => f.id !== id);
    db.participants = db.participants.filter((p) => p.familyId !== id);
    writeLocal(db);
  }
  return true;
}

// patch: { name?, age?, revoked?, reissue? } — reissue면 새 코드를 만들고 옛 링크는 더 이상 열리지 않는다
export async function updateParticipant(id, patch = {}) {
  const p = await findById(id);
  if (!p) return null;
  const row = { updated_at: new Date().toISOString() };
  if (typeof patch.name === "string" && patch.name.trim()) row.name = patch.name.trim();
  if (p.role === "child" && patch.age != null) {
    const age = Number(patch.age);
    if (!(age >= 5 && age <= 18)) throw new Error("나이는 5~18이어야 해요");
    row.age = age;
    row.band = bandForAge(age);
  }
  if (p.role === "parent" && typeof patch.relation === "string") row.relation = cleanRelation(patch.relation);
  if (typeof patch.revoked === "boolean") row.revoked = patch.revoked;
  if (patch.reissue) {
    row.code = newCode();
    row.revoked = false;
  }
  if ((await ready()) === "supabase") await patchRow("participants", id, row);
  else {
    const db = readLocal();
    const x = db.participants.find((q) => q.id === id);
    const { updated_at, ...rest } = row;
    Object.assign(x, rest, { updatedAt: updated_at });
    writeLocal(db);
  }
  return { ...p, ...row };
}

/* ── 참여자 (개인 링크의 코드로 들어온다) ───────────────── */
// 끊긴 링크(revoked)는 없는 링크와 똑같이 다룬다.
export async function findByCode(code) {
  const c = String(code || "").trim().toLowerCase();
  if (!/^[a-z0-9]{6,20}$/.test(c)) return null;
  const p = await findOne("code", c);
  return p && !p.revoked ? p : null;
}
export const findById = (id) => findOne("id", id);

async function findOne(col, val) {
  if ((await ready()) === "supabase") {
    const { data, error } = await supabase.from("participants").select("*, families(label, test)").eq(col, val).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    return { ...partObj(data), family: { label: data.families?.label, test: data.families?.test } };
  }
  const db = readLocal();
  const p = db.participants.find((x) => x[col] === val);
  if (!p) return null;
  const f = db.families.find((x) => x.id === p.familyId);
  return { ...p, state: p.state || {}, family: { label: f?.label, test: f?.test } };
}

// 같은 가족의 다른 사람들이 만든 꿈. 개수와, 다 만들어진 꿈의 이야기(shared)를 준다.
// 가족끼리 서로의 꿈을 읽고 되돌아보기 카드를 쓴다. 그 사람이 넣은 재료·사진·그 사람이 쓴 카드(whatIf)·생성 기록은 주지 않는다.
export async function familyMates(p) {
  let rows;
  if ((await ready()) === "supabase") {
    const { data, error } = await supabase.from("participants").select("*").eq("family_id", p.familyId);
    if (error) throw new Error(error.message);
    rows = data;
  } else rows = readLocal().participants.filter((x) => x.familyId === p.familyId);
  return rows
    .filter((x) => x.id !== p.id)
    .map((x) => {
      const dreams = (x.state?.dreams || []).filter((d) => COUNTED.has(d.status));
      // sent: 보낸 시각들 (앱이 자기 시간대로 '오늘 몇 개'를 센다)
      const shared = dreams
        .filter((d) => d.nightmare && (d.status === "arrived" || d.status === "shelved"))
        .map((d) => ({ id: d.id, day: d.day, assistant: d.assistant, sentAt: d.sentAt, status: "shared", nightmare: noTurningPoint(d.nightmare) }));
      return { role: x.role, name: x.name, relation: x.relation || "", dreams: dreams.length, sent: dreams.map((d) => d.sentAt).filter(Boolean), shared };
    });
}
const COUNTED = new Set(["brewing", "arrived", "shelved"]);

/* ── 상태 저장 ─────────────────────────────────────── */
// 한 사람의 상태를 읽고-고치고-쓰는 일은 차례로 한다 (앱의 저장과 서버의 꿈 생성이 서로 덮어쓰지 않게).
const locks = new Map();
function withLock(id, fn) {
  const run = (locks.get(id) || Promise.resolve()).then(fn, fn);
  locks.set(id, run.catch(() => {}));
  return run;
}
async function writeState(id, state) {
  const updatedAt = new Date().toISOString();
  if ((await ready()) === "supabase") await patchRow("participants", id, { state, updated_at: updatedAt });
  else {
    const db = readLocal();
    const row = db.participants.find((x) => x.id === id);
    row.state = state;
    row.updatedAt = updatedAt;
    writeLocal(db);
  }
  return updatedAt;
}

const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
function cleanAnswers(o, n = 2000) {
  const out = {};
  for (const [k, v] of Object.entries(o && typeof o === "object" ? o : {}).slice(0, 20)) {
    if (typeof v === "string") out[k.slice(0, 40)] = v.slice(0, n);
    else if (Array.isArray(v)) out[k.slice(0, 40)] = v.filter((x) => typeof x === "string").slice(0, 8).map((x) => x.slice(0, 200));
  }
  return out;
}
// 참여자가 붙인 AI 화면 사진. key는 서버가 저장하며 돌려준 이름(photos/…), reading은 서버가 사진에서 읽어 준 내용,
// confirmed는 참여자가 읽은 내용이 맞다고 했는지. 사진 자체는 저장소에 있고 여기에는 이름만 둔다.
function cleanPhoto(ph) {
  if (!ph) return null;
  const out = { attached: true, name: str(ph.name, 120) };
  if (typeof ph.key === "string" && /^photos\/[\w-]{1,64}\/[a-z0-9]{6,24}\.jpg$/i.test(ph.key)) out.key = ph.key;
  if (ph.reading && typeof ph.reading === "object") {
    const r = ph.reading;
    out.reading = { ok: r.ok === true, asked: str(r.asked, 600), answered: str(r.answered, 600), topic: str(r.topic, 120), pii: (Array.isArray(r.pii) ? r.pii : []).slice(0, 8).map((x) => str(x, 40)), demo: r.demo === true || undefined };
    out.confirmed = ph.confirmed === true;
  }
  return out;
}
// 앱이 새로 만든 꿈: 재료만 받는다. 악몽·생성 상태는 서버만 쓴다.
function newDream(d) {
  if (!d || typeof d.id !== "string" || !/^[a-z0-9]{4,24}$/i.test(d.id)) return null;
  return {
    id: d.id,
    day: Math.max(1, Math.min(30, Number(d.day) || 1)),
    assistant: str(d.assistant, 20) || null,
    input: cleanAnswers(d.input),
    ingredients: { ...cleanAnswers(d.ingredients, 200), ...readFutureControls(d.ingredients || {}) },
    photo: cleanPhoto(d.photo),
    status: "brewing",
    sentAt: Number.isFinite(d.sentAt) ? d.sentAt : Date.now(),
  };
}
function cleanWhatIf(w) {
  if (!w || typeof w !== "object") return undefined;
  const out = {};
  for (const [k, v] of Object.entries(w).slice(0, 12)) {
    if (typeof v === "string") out[k.slice(0, 40)] = v.slice(0, 2000);
    else if (typeof v === "number" || typeof v === "boolean") out[k.slice(0, 40)] = v;
  }
  return out;
}

// 앱이 보낸 상태를 저장된 상태에 합친다.
//   앱이 정하는 것: 새 꿈의 재료, 돌아보기 카드 답, 도착한 꿈을 읽음(shelved)으로 바꾸기, 시작일,
//                  가족의 꿈에 쓴 되돌아보기 카드(reflections: { 꿈 id: 답 }). 쓴 사람의 기록에만 남고 꿈 주인에게는 주지 않는다.
//   연구자가 정하는 것: 꿈 만들기 약속 시간(dreamBy, "HH:MM"). 앱은 바꾸지 못한다.
//   서버만 정하는 것: 악몽 내용, 생성 상태(gen), 만드는 중 → 도착·실패
// 돌려주는 added는 이번에 새로 들어온 꿈 (서버가 생성을 시작한다).
function mergeState(old = {}, s = {}) {
  const dreams = [...(old.dreams || [])];
  const added = [];
  for (const d of Array.isArray(s.dreams) ? s.dreams.slice(0, MAX_DREAMS) : []) {
    const k = dreams.findIndex((x) => x.id === d?.id);
    if (k === -1) {
      const nd = dreams.length < MAX_DREAMS ? newDream(d) : null;
      if (nd) {
        dreams.push(nd);
        added.push(nd);
      }
      continue;
    }
    const cur = dreams[k];
    const whatIf = cleanWhatIf(d.whatIf) ?? cur.whatIf;
    const status = cur.status === "arrived" && d.status === "shelved" ? "shelved" : cur.status;
    dreams[k] = { ...cur, whatIf, status };
  }
  const reflections = { ...(old.reflections || {}) };
  if (s.reflections && typeof s.reflections === "object") {
    for (const [id, w] of Object.entries(s.reflections).slice(0, MAX_DREAMS)) {
      const clean = /^[a-z0-9]{4,24}$/i.test(id) ? cleanWhatIf(w) : undefined;
      if (clean) reflections[id] = clean;
    }
  }
  return {
    state: {
      ...(old.dreamBy ? { dreamBy: old.dreamBy } : {}),
      ...(Object.keys(reflections).length ? { reflections } : {}),
      welcomed: Boolean(old.welcomed || s.welcomed || s.assistant),
      directorIntroSeen: old.directorIntroSeen === true || s.directorIntroSeen === true,
      startedAt: old.startedAt || (Number.isFinite(s.startedAt) ? s.startedAt : null),
      dayShift: Number.isFinite(s.dayShift) ? Math.max(0, Math.min(14, s.dayShift)) : old.dayShift || 0,
      dreams,
    },
    added,
  };
}

export async function saveState(code, incoming) {
  const who = await findByCode(code);
  if (!who) return null;
  return withLock(who.id, async () => {
    const p = await findById(who.id);
    const { state, added } = mergeState(p.state, incoming);
    const updatedAt = await writeState(p.id, state);
    return { updatedAt, added, participant: { ...p, state } };
  });
}

// 서버가 꿈 하나를 고친다 (생성 결과 쓰기). fn(dream) → 바꿀 값. 꿈이 없으면 null.
export async function patchDream(participantId, dreamId, fn) {
  return withLock(participantId, async () => {
    const p = await findById(participantId);
    const dreams = p?.state?.dreams || [];
    const k = dreams.findIndex((d) => d.id === dreamId);
    if (k === -1) return null;
    const next = { ...dreams[k], ...fn(dreams[k]) };
    await writeState(p.id, { ...p.state, dreams: dreams.map((d, i) => (i === k ? next : d)) });
    return next;
  });
}

// 참여자에게 돌려줄 모양 (코드·내부 id·생성 기록은 빼고)
export function publicView(p, mates = []) {
  const state = p.state || {};
  return {
    role: p.role, name: p.name, age: p.age, band: p.band,
    state: { ...state, dreams: (state.dreams || []).map(publicDream) },
    family: { label: p.family?.label, test: Boolean(p.family?.test), mates },
  };
}
// 왜 못 만들었는지는 참여자에게 세 갈래로만 알린다 (why): 다시 보낼 수 있음 / 오늘 한도 / 그 밖
// 되감기 지점은 없앤 기능이다. 예전에 만든 꿈에 남아 있어도 앱으로 보내지 않는다.
const noTurningPoint = (n) => { if (!n) return n; const { turningPoint, ...rest } = n; return rest; };

function publicDream(d) {
  const { gen, selection, selectionHistory, ...rest } = d;
  if (rest.nightmare) rest.nightmare = noTurningPoint(rest.nightmare);
  if (rest.nightmare) rest.nightmare = noTurningPoint(rest.nightmare);
  return {...rest,...(gen?.why?{why:gen.why}:{}),...(selection&&!selection.skipped?{picked:true}:{}),...(d.status==="choosing"?{candidates:gen?.presented||[],demo:!!gen?.demoCandidates}: {})};
}

// Persist only a choice from the server-screened, actually presented list. Lock prevents double-submit.
export async function selectFuture(p, dreamId, body={}) {
  return withLock(p.id,async()=>{
    const fresh=await findById(p.id), dreams=fresh.state?.dreams||[];
    const i=dreams.findIndex(d=>d.id===dreamId), d=dreams[i];
    if(!d||d.status!=="choosing")return null;
    const skip=body.skip===true;
    if(!skip&&!d.gen?.presented?.some(c=>c.id===body.candidateId))return null;
    const selection=skip?{skipped:true,at:Date.now()}:{candidateId:body.candidateId,reason:str(body.reason,1000),creativeIngredient:str(body.creativeIngredient,200),at:Date.now()};
    const next={...d,selection,selectionHistory:[...(d.selectionHistory||[]),selection],status:skip?"skipped":"brewing",gen:{...d.gen,state:skip?"skipped":"queued",attempts:0,startedAt:0}};
    const state={...fresh.state,dreams:dreams.map((x,j)=>j===i?next:x)};
    await writeState(p.id,state);
    return {participant:{...fresh,state},dream:next};
  });
}
