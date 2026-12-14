// 꿈 제작소 3D 프로토타입용 종이 소품: 배경이 투명한 PNG를 그려 public/studio/props/에 둔다.
//   node eval/props.mjs [이름,이름]   (생략하면 전부)
// 화풍은 장면 그림(H2)과 같은 손맛: 색연필·종이 질감, 단순하고 살짝 삐뚤한 선.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "..", "public", "studio", "props");
fs.mkdirSync(out, { recursive: true });
const MODEL = process.env.NIGHTMAIRE_IMAGE_MODEL || "gpt-image-2.6-flare";

const LOOK = `A single flat paper cut-out prop for a children's paper theater, seen straight from the front, centered, filling most of the frame, nothing else in the picture, isolated on a fully transparent background. Drawn like a quiet 1970s picture book: thin wobbly ink outline, flat chalky colored-pencil fill with visible paper grain, a thin white paper border around the cut-out edge. Simple shapes, few details, soft muted colors. No shadow on the ground, no background, no text, letters or numbers.`;

const PROPS = {
  chair: "A folding director's chair with dusky lavender canvas seat and back, light wooden frame.",
  projector: "An old small film projector on a short stand, two round reels on top, warm cream and brass colors.",
  mapboard: "A standing easel holding a big board with a simple drawn map: eight small rounded rooms around a central circle, each room a different soft color, no labels.",
  shelf: "A tall wooden archive shelf, four shelves, filled with rows of round flat film canisters lying on their sides in muted silver, plum and amber.",
  filmcan: "One round flat film canister, closed, muted silver tin with a small blank cream label tab on the side.",
  ladder: "A tall wooden rolling library ladder, leaning, light honey wood.",
  lamp: "A small wall lamp with a round milky glass shade, brass bracket.",
};

const want = (process.argv[2] || Object.keys(PROPS).join(",")).split(",");
await Promise.all(want.map(async (name) => {
  const t0 = Date.now();
  const r = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: { Authorization: "Bearer " + process.env.OPENAI_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, prompt: `${PROPS[name]}\n\n${LOOK}`, size: "1024x1024", quality: "medium", background: "transparent", output_format: "png" }),
  });
  const j = await r.json();
  if (!r.ok) return console.log("✗", name, j.error?.message);
  const file = path.join(out, name + ".png");
  fs.writeFileSync(file, Buffer.from(j.data[0].b64_json, "base64"));
  try { execFileSync("sips", ["-Z", "640", file], { stdio: "ignore" }); } catch {}
  console.log(`✓ ${name} ${((Date.now() - t0) / 1000).toFixed(0)}s ${(fs.statSync(file).size / 1024) | 0}KB`);
}));
