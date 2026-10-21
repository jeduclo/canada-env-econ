"use client";
import { useEffect, useState } from "react";

type Choice = "system" | "light" | "dark";

export default function ThemeToggle() {
  const [choice, setChoice] = useState<Choice>("system");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme") as Choice | null;
      if (saved === "light" || saved === "dark") setChoice(saved);
    } catch {}
  }, []);
  const apply = (c: Choice) => {
    setChoice(c);
    const el = document.documentElement;
    if (c === "system") delete el.dataset.theme;
    else el.dataset.theme = c;
    try {
      if (c === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", c);
    } catch {}
  };
  return (
    <div className="theme-toggle" role="group" aria-label="Colour theme">
      {(["system", "light", "dark"] as Choice[]).map((c) => (
        <button key={c} type="button" aria-pressed={choice === c} onClick={() => apply(c)}>
          {c === "system" ? "Auto" : c === "light" ? "Light" : "Dark"}
        </button>
      ))}
    </div>
  );
}
