// 참여자 개인 링크(/?c=코드)로 들어온 사람의 기록을 서버와 주고받는다.
// 코드는 주소에 그대로 둔다: 즐겨찾기나 홈 화면에 추가해도 그 사람의 링크가 저장되고,
// 한 기기를 가족이 같이 써도 각자 자기 링크(즐겨찾기)로 들어오면 자기 화면이 열린다.
// 주소에 코드가 없이 열렸을 때만 이 기기에 기억해 둔 마지막 코드를 쓰고, 그 코드를 주소에 다시 적어 둔다.
const KEY = "nightmaire_participant";

export function takeCode() {
  const url = new URL(location.href);
  const fromUrl = (url.searchParams.get("c") || "").trim().toLowerCase();
  if (fromUrl) {
    try {
      localStorage.setItem(KEY, fromUrl);
    } catch {
      /* 저장 불가 환경 */
    }
    return fromUrl;
  }
  let saved = "";
  try {
    saved = localStorage.getItem(KEY) || "";
  } catch {
    /* */
  }
  if (saved) {
    url.searchParams.set("c", saved);
    history.replaceState(null, "", url.pathname + url.search + url.hash);
  }
  return saved;
}

export function forgetCode() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* */
  }
}

// → { role, name, age, band, state, family } | null(모르는 링크). 네트워크 오류는 throw.
export async function fetchMe(code) {
  const res = await fetch("/api/study/me", { headers: { "x-participant": code } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`서버 응답 ${res.status}`);
  return res.json();
}

// 저장은 잠깐 모아서 보낸다 (연속 변경을 한 번에). 실패하면 다음 변경 때 다시 보낸다.
let timer = null;
let pending = null;
export function saveSoon(code, state, onStatus) {
  pending = state;
  clearTimeout(timer);
  onStatus?.("saving");
  timer = setTimeout(async () => {
    const body = JSON.stringify({ state: pending });
    try {
      const res = await fetch("/api/study/me/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-participant": code },
        body,
        keepalive: body.length < 60000,
      });
      onStatus?.(res.ok ? "saved" : "error");
    } catch {
      onStatus?.("error");
    }
  }, 600);
}

// 도착하지 못한 꿈을 다시 보낸다 → 새 기록(fetchMe와 같은 모양)
export async function retryDream(code, id) {
  const res = await fetch(`/api/study/me/dreams/${encodeURIComponent(id)}/retry`, { method: "POST", headers: { "x-participant": code } });
  if (!res.ok) throw new Error(`서버 응답 ${res.status}`);
  return res.json();
}

export async function selectFuture(code,id,selection){
  const res=await fetch("/api/study/me/dreams/"+encodeURIComponent(id)+"/select",{method:"POST",headers:{"Content-Type":"application/json","x-participant":code},body:JSON.stringify(selection)});
  if(!res.ok)throw new Error("선택을 저장하지 못했어요 ("+res.status+")");
  return res.json();
}

// AI 화면 사진을 서버에 올리고, 서버가 읽어 준 내용을 받는다 → { key, reading: { ok, asked, answered, topic, pii } }
// image는 줄인 JPEG의 data URL. 실패하면 throw (앱은 사진만 붙인 것으로 치고 질문을 이어 간다).
export async function readPhoto(code, image) {
  const res = await fetch("/api/study/me/photo", { method: "POST", headers: { "Content-Type": "application/json", "x-participant": code }, body: JSON.stringify({ image }) });
  if (!res.ok) throw new Error(`서버 응답 ${res.status}`);
  return res.json();
}
