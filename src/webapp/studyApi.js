// 참여자 개인 링크(/?c=코드)로 들어온 사람의 기록을 서버와 주고받는다.
// 코드는 이 기기에 기억해 두고, 주소창에서는 지운다 (화면 캡처·공유로 새지 않게).
const KEY = "nightmaire_participant";

export function takeCode() {
  const url = new URL(location.href);
  const fromUrl = url.searchParams.get("c");
  if (fromUrl) {
    try {
      localStorage.setItem(KEY, fromUrl.trim().toLowerCase());
    } catch {
      /* 저장 불가 환경 */
    }
    url.searchParams.delete("c");
    history.replaceState(null, "", url.pathname + (url.search || "") + url.hash);
    return fromUrl.trim().toLowerCase();
  }
  try {
    return localStorage.getItem(KEY) || "";
  } catch {
    return "";
  }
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
