// 종이 인형극 3D의 공통 부품: 방 껍데기, 종이 소품, 아치 문, 빛무리, 카메라 이동.
import { useMemo, useRef, useState } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { paperTexture, glowTexture } from "./paper.js";

const pointer = (on) => { document.body.style.cursor = on ? "pointer" : ""; };

// 바닥 + 뒤·양옆 벽. 앞은 열려 있다 (인형의 집 단면).
export function RoomShell({ wall, floor, trim = "#f4ede3", rug, w = 12, d = 10, h = 5 }) {
  const wt = useMemo(() => paperTexture(wall, 3), [wall]);
  const ft = useMemo(() => paperTexture(floor, 4), [floor]);
  const ct = useMemo(() => paperTexture(trim, 3), [trim]);
  return (
    <group>
      {/* 천장과 걸레받이: 방이 상자처럼 닫혀 보이게 */}
      <mesh rotation-x={Math.PI / 2} position={[0, h, 0]}>
        <planeGeometry args={[w, d]} />
        <meshBasicMaterial map={ct} color="#e8e0ea" />
      </mesh>
      {[[0, 0.18, -d / 2 + 0.01, 0, w], [-w / 2 + 0.01, 0.18, 0, Math.PI / 2, d], [w / 2 - 0.01, 0.18, 0, -Math.PI / 2, d]].map(([x, y, z, ry, len], i) => (
        <mesh key={i} position={[x, y, z]} rotation-y={ry}>
          <planeGeometry args={[len, 0.36]} />
          <meshLambertMaterial color={trim} />
        </mesh>
      ))}
      {rug && (
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0.2]}>
          <circleGeometry args={[2.6, 48]} />
          <meshLambertMaterial map={paperTexture(rug, 2)} />
        </mesh>
      )}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <planeGeometry args={[w, d]} />
        <meshLambertMaterial map={ft} />
      </mesh>
      <mesh position={[0, h / 2, -d / 2]}>
        <planeGeometry args={[w, h]} />
        <meshLambertMaterial map={wt} />
      </mesh>
      <mesh position={[-w / 2, h / 2, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[d, h]} />
        <meshLambertMaterial map={wt} />
      </mesh>
      <mesh position={[w / 2, h / 2, 0]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[d, h]} />
        <meshLambertMaterial map={wt} />
      </mesh>
    </group>
  );
}

// 은은하게 숨 쉬는 빛무리 (지금 눌러야 할 것 하나에만)
export function Glow({ size = 2, position = [0, 0, 0], strength = 1 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const s = size * (1 + Math.sin(clock.elapsedTime * 1.6) * 0.06);
    ref.current.scale.set(s, s, 1);
    ref.current.material.opacity = 0.75 * strength + Math.sin(clock.elapsedTime * 1.6) * 0.1;
  });
  return (
    <sprite ref={ref} position={position} renderOrder={-1}>
      <spriteMaterial map={glowTexture()} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
}

// 투명 PNG 종이 소품. 바닥에 세워 두고, 뒤에 살짝 비친 그림자 한 장을 둔다.
export function Prop({ src, height = 2, position = [0, 0, 0], rotation = [0, 0, 0], onClick, onHover, glow = false, sway = true }) {
  const tex = useLoader(THREE.TextureLoader, src);
  tex.colorSpace = THREE.SRGBColorSpace;
  const aspect = tex.image ? tex.image.width / tex.image.height : 1;
  const w = height * aspect;
  const ref = useRef();
  const seed = useMemo(() => Math.random() * 10, []);
  const [hover, setHover] = useState(false);
  useFrame(({ clock }) => {
    if (!ref.current || !sway) return;
    ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.7 + seed) * 0.012;
    const lift = hover && onClick ? 0.06 : 0;
    ref.current.position.y += (height / 2 + lift - ref.current.position.y) * 0.15;
  });
  const handlers = onClick
    ? {
        onClick: (e) => { e.stopPropagation(); onClick(); },
        onPointerOver: (e) => { e.stopPropagation(); setHover(true); pointer(true); onHover?.(true); },
        onPointerOut: () => { setHover(false); pointer(false); onHover?.(false); },
      }
    : {};
  return (
    <group position={position} rotation={rotation}>
      {glow && <Glow size={Math.max(w, height) * 1.5} position={[0, height / 2, -0.05]} />}
      <mesh position={[0.06, height / 2 - 0.02, -0.04]}>
        <planeGeometry args={[w, height]} />
        <meshBasicMaterial map={tex} color="#000" transparent opacity={0.18} alphaTest={0.4} depthWrite={false} />
      </mesh>
      <mesh ref={ref} position={[0, height / 2, 0]} {...handlers}>
        <planeGeometry args={[w, height]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.4} toneMapped={false} />
      </mesh>
    </group>
  );
}

