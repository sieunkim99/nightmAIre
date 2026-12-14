// 종이 질감 텍스처와 빛무리 텍스처. 이미지 파일 없이 캔버스로 만들고 색별로 한 번만 만든다.
import * as THREE from "three";

const cache = new Map();

export function paperTexture(color, repeat = 2) {
  const key = color + "|" + repeat;
  if (cache.has(key)) return cache.get(key);
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  g.fillStyle = color;
  g.fillRect(0, 0, size, size);
  // 색연필 결: 짧은 사선 획
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size, y = Math.random() * size, l = 4 + Math.random() * 10;
    g.strokeStyle = Math.random() < 0.5 ? "rgba(255,255,255,0.10)" : "rgba(40,30,60,0.07)";
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * 0.6); g.stroke();
  }
  // 종이 알갱이
  const img = g.getImageData(0, 0, size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 18;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, t);
  return t;
}

let glow;
export function glowTexture() {
  if (glow) return glow;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,250,235,0.95)");
  r.addColorStop(0.35, "rgba(255,246,225,0.45)");
  r.addColorStop(1, "rgba(255,246,225,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  glow = new THREE.CanvasTexture(c);
  glow.colorSpace = THREE.SRGBColorSpace;
  return glow;
}
