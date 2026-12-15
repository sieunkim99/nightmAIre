// 저장소: SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY가 있으면 Supabase, 없으면 로컬 파일 (로컬 개발·eval).
//   로그  → Postgres public.events (없으면 server/data/events.jsonl)
//   그림  → 비공개 Storage 버킷 dream-images + 서명 URL (없으면 server/data/images + /api/img)
// 스키마는 supabase/schema.sql. NIGHTMAIRE_STORAGE=local 로 강제로 로컬을 쓸 수 있다.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(here, "data");
export const IMG_DIR = path.join(DATA_DIR, "images");
const EVENTS_FILE = path.join(DATA_DIR, "events.jsonl");
const BUCKET = "dream-images";
const SIGNED_TTL = 60 * 60 * 12; // 12시간: 한 번의 수업·데모 동안 유지

const useSupabase =
  Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) && process.env.NIGHTMAIRE_STORAGE !== "local";
const sb = useSupabase
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
  : null;

export const storageMode = useSupabase ? "supabase" : "local";
export const supabase = sb; // study.mjs(참여 가족)도 같은 클라이언트를 쓴다
fs.mkdirSync(DATA_DIR, { recursive: true });

function appendLocal(row) {
  fs.appendFileSync(EVENTS_FILE, JSON.stringify(row) + "\n");
}

// 로그 한 건. 응답을 막지 않도록 기다리지 않는다. Supabase 쓰기가 실패하면 로컬 파일에 남긴다.
export function logEvent(event) {
  const row = { ts: new Date().toISOString(), ...event };
  if (!sb) return appendLocal(row);
  const { ts, type, sessionId, ...payload } = row;
  sb.from("events")
    .insert({ ts, type, session_id: sessionId ?? null, payload })
    .then(({ error }) => {
      if (error) {
        console.error("[storage] event insert failed, kept locally:", error.message);
        appendLocal(row);
      }
    });
}

// 콘솔·내보내기용: 예전 JSONL과 같은 모양({ts, type, sessionId, ...})으로 돌려준다.
export async function readEvents() {
  if (!sb) {
    if (!fs.existsSync(EVENTS_FILE)) return [];
    return fs.readFileSync(EVENTS_FILE, "utf8").split("\n").filter(Boolean).flatMap((l) => {
      try { return [JSON.parse(l)]; } catch { return []; }
    });
  }
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from("events").select("ts,type,session_id,payload").order("id").range(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...data.map((r) => ({ ts: r.ts, type: r.type, sessionId: r.session_id ?? undefined, ...r.payload })));
    if (data.length < 1000) return out;
  }
}

// name에 폴더가 있을 수 있다 (참여자가 올린 AI 화면 사진은 photos/<참여자 id>/… 아래에 둔다)
export async function saveImage(name, buf) {
  if (!sb) {
    fs.mkdirSync(path.dirname(path.join(IMG_DIR, name)), { recursive: true });
    fs.writeFileSync(path.join(IMG_DIR, name), buf);
    return name;
  }
  const { error } = await sb.storage.from(BUCKET).upload(name, buf, { contentType: "image/jpeg", upsert: false });
  if (error) throw new Error("upload " + error.message);
  return name;
}

// 저장 이름 → 브라우저가 쓸 주소. 실패한 장면(null)은 null 그대로.
export async function imageUrls(names) {
  if (!sb) return names.map((n) => (n ? `/api/img/${n}` : null));
  const keys = names.filter(Boolean);
  if (!keys.length) return names.map(() => null);
  const { data, error } = await sb.storage.from(BUCKET).createSignedUrls(keys, SIGNED_TTL);
  if (error) throw new Error("sign " + error.message);
  const byKey = Object.fromEntries(data.map((d) => [d.path, d.signedUrl]));
  return names.map((n) => (n ? byKey[n] || null : null));
}
