"use client";

import { useRef, useState } from "react";
import DepthScene, { type DepthShot } from "./DepthScene";
import { CANYONS, RATING_LABELS } from "@/lib/data";

const SHOTS: DepthShot[] = [
  { src: "s-one", aspect: 1600 / 1067, alt: CANYONS[0].alt, focus: [0.55, 0.5] },
  { src: "s-two", aspect: 1600 / 900, alt: CANYONS[1].alt, focus: [0.48, 0.5] },
  { src: "s-three", aspect: 1536 / 960, alt: CANYONS[2].alt, focus: [0.42, 0.5] },
];

export default function Trek() {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const c = CANYONS[i];

  const keys = (e: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const n = (i + step + 3) % 3;
    setI(n);
    tabs.current[n]?.focus();
  };

  return (
    <>
      <div className="trek-view cv-right cvm-bottom" data-carve="right" data-carve-m="bottom">
        <DepthScene shots={SHOTS} index={i} />
      </div>
      <div className="trek-copy">
        <h2 id="trek-h" className="slot-type"><span>Three canyons,</span><span>one river</span></h2>
        <p className="lead">3.5&nbsp;km on foot, 800&nbsp;m of it inside the canyon.</p>
        <div className="tabs" role="tablist" aria-label="Choose a canyon" onKeyDown={keys}>
          {CANYONS.map((x, n) => (
            <button key={x.name} ref={(b) => { tabs.current[n] = b; }} role="tab" type="button" id={`tab-${n}`} aria-controls="trek-panel" aria-selected={n === i} tabIndex={n === i ? 0 : -1} onClick={() => setI(n)}>
              {x.name}
            </button>
          ))}
        </div>
        <div role="tabpanel" id="trek-panel" aria-labelledby={`tab-${i}`}>
          <p className="trek-text"><strong>{c.distance}.</strong> {c.text}</p>
          <dl className="ratings">
            {RATING_LABELS.map((l, n) => (
              <div key={l}>
                <dt>{l}</dt>
                <dd>
                  <span className="bar" aria-hidden="true"><i style={{ transform: `scaleX(${c.ratings[n] / 5})`, transitionDelay: `${n * 45}ms` }} /></span>
                  <b>{c.ratings[n]}<small> of 5</small></b>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </>
  );
}
