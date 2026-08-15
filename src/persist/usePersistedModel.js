import { useEffect, useRef, useState } from "react";
import { MODEL_VERSION, STORAGE_KEY } from "../model/portfolio.js";

/**
 * Persist the requirement model to localStorage (debounced) with schema
 * versioning so future model changes can be migrated safely.
 */
export function usePersistedModel(defaultValue, key = STORAGE_KEY) {
  const [model, setModel] = useState(() => load(key, defaultValue));
  const skipSave = useRef(false);

  useEffect(() => {
    if (skipSave.current) return;
    const id = setTimeout(() => save(key, model), 400);
    return () => clearTimeout(id);
  }, [model, key]);

  return [model, setModel];
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    // Basic version gate: only accept models written by this schema version.
    if (parsed && parsed.__v === MODEL_VERSION && parsed.data) {
      return mergeDefaults(parsed.data, fallback);
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function save(key, model) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ __v: MODEL_VERSION, savedAt: Date.now(), data: model }),
    );
  } catch {
    /* storage full / unavailable — ignore */
  }
}

/** Deep-merge stored data over defaults so new fields never go missing. */
function mergeDefaults(data, defaults) {
  const merged = { ...defaults };
  for (const key of Object.keys(defaults)) {
    const d = defaults[key];
    const v = data?.[key];
    if (v === undefined) continue;
    if (d && typeof d === "object" && !Array.isArray(d)) {
      merged[key] = mergeDefaults(v, d);
    } else {
      merged[key] = v;
    }
  }
  return merged;
}
