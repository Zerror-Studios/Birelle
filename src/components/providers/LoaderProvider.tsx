"use client";

import { createContext, useContext, useMemo, useState } from "react";

/** How the visitor left the intro loader — null while it is still up */
export type LoaderEntry = "sound" | "silent" | null;

type LoaderContextValue = {
  isLoaded: boolean;
  setLoaded: () => void;
  entry: LoaderEntry;
  setEntry: (entry: LoaderEntry) => void;
};

const LoaderContext = createContext<LoaderContextValue | null>(null);

// The intro loader ("Enter with sound" / "Enter without sound") is off for now (owner, 2026-12-01). Off, the site
// starts as loaded, and the hero film starts with its sound on (HomeHero: muted until the visitor's first click,
// tap or key where the browser insists).
// Set back to true to bring the loader back (components/layout/Loader.tsx is kept as it was).
export const LOADER_ENABLED = false;

// Flips once the intro loader has finished — hero and header wait on it
export const LoaderProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoaded, setIsLoaded] = useState(!LOADER_ENABLED);
  const [entry, setEntry] = useState<LoaderEntry>(LOADER_ENABLED ? null : "silent");
  const value = useMemo(() => ({ isLoaded, setLoaded: () => setIsLoaded(true), entry, setEntry }), [isLoaded, entry]);

  return <LoaderContext.Provider value={value}>{children}</LoaderContext.Provider>;
};

export const useLoader = () => {
  const ctx = useContext(LoaderContext);
  if (!ctx) throw new Error("useLoader must be used inside LoaderProvider");
  return ctx;
};
