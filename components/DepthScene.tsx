"use client";

import { useEffect, useRef } from "react";
import { watchActivity, whenQuiet } from "@/lib/idle";

export type DepthShot = { src: string; alt: string; aspect: number; focus?: [number, number] };

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tA, dA, tB, dB;
uniform float aspA, aspB, asp, uMix, uDolly, uTime;
uniform vec2 uPtr, fA, fB;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }

vec2 cover(vec2 uv, float img, vec2 focus){
  vec2 s = asp > img ? vec2(1., img/asp) : vec2(asp/img, 1.);
  s *= .9;                                   // overscan, so the camera never sees past the photo
  return uv * s + (1. - s) * focus;
}

// March from the nearest plane backwards until the ray meets the rock.
vec4 shot(sampler2D t, sampler2D dm, vec2 uv, float dolly){
  vec2 c = vec2(.5, .55);
  vec2 p = uv; float h = 1., d = 0., ph = 1., pd = 0.;
  for (int i = 0; i < 30; i++) {
    h = 1. - float(i) / 29.;
    p = uv + uPtr * (h - .38) * .075 - (uv - c) * dolly * h;
    d = texture2D(dm, p).r;
    if (d >= h) break;
    ph = h; pd = d;
  }
  float k = clamp((ph - pd) / max((ph - pd) + (d - h), 1e-4), 0., 1.);
  h = mix(ph, h, k);
  p = uv + uPtr * (h - .38) * .075 - (uv - c) * dolly * h;
  float w = texture2D(dm, p).g;
  vec2 q = p * vec2(26., 90.);
  float n = vn(q + vec2(uTime * .9, uTime * 1.3)) + .5 * vn(q * 2.1 - vec2(uTime * 1.2, 0.));
  p += w * (n - .75) * vec2(.0075, .0032);
  vec3 col = texture2D(t, p).rgb;
  col += w * smoothstep(1.05, 1.42, n) * .22 * (col + .12);  // moving glints on the river
  return vec4(col, h);
}

