// 웹앱 상태 (이 기기의 localStorage). 부모와 아이는 각자 기기에서 따로 쓴다.
// 사진은 저장하지 않고 "첨부했음"만 남긴다 (IRB·저장 조항 확정 전).
import demoDreams from "./demoDreams.json";

const KEY = "nightmaire_webapp_v1";
export const DAYS = 7;

export function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}
export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* 저장 불가 환경 무시 */
  }
}
export function clear() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* */
  }
}

// 데모: 실제 생성 대신 저장된 악몽을 역할별로 돌아가며 배달한다
export function demoDreamFor(role, n) {
  const pool = demoDreams.filter((d) => (role === "parent" ? d.role === "parent" : d.role !== "parent"));
  return pool[n % pool.length];
}

export const SPINES = ["#7d6bb8", "#c9785a", "#5f8f7a", "#c9a24a", "#6b84b8", "#b86b8c", "#8c7a5f"];
