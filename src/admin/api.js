// 연구자 대시보드가 쓰는 서버 호출 (/api/admin/*). ADMIN_CODE를 x-admin 헤더로 보낸다.
export const KEY = "nightmaire_admin"; // 코드는 이 탭이 열려 있는 동안만 기억한다 (sessionStorage)

export async function api(path, { method = "GET", body, code } = {}) {
  const res = await fetch("/api/admin" + path, {
    method,
    headers: { "x-admin": code || "", ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json.error || `서버 응답 ${res.status}`), { status: res.status });
  return json;
}

export function exportJson(data) {
  if (!data) return;
  const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), families: data.families }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `nightmaire-study-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}