void main(){
  vec4 a = shot(tA, dA, cover(vUv, aspA, fA), uDolly + uMix * .34);
  vec3 col = a.rgb;
  if (uMix > .001) {
    vec4 b = shot(tB, dB, cover(vUv, aspB, fB), uDolly - (1. - uMix) * .16);
    // the nearest rock gives way first, the far light last
    float gate = (1. - a.a) * .62 + vn(vUv * vec2(7., 4.)) * .26 + vn(vUv * 21.) * .12;
    float m = smoothstep(gate - .1, gate + .1, uMix * 1.24 - .12);
    col = mix(a.rgb, b.rgb, m);
  }
  gl_FragColor = vec4(col, 1.);
}`;

/** A canyon photograph rebuilt in 3D from its depth map. Moves with the pointer and walks forward on scroll. */
export default function DepthScene({ shots, index = 0, priority = false }: { shots: DepthShot[]; index?: number; priority?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const go = useRef<((i: number) => void) | null>(null);
  const want = useRef(index);

  useEffect(() => {
    want.current = index;
    go.current?.(index);
  }, [index]);

  useEffect(() => {
    const el = wrap.current!;
    let dead = false;
    let cleanup = () => {};
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = async () => {
      await whenQuiet();
      const THREE = await import("three");
      const { default: gsap } = await import("gsap");
      if (dead) return;
      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
      } catch {
        return; // the still photograph stays in place
      }
      const small = innerWidth < 900;
      renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.4));
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
      const loader = new THREE.ImageBitmapLoader(); // decodes off the main thread
      loader.setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });
      const texture = async (url: string) => {
        const t = new THREE.Texture(await loader.loadAsync(url));
        t.flipY = false;
        t.needsUpdate = true;
        return t;
      };
      const cache = new Map<number, Promise<[import("three").Texture, import("three").Texture]>>();
      const load = (i: number) => {
        if (!cache.has(i)) {
          const s = shots[i].src;
          cache.set(i, Promise.all([texture(`/img/${s}${small ? "-sm" : ""}.webp`), texture(`/img/${s}-d.webp`)]).then(([t, d]) => {
            t.colorSpace = d.colorSpace = THREE.NoColorSpace;
            t.wrapS = t.wrapT = d.wrapS = d.wrapT = THREE.MirroredRepeatWrapping;
            d.generateMipmaps = false;
            d.minFilter = THREE.LinearFilter;
            t.anisotropy = 4;
            renderer.initTexture(t);
            renderer.initTexture(d);
            return [t, d];
          }));
        }
        return cache.get(i)!;
      };

      let shown = want.current;
      const [t0, d0] = await load(shown);
      if (dead) { renderer.dispose(); return; }
      const f = (i: number) => new THREE.Vector2(...(shots[i].focus ?? [0.5, 0.5]));
      const u = {
        tA: { value: t0 }, dA: { value: d0 }, tB: { value: t0 }, dB: { value: d0 },
        aspA: { value: shots[shown].aspect }, aspB: { value: shots[shown].aspect }, asp: { value: 1 },
        fA: { value: f(shown) }, fB: { value: f(shown) },
        uMix: { value: 0 }, uDolly: { value: 0 }, uTime: { value: 0 }, uPtr: { value: new THREE.Vector2() },
      };
      const scene = new THREE.Scene();
      const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const quad = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.ShaderMaterial({ uniforms: u, fragmentShader: FRAG, depthTest: false, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}" }),
      );
      quad.frustumCulled = false;
      scene.add(quad);

      await renderer.compileAsync(scene, cam);
      if (dead) { renderer.dispose(); return; }

      const cv = renderer.domElement;
      cv.setAttribute("aria-hidden", "true");
      el.appendChild(cv);

      const size = () => {
        const { width, height } = el.getBoundingClientRect();
        renderer.setSize(width, height, false);
        u.asp.value = width / Math.max(height, 1);
        renderer.render(scene, cam);
      };
      const ro = new ResizeObserver(size);
      ro.observe(el);

      const ptr = { x: 0, y: 0 };
      const move = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        ptr.x = (e.clientX / innerWidth) * 2 - 1;
        ptr.y = 1 - (e.clientY / innerHeight) * 2;
      };
      addEventListener("pointermove", move, { passive: true });

      const activity = watchActivity();
      let sway = 0;
      let raf = 0;
      let last = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        const e = Math.max(activity.energy(now), u.uMix.value > 0 ? 1 : 0);
        if (e === 0) return; // settled: keep the last frame, spend nothing
        u.uTime.value += dt * e;
        sway += dt * e;
        const r = el.getBoundingClientRect();
        const gone = (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight; // -1 below, 0 centred, 1 above
        const k = 1 - Math.exp(-dt * 4);
        u.uPtr.value.x += (ptr.x * 0.85 + Math.sin(sway * 0.32) * 0.35 - u.uPtr.value.x) * k;
        u.uPtr.value.y += (ptr.y * 0.5 + Math.cos(sway * 0.26) * 0.2 - u.uPtr.value.y) * k;
        u.uDolly.value += (0.1 + gone * 0.3 - u.uDolly.value) * k;
        renderer.render(scene, cam);
      };
      const io = new IntersectionObserver(([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting && !calm) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      });
      io.observe(el);

      let ticket = 0;
      go.current = async (i) => {
        if (i === shown) return;
        const mine = ++ticket;
        const [t, d] = await load(i);
        if (dead || mine !== ticket) return;
        gsap.killTweensOf(u.uMix);
        if (u.uMix.value > 0.5) { u.tA.value = u.tB.value; u.dA.value = u.dB.value; u.aspA.value = u.aspB.value; u.fA.value = u.fB.value; }
        u.uMix.value = 0;
        u.tB.value = t; u.dB.value = d; u.aspB.value = shots[i].aspect; u.fB.value = f(i);
        shown = i;
        const settle = () => {
          u.tA.value = t; u.dA.value = d; u.aspA.value = shots[i].aspect; u.fA.value = f(i); u.uMix.value = 0;
          renderer.render(scene, cam);
        };
        if (calm) settle();
        else gsap.to(u.uMix, { value: 1, duration: 1.5, ease: "power2.inOut", onComplete: settle });
      };
      size();
      cv.classList.add("on");
      go.current(want.current);
      const idle = setTimeout(() => shots.forEach((_, i) => void load(i)), 900);

      cleanup = () => {
        clearTimeout(idle);
        cancelAnimationFrame(raf);
        activity.stop();
        io.disconnect();
        ro.disconnect();
        removeEventListener("pointermove", move);
        go.current = null;
        cache.forEach((p) => p.then((ts) => ts.forEach((t) => t.dispose())));
        quad.geometry.dispose();
        (quad.material as import("three").Material).dispose();
        renderer.dispose();
        cv.remove();
      };
      if (dead) cleanup();
    };

    const gate = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      gate.disconnect();
      void start();
    }, { rootMargin: "500px" });
    gate.observe(el);

    return () => { dead = true; gate.disconnect(); cleanup(); };
  }, [shots]);

  const s = shots[index];
  return (
    <div className="depth" ref={wrap}>
      <img
        src={`/img/${s.src}.webp`} srcSet={`/img/${s.src}-sm.webp 820w, /img/${s.src}.webp 1600w`} sizes="(max-width: 899px) 100vw, 60vw"
        alt={s.alt} width={1600} height={Math.round(1600 / s.aspect)}
        style={{ objectPosition: `${(s.focus?.[0] ?? 0.5) * 100}% ${(1 - (s.focus?.[1] ?? 0.5)) * 100}%` }}
        fetchPriority={priority ? "high" : "auto"} loading={priority ? "eager" : "lazy"} decoding="async"
      />
    </div>
  );
}
