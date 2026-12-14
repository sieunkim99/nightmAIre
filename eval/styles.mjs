// 그림 스타일 후보 비교: 같은 이야기(스모크 single·opus「풀이 칸이 비던 밤」)의 장면 몇 개를 스타일별로 그린다.
//   node eval/styles.mjs --run style1 --scenes 1,3,5
// 앱과 같은 방식: 첫 장면을 먼저 그리고, 나머지는 그 그림을 참고 이미지로 넘긴다.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scenePrompt } from "../server/imagePrompts.mjs";
import { FIXTURES } from "./fixtures.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i === -1 ? d : process.argv[i + 1]; };
const run = arg("run", "style1");
const pick = arg("scenes", "1,3,5").split(",").map((n) => Number(n) - 1);
const only = arg("styles", "");
const MODEL = process.env.NIGHTMAIRE_IMAGE_MODEL || "gpt-image-2.6-flare";
const dir = path.join(here, "runs", run);
fs.mkdirSync(dir, { recursive: true });

const SAFE = "Never: blood, injury, monsters, weapons, horror gore, written words, letters, captions, speech bubbles or UI text.";
// H2: 그림체는 H와 같고, 색은 장면(이야기 박자)마다 바뀐다.
const H2_PALETTE = {
  opening: "dusky lavender and warm lamp-orange, like an ordinary evening at home",
  rule: "teal and pale mint with a little violet, curious and odd",
  wish: "peach, warm gold and soft pink, glowing and appealing",
  cost: "dusty grey-green and faded ochre, the warmth draining out",
  climax: "deep cobalt and indigo with one point of white light",
  wake: "pale dawn pink and soft sky blue, thin morning light",
};

export const STYLES = {
  A_papercut: {
    label: "A. 종이·점토 그림책 (예전 앱)",
    style: `Style: a handmade, slightly surreal picture-book illustration for Korean 11-year-olds — paper cut-outs, clay and felt textures, like a stop-motion dream set. Muted night palette (indigo, violet, deep plum) with one small warm light source. Soft film grain. Simple faces with small dot eyes, gentle expressions. Calm, strange and quiet rather than scary.\n${SAFE} No realistic photo style.`,
  },
  B_miniature: {
    label: "B. 미니어처 촬영 세트",
    style: `Style: a photograph of a handmade miniature film set built for a dream studio — tiny wooden furniture, cardboard walls, felt-and-wire puppet characters, visible craft seams. Shallow depth of field (tilt-shift), warm practical studio lights, cool moonlit fill. The puppet has a simple round face with dot eyes. Feels like a behind-the-scenes still from a stop-motion movie. Calm, strange and quiet rather than scary.\n${SAFE}`,
  },
  C_gouache: {
    label: "C. 과슈·색연필 그림책",
    style: `Style: a Korean contemporary picture-book illustration in gouache and colored pencil on textured paper. Visible brush strokes and pencil hatching, flat but soft shapes, generous empty space. Night palette of deep blue and grey-green with one warm yellow lamp. Simple faces with dot eyes. Quiet, dreamy, a little uncanny.\n${SAFE} No realistic photo style.`,
  },
  D_riso: {
    label: "D. 리소그래프 인쇄",
    style: `Style: a risograph-printed zine illustration using only three spot inks — fluorescent pink, medium blue and sunflower yellow — with overprint mixing, grainy halftone texture and slight misregistration. Bold simple shapes, flat perspective, dot-eyed characters. Playful but eerie.\n${SAFE} No realistic photo style.`,
  },
  F_bluelight: {
    label: "F. 파란 밤, 빛나는 선 그림",
    style: `Style: a naive, hand-drawn picture-book illustration on a flat cobalt-blue and powder-blue ground. Thin, slightly wobbly ink outlines filled with soft colored pencil and chalky gouache. Figures and important objects are pale, almost white, and glow softly as if lit from within, with a faint bluish halo. Very few colors: blue tones, milky white, and tiny touches of pale yellow. Lots of empty blue space, simple round dot-eyed faces, gentle and lonely. Soft paper grain, slightly hazy and out of focus at the edges, like a half-remembered dream.\n${SAFE} No realistic photo style.`,
  },
  G_glow: {
    label: "G. 플래시 사진 같은 밤빛",
    style: `Style: a dreamlike night image that looks like a grainy flash photograph on old film, but the scene is a soft illustrated world. Deep midnight-blue and teal darkness, the main figure and nearby objects glowing pale cyan-white as if caught in a flashlight, light falling off quickly into darkness. Heavy film grain, soft focus, blooming highlights, slight vignette. Simple dot-eyed character. Quiet, lonely, mysterious rather than scary.\n${SAFE}`,
  },
  H_dreamlight: {
    label: "H. 파란 꿈빛 (무드보드 합침)",
    outfit: "loose pale-blue pajamas, short dark hair",
    style: `Style: a very simple, naive picture-book drawing, like a quiet 1970s children's book. Minimal detail: only the few objects the scene needs, everything else is empty blue space. Thin wobbly ink outlines, flat chalky colored-pencil fill on soft paper with visible grain. The whole picture is in blues — cobalt, powder blue and midnight blue. The main character and the one key object are drawn milky white and glow softly, with a hazy halo of light around them like a lamp in fog. Tiny pale-yellow accents only (stars, a small light). Soft focus, slightly blurred toward the edges. Simple round face with dot eyes. Gentle, lonely and a little uncanny, never scary.\n${SAFE} No realistic photo style, no anime style, no detailed backgrounds.`,
  },
  H2_dreamcolor: {
    label: "H2. 꿈빛 그림책 (장면마다 색)",
    outfit: "loose cream-white pajamas, short dark hair",
    style: (scene) => `Style: a very simple, naive picture-book drawing, like a quiet 1970s children's book. Minimal detail: only the few objects the scene needs, the rest is open, softly tinted space. Thin wobbly ink outlines, flat chalky colored-pencil fill on soft paper with visible grain. Limited palette of two or three related hues plus milky white: ${H2_PALETTE[scene.beat] || H2_PALETTE.rule}. The main character and the one key object glow softly in milky white, with a hazy halo of light like a lamp in fog. Soft focus, slightly blurred toward the edges. Simple round face with dot eyes. Gentle, lonely and a little uncanny, never scary.\n${SAFE} No realistic photo style, no anime style, no detailed backgrounds.`,
  },
  I_flashnight: {
    label: "I. 손전등 비춘 밤 (무드보드 사진 쪽)",
    outfit: "loose pale pajamas, short dark hair",
    style: `Style: a grainy night photograph on old film of a handmade, very simple dream set. Almost everything sinks into deep midnight blue and teal darkness. Only the main character and the one key object are caught in the light and glow pale cyan-white, with bloom and soft halos; light falls off quickly into the dark. Wild grass or soft shapes fade at the edges. Heavy film grain, soft focus, strong vignette. Very few objects. Simple dot-eyed character. Quiet, lonely, mysterious rather than scary.\n${SAFE} No anime style, no detailed backgrounds.`,
  },
  E_crayon: {
    label: "E. 오일파스텔 스토리보드",
    style: `Style: a director's storyboard drawn by an imaginative 11-year-old with oil pastels and crayons on black paper — waxy strokes, smudges, bright colors glowing against the dark, wobbly confident lines, simple dot-eyed figures. Charming and dreamlike, a little spooky.\n${SAFE} No realistic photo style.`,
  },
};

