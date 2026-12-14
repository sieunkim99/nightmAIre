// 종이 인형극 3D (A안) 프로토타입: 로비 + 기억 보관소.
// 3D 공간은 이동과 고르기만 맡고, 실제 입력은 화면 위에 뜨는 종이 패널에서 받는다.
import { Suspense, useEffect, useState } from "react";

// 소품 그림이 다 올라오면 알려 준다 (그 전까지는 "불 켜는 중" 화면)
function Ready({ onReady }) {
  useEffect(() => { onReady(true); return () => onReady(false); }, [onReady]);
  return null;
}
import { Canvas } from "@react-three/fiber";
import { useStudio } from "../studioStore.js";
import { ROOMS } from "../rooms.js";
import { CameraRig, PerfProbe } from "./parts.jsx";
import LobbyScene, { LOBBY_VIEWS, doorView } from "./LobbyScene.jsx";
import VaultScene, { VAULT_VIEWS, SHELVES } from "./VaultScene.jsx";
import { ROOM_COLORS } from "./scenes.js";
import "./studio3d.css";

const SERVICES = ["ChatGPT", "제타", "Gemini", "검색 AI", "숙제 도우미 앱", "기타"];
const PROMPTS = {
  mine: { q: "내가 AI를 썼던 일 중에 하나를 골라요.", ph: "예: 수학 숙제가 너무 많아서 답을 물어봤을 때" },
  someone: { q: "가족이나 친구가 AI를 쓰는 걸 본 일을 골라요.", ph: "예: 형이 AI한테 그림 평가를 받는 걸 봤을 때" },
  future: { q: "아직 없지만 곧 있을 법한 일을 상상해요.", ph: "예: AI가 내 일기를 대신 써 주는 날" },
};