function archShape(w, h) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(-w / 2, h - w / 2);
  s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true);
  s.lineTo(w / 2, 0);
  s.lineTo(-w / 2, 0);
  return s;
}

// 방으로 들어가는 종이 아치 문
export function ArchDoor({ color, position, rotation = [0, 0, 0], w = 1.3, h = 2.4, glow, onClick, onHover, dim }) {
  const frame = useMemo(() => new THREE.ShapeGeometry(archShape(w + 0.24, h + 0.12), 24), [w, h]);
  const door = useMemo(() => new THREE.ShapeGeometry(archShape(w, h), 24), [w, h]);
  const tex = useMemo(() => paperTexture(color, 1), [color]);
  const ref = useRef();
  const [hover, setHover] = useState(false);
  useFrame(() => {
    if (!ref.current) return;
    const t = hover ? 0.12 : 0;
    ref.current.position.z += (t - ref.current.position.z) * 0.2;
  });
  return (
    <group position={position} rotation={rotation}>
      {glow && <Glow size={3.6} position={[0, h / 2, -0.1]} />}
      <mesh geometry={frame} position={[0, 0, -0.01]}>
        <meshLambertMaterial color="#f3ece4" />
      </mesh>
      <mesh
        ref={ref}
        geometry={door}
        onClick={(e) => { e.stopPropagation(); onClick?.(); }}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); pointer(true); onHover?.(true); }}
        onPointerOut={() => { setHover(false); pointer(false); onHover?.(false); }}
      >
        <meshLambertMaterial map={tex} color={dim ? "#b9b3c2" : "#ffffff"} />
      </mesh>
      {/* 손잡이 */}
      <mesh position={[w * 0.32, h * 0.42, 0.03]}>
        <circleGeometry args={[0.06, 16]} />
        <meshBasicMaterial color="#5a4a3a" />
      </mesh>
    </group>
  );
}

// 1인칭 시점 이동: 정해진 시점(view)으로 카메라를 부드럽게 옮긴다.
export function CameraRig({ view }) {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(...view.look));
  const target = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ pointer: p }) => {
    // 마우스를 따라 고개를 아주 조금 돌린다 (1인칭 느낌)
    target.set(view.pos[0] + p.x * 0.25, view.pos[1] + p.y * 0.12, view.pos[2]);
    camera.position.lerp(target, 0.06);
    lookTarget.set(...view.look);
    look.current.lerp(lookTarget, 0.06);
    camera.lookAt(look.current);
  });
  return null;
}

// 프레임 속도를 재서 너무 느리면 알린다 (2D로 넘기는 판단용).
// 그림을 불러오는 처음 2초는 원래 끊기므로 빼고, 그 뒤 3초를 잰다.
export function PerfProbe({ onSlow }) {
  const s = useRef({ warm: 0, t: 0, n: 0, done: false });
  useFrame((_, dt) => {
    const st = s.current;
    if (st.done || document.hidden) return;
    if (st.warm < 2) { st.warm += dt; return; }
    st.t += dt; st.n += 1;
    if (st.t > 3) {
      st.done = true;
      const fps = st.n / st.t;
      if (fps < 22) onSlow?.(Math.round(fps));
    }
  });
  return null;
}
