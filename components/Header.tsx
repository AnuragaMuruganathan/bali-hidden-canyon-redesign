"use client";

import { useEffect, useState } from "react";
import { NAV } from "@/lib/data";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState("");

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setHere(e.target.id)), { rootMargin: "-50% 0px -49% 0px" });
    document.querySelectorAll("main > section[id]").forEach((s) => io.observe(s));
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => { io.disconnect(); removeEventListener("keydown", esc); };
  }, []);

  return (
    <header className="head" data-open={open}>
      <a className="logo" href="#top" onClick={() => setOpen(false)}>
        <img src="/img/logo-white.png" alt="Hidden Canyon Beji Guwang, back to top" width={612} height={169} fetchPriority="high" />
      </a>
      <button className="burger" type="button" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="nav" aria-label="Main">
        {NAV.map((n) => (
          <a key={n.id} href={`#${n.id}`} aria-current={here === n.id ? "true" : undefined} onClick={() => setOpen(false)}>{n.label}</a>
        ))}
        <a className="btn" href="#book" onClick={() => setOpen(false)}>Book now</a>
      </nav>
    </header>
  );
}