export default function Studio3D({ onSlow }) {
  const room = useStudio((s) => s.room);
  const director = useStudio((s) => s.director);
  const material = useStudio((s) => s.material);
  const setDirector = useStudio((s) => s.setDirector);
  const patch = useStudio((s) => s.patch);
  const goTo = useStudio((s) => s.goTo);

  const [view, setView] = useState(room === "vault" ? VAULT_VIEWS.entrance : LOBBY_VIEWS.entrance);
  const [hover, setHover] = useState("");
  const [toast, setToast] = useState("");
  const [fade, setFade] = useState(false);
  const [intro, setIntro] = useState(!director);
  const [picked, setPicked] = useState(null);
  const [ready, setReady] = useState(false);
  const [service, setService] = useState(material.service || "");
  const [situation, setSituation] = useState(material.situation || "");

  useEffect(() => {
    setView(room === "vault" ? VAULT_VIEWS.entrance : LOBBY_VIEWS.entrance);
    setPicked(null);
    setHover("");
  }, [room]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  // 방 이동: 문 앞으로 다가간 뒤 화면이 어두워지고 다음 방에서 밝아진다
  const enter = (id, fromView) => {
    if (fromView) setView(fromView);
    setTimeout(() => setFade(true), fromView ? 650 : 0);
    setTimeout(() => { goTo(id); }, fromView ? 1150 : 500);
    setTimeout(() => setFade(false), fromView ? 1350 : 700);
  };

  const onDoor = (id) => {
    if (id === "vault") return enter("vault", doorView("vault"));
    setView(doorView(id));
    setToast(`${ROOMS.find((r) => r.id === id).name}은 아직 짓는 중이에요`);
    setTimeout(() => setView(LOBBY_VIEWS.entrance), 1400);
  };

  const onShelf = (id) => {
    setPicked(id);
    setView(VAULT_VIEWS[id]);
  };

  const keep = () => {
    patch({ source: picked, service, situation: situation.trim() });
    enter("field");
  };

  const ui = ROOM_COLORS[room]?.ui || ROOM_COLORS.lobby.ui;
  const isScene = room === "lobby" || room === "vault";
  const shelf = SHELVES.find((s) => s.id === picked);

  return (
    <div className="s3d" style={{ "--room-ui": ui }}>
      {isScene && (
        <Canvas flat dpr={[1, 1.5]} camera={{ fov: 66, position: [0, 1.7, 9], near: 0.1, far: 60 }} gl={{ antialias: true, powerPreference: "low-power", preserveDrawingBuffer: import.meta.env.DEV }}>
          <color attach="background" args={[ui]} />
          <hemisphereLight args={["#fffaf2", "#b9a9c9", 1.6]} />
          <directionalLight position={[3, 6, 5]} intensity={0.9} />
          <Suspense fallback={null}>
            {room === "lobby" && (
              <LobbyScene
                next="vault"
                onDoor={onDoor}
                onHover={setHover}
                onMap={() => setView(view === LOBBY_VIEWS.map ? LOBBY_VIEWS.entrance : LOBBY_VIEWS.map)}
              />
            )}
            {room === "vault" && (
              <VaultScene picked={picked} onShelf={onShelf} onHover={setHover} onBack={() => enter("lobby", null)} />
            )}
            <Ready onReady={setReady} />
          </Suspense>
          <CameraRig view={view} />
          <PerfProbe onSlow={onSlow} />
        </Canvas>
      )}

      {/* 지금 무엇을 하면 되는지 한 줄 */}
      {isScene && !intro && !picked && (
        <p className="s3d-hint">
          {room === "lobby" ? "빛나는 문이 다음 방이에요. 지도판을 누르면 가까이 볼 수 있어요." : "찍고 싶은 기억이 있는 칸을 골라 봐요."}
        </p>
      )}
      {hover && <p className="s3d-hover">{hover}</p>}
      {toast && <p className="s3d-toast">{toast}</p>}

      {room === "lobby" && intro && (
        <section className="s3d-panel s3d-intro">
          <p className="s3d-kicker">꿈 제작소 · 악몽 부서</p>
          <h1>오늘부터 감독님이에요</h1>
          <p>여기서 찍는 악몽은 진짜 일어날 일이 아니라 미리 찍어 보는 거예요. 말이 안 되면 감독님이 퇴짜 놓으셔도 돼요.</p>
          <label htmlFor="s3d-name">감독 이름</label>
          <input id="s3d-name" value={director} onChange={(e) => setDirector(e.target.value)} placeholder="예: 지우" maxLength={12} />
          <button className="s3d-go" disabled={!director.trim()} onClick={() => setIntro(false)}>
            제작소 둘러보기
          </button>
        </section>
      )}

      {room === "vault" && shelf && (
        <section className="s3d-panel s3d-side">
          <p className="s3d-kicker" style={{ "--tab": shelf.tab }}>{shelf.label}</p>
          <h2>{PROMPTS[picked].q}</h2>
          <p className="s3d-label">어떤 AI였어요?</p>
          <div className="s3d-chips">
            {SERVICES.map((s) => (
              <button key={s} className={"s3d-chip" + (service === s ? " on" : "")} onClick={() => setService(s)}>
                {s}
              </button>
            ))}
          </div>
          <label className="s3d-label" htmlFor="s3d-sit">어떤 일이었는지 한 줄로</label>
          <textarea id="s3d-sit" value={situation} onChange={(e) => setSituation(e.target.value)} placeholder={PROMPTS[picked].ph} rows={3} />
          <div className="s3d-row">
            <button className="s3d-ghost" onClick={() => { setPicked(null); setView(VAULT_VIEWS.entrance); }}>
              다른 칸 고르기
            </button>
            <button className="s3d-go" disabled={!service || !situation.trim()} onClick={keep}>
              이 기억으로 찍기
            </button>
          </div>
        </section>
      )}

      {isScene && !ready && <p className="s3d-loading">제작소 불을 켜는 중…</p>}
      <div className={"s3d-fade" + (fade ? " on" : "")} />
    </div>
  );
}
