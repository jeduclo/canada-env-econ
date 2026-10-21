"use client";
import { useEffect, useState } from "react";
import { CATEGORICAL, CHROME, DIVERGING, type Scheme } from "./palette";

function current(): Scheme {
  if (typeof document === "undefined") return "light";
  const forced = document.documentElement.dataset.theme;
  if (forced === "light" || forced === "dark") return forced;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Returns the active colour scheme and re-renders when it changes. */
export function useScheme(): Scheme {
  const [scheme, setScheme] = useState<Scheme>("light");
  useEffect(() => {
    const update = () => setScheme(current());
    update();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", update);
    const obs = new MutationObserver(update);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      mq.removeEventListener("change", update);
      obs.disconnect();
    };
  }, []);
  return scheme;
}

export function useChartColors() {
  const scheme = useScheme();
  return { scheme, series: CATEGORICAL[scheme], ...CHROME[scheme], diverging: DIVERGING[scheme] };
}
