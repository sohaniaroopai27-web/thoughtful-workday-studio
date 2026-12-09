import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export const PERSONAS = ["Manager", "Analyst", "Consultant", "Operations"] as const;
export type Persona = (typeof PERSONAS)[number];
export type HistoryItem = { id: string; tool: string; title: string; content: string; at: number };

export const MINUTES_PER_GENERATION = 15;
export const HISTORY_LIMIT = 5;

export function addToHistory(list: HistoryItem[], item: HistoryItem): HistoryItem[] {
  return [item, ...list].slice(0, HISTORY_LIMIT);
}

type State = {
  persona: Persona;
  setPersona: (p: Persona) => void;
  minutesSaved: number;
  history: HistoryItem[];
  recordGeneration: (tool: string, title: string, content: string) => void;
  plannerPrefill: string | null;
  setPlannerPrefill: (v: string | null) => void;
  openHistory: HistoryItem | null;
  setOpenHistory: (h: HistoryItem | null) => void;
};

const Ctx = createContext<State | null>(null);
const KEY = "aspenai-state-v1";

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [persona, setPersona] = useState<Persona>("Manager");
  const [minutesSaved, setMinutes] = useState(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [plannerPrefill, setPlannerPrefill] = useState<string | null>(null);
  const [openHistory, setOpenHistory] = useState<HistoryItem | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw) as { persona?: Persona; minutesSaved?: number; history?: HistoryItem[] };
        if (s.persona && PERSONAS.includes(s.persona)) setPersona(s.persona);
        if (typeof s.minutesSaved === "number") setMinutes(s.minutesSaved);
        if (Array.isArray(s.history)) setHistory(s.history.slice(0, HISTORY_LIMIT));
      }
    } catch { /* ignore corrupt storage */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify({ persona, minutesSaved, history }));
  }, [loaded, persona, minutesSaved, history]);

  const recordGeneration = useCallback((tool: string, title: string, content: string) => {
    setMinutes((m) => m + MINUTES_PER_GENERATION);
    setHistory((h) => addToHistory(h, { id: `${Date.now()}`, tool, title, content, at: Date.now() }));
  }, []);

  return (
    <Ctx.Provider value={{ persona, setPersona, minutesSaved, history, recordGeneration, plannerPrefill, setPlannerPrefill, openHistory, setOpenHistory }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAppState() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAppState outside provider");
  return c;
}

export function formatMinutes(m: number) {
  const h = Math.floor(m / 60);
  return h ? `${h}h ${m % 60}m` : `${m}m`;
}
