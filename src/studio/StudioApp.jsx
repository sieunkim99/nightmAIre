// 꿈 제작소 (v2). 기존 파일럿(App.jsx)은 그대로 두고, ?studio 로 들어온다.
import { lazy, Suspense, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useStudio } from "./studioStore.js";
import StudioMap from "./ui/StudioMap.jsx";
import Lobby from "./rooms/Lobby.jsx";
import RoomStub from "./rooms/RoomStub.jsx";
import "./studio.css";

// 3D 코드(three.js)는 3D로 볼 때만 내려받는다
const Studio3D = lazy(() => import("./three/Studio3D.jsx"));
const ROOMS_3D = ["lobby", "vault"];

function webglOk() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
const HAS_WEBGL = webglOk();
// ?noperf : 느린 기기 자동 전환을 끈다 (시연·테스트용)
const PERF_GUARD = !new URLSearchParams(location.search).has("noperf");

const ROOM_VIEWS = {
  lobby: () => <Lobby />,
};

export default function StudioApp() {
  const room = useStudio((s) => s.room);
  const director = useStudio((s) => s.director);
  const reset = useStudio((s) => s.reset);
  const view3d = useStudio((s) => s.view3d);
  const setView3d = useStudio((s) => s.setView3d);
  const [notice, setNotice] = useState("");
  const View = ROOM_VIEWS[room] || (() => <RoomStub id={room} />);
  const show3d = HAS_WEBGL && view3d && ROOMS_3D.includes(room);

  const bar = (
    <header className={"studio-bar" + (show3d ? " over3d" : "")}>
      <span className="studio-brand">꿈 제작소</span>
      {director && <span className="studio-director">{director} 감독</span>}
      {HAS_WEBGL && (
        <button className="studio-reset" onClick={() => setView3d(!view3d)}>
          {view3d ? "2D로 보기" : "3D로 보기"}
        </button>
      )}
      <button className="studio-reset" onClick={() => confirm("처음부터 다시 할까요?") && reset()}>처음부터</button>
      {notice && <span className="studio-notice">{notice}</span>}
    </header>
  );

  if (show3d)
    return (
      <>
        <Suspense fallback={<p className="studio-loading">제작소 불을 켜는 중…</p>}>
          <Studio3D
            onSlow={(fps) => {
              if (!PERF_GUARD) return;
              setView3d(false);
              setNotice(`이 기기에서는 3D가 느려서(${fps}fps) 2D 지도로 바꿨어요`);
            }}
          />
        </Suspense>
        {bar}
      </>
    );

  return (
    <div className="studio">
      {bar}
      {room !== "lobby" && <StudioMap compact />}
      <AnimatePresence mode="wait">
        <motion.main
          key={room}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
        >
          <View />
        </motion.main>
      </AnimatePresence>
    </div>
  );
}
