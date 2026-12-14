// 기억 보관소: 세 칸 선반(내 이야기 / 주변 사람 이야기 / 미래에 있을 법한 이야기).
// 선반을 누르면 그 앞으로 다가가고, 필름 캔 하나가 빛나며 앞으로 나온다.
import { RoomShell, Prop, ArchDoor, Glow } from "./parts.jsx";
import { ROOM_COLORS as C } from "./scenes.js";

const W = 12, D = 10;
export const SHELVES = [
  { id: "mine", label: "내 이야기", tab: "#f2b880", x: -3.4 },
  { id: "someone", label: "주변 사람 이야기", tab: "#9ec5d8", x: 0 },
  { id: "future", label: "미래에 있을 법한 이야기", tab: "#e3e6ee", x: 3.4 },
];

export const VAULT_VIEWS = {
  entrance: { pos: [0, 1.7, 4.2], look: [0, 1.8, -3] },
  ...Object.fromEntries(SHELVES.map((s) => [s.id, { pos: [s.x * 0.85, 1.75, -0.4], look: [s.x, 1.6, -3.6] }])),
};

export default function VaultScene({ picked, onShelf, onHover, onBack }) {
  return (
    <group>
      <RoomShell wall={C.vault.wall} floor={C.vault.floor} rug="#9c7486" w={W} d={D} h={5} />
      {SHELVES.map((s) => (
        <group key={s.id}>
          <Prop
            src="/studio/props/shelf.png"
            height={3.6}
            position={[s.x, 0, -D / 2 + 0.6]}
            glow={!picked}
            onClick={() => onShelf(s.id)}
            onHover={(on) => onHover(on ? s.label : "")}
          />
          {/* 칸을 구분하는 색 탭 */}
          <mesh position={[s.x, 3.85, -D / 2 + 0.62]}>
            <planeGeometry args={[1.1, 0.32]} />
            <meshBasicMaterial color={s.tab} />
          </mesh>
          {picked === s.id && (
            <group>
              <Glow size={1.8} position={[s.x * 0.85, 1.55, -1.75]} />
              <Prop src="/studio/props/filmcan.png" height={0.75} position={[s.x * 0.85, 1.15, -1.7]} />
            </group>
          )}
        </group>
      ))}
      <Prop src="/studio/props/ladder.png" height={3.8} position={[5.2, 0, -3.4]} rotation={[0, -0.5, 0]} />
      <Prop src="/studio/props/lamp.png" height={0.9} position={[-1.7, 4.0, -D / 2 + 0.05]} sway={false} />
      <Prop src="/studio/props/lamp.png" height={0.9} position={[1.7, 4.0, -D / 2 + 0.05]} sway={false} />
      <ArchDoor
        color={C.lobby.wall}
        position={[-W / 2 + 0.02, 0, -0.6]}
        rotation={[0, Math.PI / 2, 0]}
        w={1.1}
        h={2.2}
        dim
        onClick={onBack}
        onHover={(on) => onHover(on ? "로비로 돌아가기" : "")}
      />
    </group>
  );
}