const API = "https://api.openai.com/v1/images";
async function call(endpoint, init) {
  const t0 = Date.now();
  const r = await fetch(`${API}/${endpoint}`, { method: "POST", headers: { Authorization: "Bearer " + process.env.OPENAI_API_KEY, ...(init.headers || {}) }, body: init.body });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${endpoint} ${r.status}: ${j.error?.message || "unknown"}`);
  return { buf: Buffer.from(j.data[0].b64_json, "base64"), usage: j.usage, ms: Date.now() - t0 };
}
const generate = (prompt) => call("generations", { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: MODEL, prompt, size: "1536x1024", quality: "medium", output_format: "jpeg" }) });
const edit = (prompt, ref) => {
  const f = new FormData();
  for (const [k, v] of Object.entries({ model: MODEL, prompt, size: "1536x1024", quality: "medium", output_format: "jpeg" })) f.append(k, v);
  f.append("image[]", new Blob([ref], { type: "image/jpeg" }), "reference.jpg");
  return call("edits", { body: f });
};
const REF = "The attached image is a reference from earlier in the same picture book. Keep the same main character, outfit and the same art style, but draw a completely new scene as described below. Do not copy the reference composition.\n\n";

const story = fs.readFileSync(path.join(here, "runs", "smoke", "results.jsonl"), "utf8").split("\n").filter(Boolean).map(JSON.parse)
  .find((r) => r.pipeline === "single" && r.model === "claude-opus-5-5" && !r.error).output;
const material = FIXTURES.find((f) => f.id === "math-copy").material;
const out = path.join(dir, "styles.jsonl");
const cost = (u) => (u?.output_tokens || 0) * 30e-6 + (u?.input_tokens || 0) * 5e-6;

await Promise.all(Object.entries(STYLES).filter(([k]) => !only || only.split(",").includes(k)).map(async ([key, s]) => {
  const P = (i) => scenePrompt({ scene: story.scenes[i], material, title: story.title, index: i, total: story.scenes.length, style: s.style, outfit: s.outfit });
  const save = (i, r, via) => {
    const file = `${key}-${i + 1}.jpg`;
    fs.writeFileSync(path.join(dir, file), r.buf);
    fs.appendFileSync(out, JSON.stringify({ key, scene: i, file, ms: r.ms, cost: cost(r.usage), via }) + "\n");
    console.log(`✓ ${key} ${i + 1} ${(r.ms / 1000).toFixed(0)}s`);
  };
  let ref;
  try { const r = await generate(P(pick[0])); ref = r.buf; save(pick[0], r, "gen"); } catch (e) { console.log(`✗ ${key} ${pick[0] + 1} ${e.message}`); }
  await Promise.all(pick.slice(1).map(async (i) => {
    try { save(i, ref ? await edit(REF + P(i), ref) : await generate(P(i)), ref ? "ref" : "gen"); }
    catch (e) { console.log(`✗ ${key} ${i + 1} ${e.message}`); }
  }));
}));
fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify({ title: story.title, scenes: pick.map((i) => story.scenes[i]), pick, styles: Object.fromEntries(Object.entries(STYLES).map(([k, v]) => [k, v.label])) }, null, 1));
console.log("done →", dir);
