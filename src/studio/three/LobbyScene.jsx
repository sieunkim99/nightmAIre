// 로비: 방 지도판, 시연 영사기, 감독 의자. 벽을 따라 일곱 방의 문이 플로우 순서대로 있다.
// 다음에 갈 방의 문 하나만 빛난다.
import { RoomShell, Prop, ArchDoor } from "./parts.jsx";
import { ROOM_COLORS as C } from "./scenes.js";
import { ROOMS } from "../rooms.js";

const W = 14, D = 10;
// 왼쪽 벽 2개 → 뒷벽 3개 → 오른쪽 벽 2개 (시계 방향으로 플로우가 이어진다)
const DOORS = [
  { id: "vault", position: [-W / 2 + 0.02, 0, -2.9], rotation: [0, Math.PI / 2, 0] },
  { id: "field", position: [-W / 2 + 0.02, 0, -0.2], rotation: [0, Math.PI / 2, 0] },
  { id: "interview", position: [-3.6, 0, -D / 2 + 0.02] },
  { id: "multiverse", position: [0, 0, -D / 2 + 0.02] },
  { id: "bedroom", position: [3.6, 0, -D / 2 + 0.02] },
  { id: "screening", position: [W / 2 - 0.02, 0, -2.9], rotation: [0, -Math.PI / 2, 0] },
  { id: "edit", position: [W / 2 - 0.02, 0, -0.2], rotation: [0, -Math.PI / 2, 0] },
];

export const LOBBY_VIEWS = {
  entrance: { pos: [0, 1.65, 4.4], look: [0, 1.5, -3] },
  map: { pos: [-2.2, 1.8, 1.6], look: [-2.6, 1.6, -1.6] },
};
export const doorView = (id) => {
  const d = DOORS.find((x) => x.id === id);
  const [x, , z] = d.position;
  const ry = d.rotation?.[1] || 0;
  // 문 앞 2.4m에서 문을 바라본다
  return { pos: [x + Math.sin(ry) * 2.4, 1.7, z + Math.cos(ry) * 2.4], look: [x, 1.4, z] };
};

export default function LobbyScene({ next, onDoor, onHover, onMap }) {
  const name = (id) => ROOMS.find((r) => r.id === id)?.name;
  return (
    <group>
      <RoomShell wall={C.lobby.wall} floor={C.lobby.floor} rug="#e9c9a8" w={W} d={D} h={5} />
      {DOORS.map((d) => (
        <ArchDoor
          key={d.id}
          color={C[d.id].door}
          position={d.position}
          rotation={d.rotation}
          glow={d.id === next}
          dim={d.id !== next}
          onClick={() => onDoor(d.id)}
          onHover={(on) => onHover(on ? `${name(d.id)} 문` : "")}
        />
      ))}
      <Prop src="/studio/props/mapboard.png" height={2.3} position={[-2.6, 0, -1.6]} rotation={[0, 0.25, 0]} onClick={onMap} onHover={(on) => onHover(on ? "제작소 지도" : "")} />
      <Prop src="/studio/props/projector.png" height={1.5} position={[2.9, 0, -1.2]} rotation={[0, -0.35, 0]} />
      <Prop src="/studio/props/chair.png" height={1.5} position={[1.1, 0, 1.4]} rotation={[0, -0.2, 0]} />
      <Prop src="/studio/props/lamp.png" height={0.9} position={[-1.8, 3.1, -D / 2 + 0.05]} sway={false} />
      <Prop src="/studio/props/lamp.png" height={0.9} position={[1.8, 3.1, -D / 2 + 0.05]} sway={false} />
      {/* 영사기 빛: 영사기에서 오른쪽 벽으로 번지는 빛 기둥과 벽에 닿은 화면 */}
      <mesh position={[W / 2 - 0.03, 3.4, -1.55]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[1.8, 1.15]} />
        <meshBasicMaterial color="#fff3dc" transparent opacity={0.7} />
      </mesh>
    </group>
  );
}
