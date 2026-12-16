"use client";

import { useEffect, useRef, useState } from "react";
import { LAYERS } from "@/lib/data";
import { watchActivity, whenQuiet } from "@/lib/idle";

const R = 1;
const H = 1.62;

const wave = (x: number, z: number, s: number) =>
  Math.sin(x * 2.3 + s) * Math.cos(z * 2.9 - s * 1.3) * 0.6 + Math.sin(x * 6.1 - z * 4.7 + s * 2.1) * 0.25 + Math.sin(x * 13.7 + z * 11.3 + s) * 0.1 + Math.sin(x * 29 - z * 23 + s) * 0.05;

/** One broken length of drill core. Neighbouring pieces share the same fracture, so they fit together. */
function piece(THREE: typeof import("three"), low: number, high: number) {
  const NU = 180, NV = 48, NR = 26;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const amp = 0.11;
  const top = (x: number, z: number) => H / 2 + wave(x, z, high) * amp;
  const bot = (x: number, z: number) => -H / 2 + wave(x, z, low) * amp;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const a = (i / NU) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a), v = j / NV;
    const y = bot(x, z) * (1 - v) + top(x, z) * v;
    const edge = Math.min(v, 1 - v) * H;
    const r = R * (1 - 0.02 * Math.exp(-edge / 0.03) * (0.6 + 0.4 * Math.sin(a * 41 + low) * Math.sin(a * 13)) + 0.006 * Math.sin(a * 5 + y * 9) + 0.004 * Math.sin(y * 34));
    pos.push(x * r, y, z * r); uv.push(1 - i / NU, 0.06 + v * 0.62);
  }
  const row = NU + 1;
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const a = j * row + i, b = a + row;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const side = pos.length / 3;
  [top, bot].forEach((f, k) => {
    const base = pos.length / 3;
    for (let j = 0; j <= NR; j++) for (let i = 0; i <= NU; i++) {
      const a = (i / NU) * Math.PI * 2, q = (j / NR) * 0.965, x = Math.cos(a) * q, z = Math.sin(a) * q;
      pos.push(x, f(x / 0.965, z / 0.965), z); uv.push(x * 0.19 + 0.4 + k * 0.2, z * 0.42 + 0.5);
    }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NU; i++) {
      const a = base + j * row + i, b = a + row;
      if (k === 0) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let j = 0; j * row < side; j++) { // close the seam
    const a = j * row, b = a + NU;
    const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z);
    n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l);
  }
  return g;
}

