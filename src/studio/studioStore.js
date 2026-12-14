// 꿈 제작소 진행 상태. 새로고침해도 이어서 할 수 있게 localStorage에 둔다 (기기 단위).
// material은 기존 필드를 그대로 두고 v2 필드를 더하는 방식 (설계안 6장).
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const emptyMaterial = () => ({
  // 기존 (서버 이야기 엔진과 eval fixture가 읽는 필드)
  nickname: "", service: "", situation: "", want: "", chat: [], applied: "",
  frequency: "", people: [], objects: [], feeling: "",
  // v2 추가
  source: null, // "mine" | "someone" | "future"
  before: "", after: "",
  details: [], // { text, cut, flaggedAsWorry }
  feelingIntensity: null,
  liked: "", worry: undefined, // null = "없었어요"
  wheel: { seed: "", branches: [], pickedId: null },
  bedside: [], bedsideImagined: "", pillowNote: "",
  classFragment: null,
});

const safeStorage = createJSONStorage(() => {
  try {
    localStorage.setItem("__t", "1");
    localStorage.removeItem("__t");
    return localStorage;
  } catch {
    const m = new Map();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  }
});

export const useStudio = create(
  persist(
    (set) => ({
      room: "lobby",
      visited: ["lobby"],
      director: "",
      material: emptyMaterial(),
      dials: { spooky: "spooky" },
      dream: null,
      afterDream: null,
      view3d: true, // 종이 인형극 3D로 볼지 (느린 기기·선택 시 2D 지도)

      setView3d: (view3d) => set({ view3d }),
      goTo: (room) => set((s) => ({ room, visited: s.visited.includes(room) ? s.visited : [...s.visited, room] })),
      setDirector: (director) => set((s) => ({ director, material: { ...s.material, nickname: director } })),
      patch: (fields) => set((s) => ({ material: { ...s.material, ...fields } })),
      setDials: (fields) => set((s) => ({ dials: { ...s.dials, ...fields } })),
      setDream: (dream) => set({ dream }),
      setAfterDream: (afterDream) => set({ afterDream }),
      reset: () => set({ room: "lobby", visited: ["lobby"], director: "", material: emptyMaterial(), dials: { spooky: "spooky" }, dream: null, afterDream: null }),
    }),
    { name: "nightmaire_studio_v1", storage: safeStorage, version: 1 },
  ),
);
