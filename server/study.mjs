// 참여 가족 (7일 가정 연구). 로그인 대신 연구자가 사람마다 개인 링크(/?c=코드)를 발급한다.
//   family       { id, label, test, note, createdAt }
//   participant  { id, familyId, role: "child"|"parent", code, name, age, band, state, createdAt, updatedAt }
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
  state: p.state, created_at: p.createdAt, updated_at: p.updatedAt,
});
const partObj = (r) => ({
  id: r.id, familyId: r.family_id, role: r.role, code: r.code, name: r.name, age: r.age, band: r.band,
  state: r.state || {}, createdAt: r.created_at, updatedAt: r.updated_at,
});

/* ── 연구자 ────────────────────────────────────────── */
// input: { label, note, test, child: { name, age, code? }, parent: { name, code? } }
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
    { ...base, id: newId("p"), role: "parent", code: parent.code || newCode(), name: parent.name.trim(), age: null, band: "parent" },
  ];

  if ((await ready()) === "supabase") {
    const f = await supabase.from("families").insert(famRow(family));
    if (f.error) throw new Error(f.error.message);
    const p = await supabase.from("participants").insert(people.map(partRow));
    if (p.error) throw new Error(p.error.message);
  } else {
    const db = readLocal();
    db.families.push(family);
    db.participants.push(...people);
    writeLocal(db);
  }
  return { ...family, participants: people };
}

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

/* ── 참여자 (개인 링크의 코드로 들어온다) ───────────────── */
export async function findByCode(code) {
  const c = String(code || "").trim().toLowerCase();
  if (!/^[a-z0-9]{6,20}$/.test(c)) return null;
  if ((await ready()) === "supabase") {
    const { data, error } = await supabase.from("participants").select("*, families(label, test)").eq("code", c).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    return { ...partObj(data), family: { label: data.families?.label, test: data.families?.test } };
  }
  const db = readLocal();
  const p = db.participants.find((x) => x.code === c);
  if (!p) return null;
  const f = db.families.find((x) => x.id === p.familyId);
  return { ...p, family: { label: f?.label, test: f?.test } };
}

// 웹앱 상태 저장. 알려진 키만 받는다.
function cleanState(s = {}) {
  const dreams = Array.isArray(s.dreams) ? s.dreams.slice(0, MAX_DREAMS) : [];
  return {
    assistant: typeof s.assistant === "string" ? s.assistant.slice(0, 20) : null,
    welcomed: Boolean(s.welcomed || s.assistant), // 처음 인사를 봤는지 (조수는 꿈마다 고른다)
    startedAt: Number.isFinite(s.startedAt) ? s.startedAt : null,
    dayShift: Number.isFinite(s.dayShift) ? Math.max(0, Math.min(14, s.dayShift)) : 0,
    dreams,
  };
}
export async function saveState(code, state) {
  const p = await findByCode(code);
  if (!p) return null;
  const next = cleanState(state);
  const updatedAt = new Date().toISOString();
  if ((await ready()) === "supabase") {
    const { error } = await supabase.from("participants").update({ state: next, updated_at: updatedAt }).eq("id", p.id);
    if (error) throw new Error(error.message);
  } else {
    const db = readLocal();
    const row = db.participants.find((x) => x.id === p.id);
    row.state = next;
    row.updatedAt = updatedAt;
    writeLocal(db);
  }
  return { updatedAt };
}

// 참여자에게 돌려줄 모양 (코드·내부 id는 빼고)
export function publicView(p) {
  return {
    role: p.role, name: p.name, age: p.age, band: p.band, state: p.state || {},
    family: { label: p.family?.label, test: Boolean(p.family?.test) },
  };
}
