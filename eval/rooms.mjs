// 꿈 제작소 방 3D 컨셉 그림: 전체 지도 1장 + 방 8개 (Notion「꿈 제작소 v2 설계안」 플로우).
//   node eval/rooms.mjs --run rooms1
// 전체 지도를 먼저 그리고, 방들은 그 그림을 참고로 넘겨 재질·화풍을 맞춘다. 화풍은 장면 그림(H2)과 같은 손맛.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i === -1 ? d : process.argv[i + 1]; };
const run = arg("run", "rooms1");
const MODEL = process.env.NIGHTMAIRE_IMAGE_MODEL || "gpt-image-2.6-flare";
const dir = path.join(here, "runs", run);
fs.mkdirSync(dir, { recursive: true });

const LOOK = `Look: 3D concept art of a handmade miniature diorama, seen from a 3/4 isometric angle as a cutaway room with the front wall removed, floating on a soft paper-colored background. Everything is built from matte paper, card, felt and clay, and every surface has a chalky colored-pencil texture with visible paper grain, like a 1970s picture book turned into a tiny set. Simple, slightly wobbly shapes, few objects, generous empty space, soft diffuse light, gentle depth of field. The one key object of the room glows softly in milky white with a hazy halo. If a child appears: a small Korean 11-year-old in loose cream-white pajamas, short dark hair, round face with dot eyes. Calm, curious, a little uncanny, never scary.
Never: written words, letters, numbers, signs with text, logos, UI, realistic photo style, glossy plastic, anime style, monsters, gore.`;

const ROOMS = [
  { id: "0-map", name: "제작소 전체 지도", palette: "dusky lavender, teal, peach and dawn pink, one color per room",
    scene: "A whole tiny dream film studio seen from above at an isometric angle, like a dollhouse with the roof lifted off: eight small rooms connected by winding paper corridors around a central lobby. Each room has its own soft color. Tiny film reels, a little cinema with seats, a bedroom set with a bed, shelves of film canisters, a branching glowing tree room. A small child in pajamas stands in the lobby looking at it all." },
  { id: "1-lobby", name: "0. 로비", palette: "dusky lavender and warm lamp-orange",
    scene: "The studio lobby: a big standing map board of the eight rooms drawn as simple shapes (no text), a small old film projector casting a glowing rectangle onto the wall where a tiny memory turns into a film frame, a folded director's chair with a blank name card, a little ticket window. The projector beam is the glowing key object." },
  { id: "2-vault", name: "1. 기억 보관소", palette: "dusty plum and soft amber",
    scene: "A memory archive: tall wooden shelves full of round film canisters, sorted into three shelf sections marked only by color tabs (warm, cool, silvery). A rolling library ladder. The child pulls one film canister off the shelf and it glows softly in their hands." },
  { id: "3-field", name: "2. 취재실", palette: "teal and pale mint with a little violet",
    scene: "A reporter's field desk: a corkboard with a 4-panel storyboard of simple sketches pinned in a row, string connecting little sticky notes and tiny scattered everyday objects (an eraser, a key ring, a phone, a pencil), a magnifying glass, a desk lamp. The magnifying glass glows over one small detail." },
  { id: "4-interview", name: "3. 인터뷰 부스", palette: "warm peach and soft gold",
    scene: "A small documentary interview booth: one cozy chair facing a boxy vintage film camera on a tripod, a soft key light on a stand, a paper backdrop, and a small row of face cards on the wall showing simple expressions (happy, worried, flat). The empty chair is lit by a glowing pool of light, waiting for the director to sit." },
  { id: "5-multiverse", name: "4. 멀티버스실", palette: "deep teal, violet and points of white light",
    scene: "A multiverse room: from a glowing seed-like object on a pedestal in the center, softly glowing threads branch outward and then branch again, like a tree of paths spreading across the floor and walls, each branch ending in a tiny door or a small floating scene. Some branch tips carry small round colored dot stickers (warm, cool, grey). The child stands at the center touching the seed." },
  { id: "6-bedroom", name: "5. 침실 세트", palette: "dusky blue and lamp-orange, dimming",
    scene: "A film-set bedroom built inside the studio: a small bed with a puffy pillow and paper folded notes being slipped under it, a bedside table with exactly three small objects, a big round dimmer knob on the wall. Studio lights on stands and cables are visible at the edges of the set. The bedside lamp is the glowing key object, half dimmed." },
  { id: "7-screening", name: "6. 상영관", palette: "deep cobalt and indigo with one point of white light",
    scene: "A tiny cinema: a few soft velvet seats, a glowing screen showing a soft blurry dream picture, and two small doors set into the wall on either side of the screen, one warm and one cool. A single child sits in the middle seat, lit by the screen's glow." },
  { id: "8-edit", name: "7. 편집실", palette: "pale dawn pink and soft sky blue, morning light",
    scene: "An editing room at dawn: an old editing desk with film strips hanging from a line like laundry, a pair of scissors, a film reel, and a corkboard with three kinds of blank cards in three colors. One film frame is lifted out and glows softly as if it is being reshot. A window shows a pale sunrise." },
];

const API = "https://api.openai.com/v1/images";
async function call(endpoint, init) {
  const t0 = Date.now();
  const r = await fetch(`${API}/${endpoint}`, { method: "POST", headers: { Authorization: "Bearer " + process.env.OPENAI_API_KEY, ...(init.headers || {}) }, body: init.body });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${endpoint} ${r.status}: ${j.error?.message || "unknown"}`);
  return { buf: Buffer.from(j.data[0].b64_json, "base64"), ms: Date.now() - t0 };
}
const opts = { model: MODEL, size: "1536x1024", quality: "medium", output_format: "jpeg" };
const generate = (prompt) => call("generations", { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...opts, prompt }) });
const edit = (prompt, ref) => {
  const f = new FormData();
  for (const [k, v] of Object.entries({ ...opts, prompt })) f.append(k, v);
  f.append("image[]", new Blob([ref], { type: "image/jpeg" }), "reference.jpg");
  return call("edits", { body: f });
};
const REF = "The attached image is the overview of the same miniature studio. Keep exactly the same materials, texture, line quality and lighting, but show only the one room described below, up close, in its own color palette. Do not copy the reference composition.\n\n";
const prompt = (r) => `${r.scene}\nColor palette for this room: ${r.palette}, plus milky white glow.\n\n${LOOK}`;

const save = (r, res) => { fs.writeFileSync(path.join(dir, r.id + ".jpg"), res.buf); console.log(`✓ ${r.id} ${(res.ms / 1000).toFixed(0)}s`); };
const [first, ...rest] = ROOMS;
let ref = null;
try { const res = await generate(prompt(first)); ref = res.buf; save(first, res); } catch (e) { console.log("✗", first.id, e.message); }
await Promise.all(rest.map(async (r) => {
  try { save(r, ref ? await edit(REF + prompt(r), ref) : await generate(prompt(r))); }
  catch (e) { console.log("✗", r.id, e.message); }
}));
fs.writeFileSync(path.join(dir, "rooms.json"), JSON.stringify(ROOMS.map(({ id, name, palette, scene }) => ({ id, name, palette, scene })), null, 1));
