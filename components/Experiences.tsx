"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { EXPERIENCES } from "@/lib/data";
import { carve } from "@/lib/carve";

export default function Experiences() {
  const [i, setI] = useState(0);
  const pics = useRef<(HTMLImageElement | null)[]>([]);
  const top = useRef(1);
  const now = useRef(0);
  const x = EXPERIENCES[i];

  const pick = (n: number) => {
    if (n === now.current) return;
    now.current = n;
    setI(n);
    const im = pics.current[n]!;
    im.style.zIndex = String(++top.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // the new photo is uncovered by an eroding edge that travels across the frame
    const s = { p: 0 };
    gsap.killTweensOf(im);
    gsap.fromTo(im, { scale: 1.09 }, { scale: 1, duration: 1.1, ease: "power3.out" });
    gsap.to(s, {
      p: 1, duration: 0.95, ease: "power3.inOut",
      onUpdate: () => { im.style.clipPath = s.p === 1 ? "none" : carve("left", 24, 1 + s.p * 5, 102 - s.p * 128); },
    });
  };

  return (
    <div className="exp">
      <div className="exp-left">
        <h2 id="exp-h" className="slot-type"><span>Find your kind</span><span>of adventure</span></h2>
        <ul className="exp-list">
          {EXPERIENCES.map((e, n) => (
            <li key={e.name}>
              <button type="button" aria-pressed={n === i} onClick={() => pick(n)} onPointerEnter={(ev) => ev.pointerType === "mouse" && pick(n)}>
                <span>{e.name}</span>
                <span className="price">IDR {e.price}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="exp-right">
        <div className="exp-pic cv-left cvm-bottom" data-carve="left" data-carve-m="bottom">
          {EXPERIENCES.map((e, n) => (
            <img key={e.img} ref={(el) => { pics.current[n] = el; }} src={`/img/${e.img}.webp`} alt={n === i ? e.alt : ""} width={870} height={603} loading="lazy" decoding="async" style={{ zIndex: n === 0 ? 1 : 0 }} />
          ))}
        </div>
        <div className="exp-info" aria-live="polite">
          <div>
            <h3>{x.name}</h3>
            <p>{x.text}</p>
          </div>
          <div className="exp-buy">
            <p><b>IDR {x.price}</b><span>{x.unit}. {x.min}</span></p>
            <a className="btn" href="#book" data-pick={x.name}>Book this</a>
          </div>
        </div>
      </div>
    </div>
  );
}