/** Soft dark pool where the core meets the ground. */
function contactShadow(THREE: typeof import("three")) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(128, 128, 30, 128, 128, 126);
  r.addColorStop(0, "rgba(18,20,20,.72)");
  r.addColorStop(0.42, "rgba(18,20,20,.5)");
  r.addColorStop(0.7, "rgba(18,20,20,.14)");
  r.addColorStop(1, "rgba(18,20,20,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export default function RockCore() {
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const sel = useRef(0);
  const redraw = useRef<() => void>(() => {});

  useEffect(() => { sel.current = active; redraw.current(); }, [active]);

  useEffect(() => {
    const el = box.current!;
    let dead = false;
    let cleanup = () => {};
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = async () => {
      await whenQuiet();
      const THREE = await import("three");
      const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");
      if (dead) return;
      let renderer: import("three").WebGLRenderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = true;
      const scene = new THREE.Scene();
      const pm = new THREE.PMREMGenerator(renderer);
      const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = env;
      scene.environmentIntensity = 0.42;
      const cam = new THREE.PerspectiveCamera(26, 1, 1, 60);

      const key = new THREE.DirectionalLight(0xfff1dc, 4.2);
      key.position.set(-5, 6.5, 5);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.0006;
      key.shadow.normalBias = 0.02;
      key.shadow.radius = 5;
      Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4.5, bottom: -4.5, near: 1, far: 20 });
      const rim = new THREE.DirectionalLight(0xbfe0e2, 1.6);
      rim.position.set(6, 2, -4);
      scene.add(key, rim);

      const loader = new THREE.TextureLoader();
      const group = new THREE.Group();
      scene.add(group);
      const seeds = [1.2, 3.4, 5.1, 7.7];
      const texs: import("three").Texture[] = [];
      const parts = await Promise.all(LAYERS.map(async (l, i) => {
        const [map, nor] = await Promise.all([loader.loadAsync(`/img/core-${l.key}.webp`), loader.loadAsync(`/img/core-${l.key}-n.webp`)]);
        map.colorSpace = THREE.SRGBColorSpace;
        for (const t of [map, nor]) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = 8; texs.push(t); }
        const m = new THREE.Mesh(
          piece(THREE, seeds[i + 1], seeds[i]),
          new THREE.MeshStandardMaterial({ map, normalMap: nor, normalScale: new THREE.Vector2(1.1, 1.1), roughness: l.key === "glass" ? 0.62 : 0.92, metalness: 0 }),
        );
        m.castShadow = m.receiveShadow = true;
        group.add(m);
        return m;
      }));
      if (dead) { renderer.dispose(); return; }

      const floor = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.1), new THREE.MeshBasicMaterial({ map: contactShadow(THREE), transparent: true, depthWrite: false, toneMapped: false }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -2.74;
            scene.add(floor);

      await renderer.compileAsync(scene, cam);
      if (dead) { renderer.dispose(); return; }

      const cv = renderer.domElement;
      cv.setAttribute("aria-hidden", "true");
      el.appendChild(cv);

      const size = () => {
        const { width, height } = el.getBoundingClientRect();
        renderer.setSize(width, height, false);
        cam.aspect = width / Math.max(height, 1);
        const t = Math.tan((cam.fov / 2) * (Math.PI / 180));
        const dist = Math.max(3.12 / t, 1.45 / (t * cam.aspect)) + 1;
        cam.position.set(0, dist * 0.2, dist);
        cam.lookAt(0, -0.06, 0);
        cam.updateProjectionMatrix();
        renderer.render(scene, cam);
      };
      const ro = new ResizeObserver(size);
      ro.observe(el);

      let open = calm ? 1 : 0, spin = 0.5, vel = 0, drag = false, px = 0, visible = false;
      const out = [0, 0, 0];
      const place = (dt: number) => {
        const k = calm ? 1 : 1 - Math.exp(-dt * 5);
        open += ((visible || calm ? 1 : 0) - open) * k * 0.5;
        parts.forEach((m, i) => {
          out[i] += ((i === sel.current ? 1 : 0) - out[i]) * k;
          m.position.y = (1 - i) * (H + open * 0.2);
          m.position.z = out[i] * 0.34;
          m.position.x = out[i] * 0.16;
          m.rotation.y = spin + out[i] * 0.55;
          m.rotation.z = out[i] * -0.035;
        });
      };
      redraw.current = () => { if (calm) { place(1); renderer.render(scene, cam); } };

      const down = (e: PointerEvent) => { drag = true; px = e.clientX; cv.setPointerCapture(e.pointerId); };
      const move = (e: PointerEvent) => {
        if (!drag) return;
        vel = (e.clientX - px) * 0.009; px = e.clientX; spin += vel; redraw.current();
      };
      const up = () => { drag = false; };
      cv.addEventListener("pointerdown", down);
      cv.addEventListener("pointermove", move);
      cv.addEventListener("pointerup", up);
      cv.addEventListener("pointercancel", up);

      const activity = watchActivity();
      let raf = 0, last = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        const e = activity.energy(now);
        if (e === 0) return;
        if (!drag) { vel *= Math.exp(-dt * 3); spin += vel + dt * 0.12 * e; }
        place(dt);
        renderer.render(scene, cam);
      };
      const io = new IntersectionObserver(([e]) => {
        cancelAnimationFrame(raf);
        visible = e.intersectionRatio > 0.3;
        if (e.isIntersecting && !calm) { last = performance.now(); raf = requestAnimationFrame(frame); }
      }, { threshold: [0, 0.31] });
      io.observe(el);
      place(1);
      size();
      cv.classList.add("on");

      cleanup = () => {
        cancelAnimationFrame(raf);
        activity.stop(); io.disconnect(); ro.disconnect();
        parts.forEach((m) => { m.geometry.dispose(); (m.material as import("three").Material).dispose(); });
        texs.forEach((t) => t.dispose());
        floor.geometry.dispose(); floor.material.map?.dispose(); floor.material.dispose();
        env.dispose(); pm.dispose(); renderer.dispose(); cv.remove();
      };
      if (dead) cleanup();
    };

    const gate = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      gate.disconnect();
      void start();
    }, { rootMargin: "700px" });
    gate.observe(el);
    return () => { dead = true; gate.disconnect(); cleanup(); };
  }, []);

  return (
    <div className="core">
      <div className="core-view" ref={box} role="img" aria-label="3D drill core of the canyon wall in three pieces: pale pumice on top, dark volcanic glass in the middle and coarse lithic fragments at the base. Drag to turn it." />
      <div className="core-list">
        {LAYERS.map((l, i) => (
          <button key={l.key} type="button" aria-pressed={active === i} onClick={() => setActive(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}>
            <strong>{l.name}</strong>
            <span>{l.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
