// 제작소 지도 (2D). 3D 로비 씬은 나중에 three/LobbyScene.jsx로 lazy load 하고, 이 지도는 저사양 폴백으로 남긴다.
import { ROOMS } from "../rooms.js";
import { useStudio } from "../studioStore.js";

export default function StudioMap({ compact = false }) {
  const room = useStudio((s) => s.room);
  const visited = useStudio((s) => s.visited);
  const goTo = useStudio((s) => s.goTo);
  return (
    <nav className={"studio-map" + (compact ? " compact" : "")} aria-label="제작소 지도">
      {ROOMS.map((r) => {
        const here = r.id === room;
        const seen = visited.includes(r.id);
        return (
          <button
            key={r.id}
            className={"map-room" + (here ? " here" : "") + (seen ? " seen" : "")}
            onClick={() => goTo(r.id)}
            aria-current={here ? "page" : undefined}
          >
            <span className="map-no">{r.no}</span>
            <span className="map-name">{r.name}</span>
            {!compact && <span className="map-blurb">{r.blurb}</span>}
          </button>
        );
      })}
    </nav>
  );
}
