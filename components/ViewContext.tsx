"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type ViewMode = "2d" | "3d";

interface ViewState {
  mode: ViewMode;
  setMode: (m: ViewMode) => void;
  /** index of the shot currently opened full-screen, or null */
  focus: number | null;
  setFocus: (i: number | null) => void;
  /** true once the homepage opening animation has released (or been skipped) */
  introDone: boolean;
  setIntroDone: (v: boolean) => void;
}

const Ctx = createContext<ViewState | null>(null);

export function useView() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useView outside ViewProvider");
  return v;
}

export function ViewProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ViewMode>("2d");
  const [focus, setFocus] = useState<number | null>(null);
  const [introDone, setIntroDone] = useState(false);
  const value = useMemo(
    () => ({ mode, setMode, focus, setFocus, introDone, setIntroDone }),
    [mode, focus, introDone],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
