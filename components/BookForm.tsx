"use client";

import { useEffect, useState } from "react";
import { EXPERIENCES, SITE } from "@/lib/data";

export default function BookForm() {
  const [pick, setPick] = useState(EXPERIENCES[0].name);
  const [today, setToday] = useState<string>();
  const [err, setErr] = useState<Record<string, string>>({});

  useEffect(() => {
    const d = new Date();
    setToday(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
    const on = (e: MouseEvent) => {
      const p = (e.target as HTMLElement).closest<HTMLElement>("[data-pick]")?.dataset.pick;
      if (p) setPick(p);
    };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, []);

  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    const d = new FormData(f);
    const v = (k: string) => String(d.get(k) ?? "").trim();
    const bad: Record<string, string> = {};
    if (!v("name")) bad.name = "Enter your name";
    if (!v("date")) bad.date = "Choose a date";
    else if (today && v("date") < today) bad.date = "Choose today or later";
    if (!(Number(v("people")) >= 1)) bad.people = "Enter 1 or more";
    setErr(bad);
    const first = Object.keys(bad)[0];
    if (first) { (f.elements.namedItem(first) as HTMLElement).focus(); return; }
    const msg = `Hello Bali Hidden Canyon, I would like to book.\nExperience: ${pick}\nDate: ${v("date")}\nPeople: ${v("people")}\nName: ${v("name")}`;
    window.open(`https://wa.me/${SITE.wa}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  };

  const field = (name: string, label: string, input: React.ReactNode) => (
    <div className="field">
      <label htmlFor={`f-${name}`}>{label}</label>
      {input}
      {err[name] && <p className="err" role="alert" id={`e-${name}`}>{err[name]}</p>}
    </div>
  );
  const a11y = (name: string) => ({ id: `f-${name}`, name, "aria-invalid": !!err[name], "aria-describedby": err[name] ? `e-${name}` : undefined });

  return (
    <form className="form" onSubmit={send} noValidate>
      {field("experience", "Experience", (
        <select id="f-experience" name="experience" value={pick} onChange={(e) => setPick(e.target.value)}>
          {EXPERIENCES.map((x) => <option key={x.name}>{x.name}</option>)}
        </select>
      ))}
      {field("name", "Your name", <input {...a11y("name")} autoComplete="name" />)}
      {field("date", "Date", <input {...a11y("date")} type="date" autoComplete="off" min={today} />)}
      {field("people", "People", <input {...a11y("people")} type="number" inputMode="numeric" autoComplete="off" min={1} max={60} defaultValue={2} />)}
      <button className="btn" type="submit">Send on WhatsApp</button>
      <p className="form-note">You pay when you arrive.</p>
    </form>
  );
}
