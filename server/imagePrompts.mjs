// 장면 그림 프롬프트 — 6장면이 한 권의 그림책처럼 보이도록 화풍·주인공을 고정하고,
// 장면마다 storyPrompts의 scene.image(화면에 보이는 것)와 장소·분위기만 바꾼다.

// H2 (eval/runs/style1 비교 후 채택): 단순한 1970년대 그림책풍 선과 색연필·종이 질감, 주인공과 핵심 물건만 은은하게 빛난다.
// 그림체는 고정하고 색만 이야기 박자(beat)마다 바꿔, 여섯 장면의 흐름이 색으로도 읽히게 한다.
export const BEAT_PALETTE = {
  opening: "dusky lavender and warm lamp-orange, like an ordinary evening at home",
  rule: "teal and pale mint with a little violet, curious and odd",
  wish: "peach, warm gold and soft pink, glowing and appealing",
  cost: "dusty grey-green and faded ochre, the warmth draining out",
  climax: "deep cobalt and indigo with one point of white light",
  wake: "pale dawn pink and soft sky blue, thin morning light",
  // 파이프라인(server/pipeline)의 5장면 박자 — 임시 색. 장면 수·그림 수가 정해지면 다시 고른다.
  familiar: "dusky lavender and warm lamp-orange, like an ordinary evening at home",
  distortion: "muted violet and sea-green with a little sour yellow, slightly off-balance",
  consequence: "dusty grey-green and faded ochre, the warmth draining out",
};

export const STYLE = (scene) => `Style: a very simple, naive picture-book drawing, like a quiet 1970s children's book. Minimal detail: only the few objects the scene needs, the rest is open, softly tinted space. Thin wobbly ink outlines, flat chalky colored-pencil fill on soft paper with visible grain. Limited palette of two or three related hues plus milky white: ${BEAT_PALETTE[scene?.beat] || BEAT_PALETTE.rule}. The main character and the one key object glow softly in milky white, with a hazy halo of light like a lamp in fog. Soft focus, slightly blurred toward the edges. Simple round face with dot eyes. Gentle, lonely and a little uncanny, never scary.
Never: blood, injury, monsters, weapons, horror gore, realistic photo style, anime style, detailed backgrounds, written words, letters, captions, speech bubbles or UI text.`;

const BEAT_MOOD = {
  opening: "An ordinary, real-life moment. Cozy but a little lonely.",
  rule: "The first small impossible thing appears. Curious and odd.",
  wish: "A wish comes true. Warm, glowing, genuinely appealing.",
  cost: "Something is quietly missing. The warmth feels slightly wrong.",
  climax: "The decisive moment. Empty space, held breath, one strong contrast.",
  wake: "Early morning after waking. Pale dawn light, one leftover trace of the dream.",
  familiar: "An ordinary, real-life moment. Cozy but a little lonely.",
  distortion: "Familiar things behave slightly wrong. Quiet and off-balance.",
  consequence: "Something is quietly missing. The warmth feels slightly wrong.",
};

export const DEFAULT_OUTFIT = "loose cream-white pajamas, short dark hair";

export function hero(material, outfit = DEFAULT_OUTFIT) {
  const name = material?.nickname || "the child";
  // material.who: 주인공 묘사 (연구용 생성에서는 이름을 넘기지 않고 나이대만 넘긴다)
  return `Main character: ${name}, ${material?.who || "a Korean 5th-grade child"} in ${outfit}. Keep them recognizable in every picture.`;
}

export function scenePrompt({ scene, material, title, index, total, style = STYLE, outfit }) {
  const people = (material?.people || []).length ? `Other people who may appear: ${material.people.join(", ")} (Korean, everyday clothes).` : "";
  return `Illustration ${index + 1} of ${total} for a short dream story titled "${title}".
${hero(material, outfit)}
${people}
Place: ${scene.place || "a dream space"}.
What we see: ${scene.image || scene.text}
Mood: ${BEAT_MOOD[scene.beat] || ""}
Story for context (do not write any of it in the image): ${scene.text}

${typeof style === "function" ? style(scene) : style}`;
}
