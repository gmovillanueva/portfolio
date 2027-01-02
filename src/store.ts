import { defaultFilters, type Filters } from "./archive";
import { create } from "zustand";
import { z } from "zod";
import { themes, DEFAULT_THEME } from "./allThemes";

// The server renders the same defaults for each visitor. Hydrate browser-only
// preferences in an effect so no request writes to shared server state.
type Preferences = {
  theme: string;
  changeTheme: (name: string) => void;
  ascii: boolean;
  toggle: (value: boolean) => void;
  filters: Filters;
  query: string;
  search: (value: string) => void;
};
export const usePreferences = create<Preferences>((set) => ({
  theme: DEFAULT_THEME,
  changeTheme(theme) {
    if (!Object.hasOwn(themes, theme)) return;
    set({ theme });
    localStorage.setItem("theme", theme);
  },
  ascii: false,
  toggle: (ascii) => set({ ascii }),
  filters: defaultFilters,
  query: "",
  search: (query) => set({ query }),
}));

const sessionSchema = z.object({
  lines: z
    .array(z.object({ path: z.string(), command: z.string(), out: z.string() }))
    .max(50),
  history: z.array(z.string()).max(100),
  path: z.string(),
});
type Session = z.infer<typeof sessionSchema>;
type Shell = {
  session: Session;
  ready: boolean;
  restore: () => void;
  save: (s: Session) => void;
};
export const useShell = create<Shell>((set, get) => ({
  session: { lines: [], history: [], path: "~" },
  ready: false,
  restore() {
    if (get().ready) return;
    try {
      const session = sessionSchema.parse(
        JSON.parse(sessionStorage.getItem("shell") || "null"),
      );
      set({ session, ready: true });
    } catch {
      set({ ready: true });
    }
  },
  save(session) {
    set({ session });
    try {
      sessionStorage.setItem("shell", JSON.stringify(session));
    } catch {
      /* Keep the in-memory session if storage is full. */
    }
  },
}));

// Only browser memory holds unfinished input and the GUI return position.
type Workspace = {
  draft: string;
  subject: string;
  message: string;
  reply: string;
  mailStatus: "idle" | "sending" | import("./mail").Outcome;
  expanded: Record<string, boolean>;
  spot?: {
    page?: "uses" | "resume" | "diagrams" | "journal" | "talk";
    entry?: string;
    slide?: number;
    example?: string;
    section?: string;
    y: number;
    study?: string;
  };
};
export const useWorkspace = create<Workspace>(() => ({
  draft: "",
  subject: "",
  message: "",
  reply: "",
  mailStatus: "idle",
  expanded: {},
}));
export function setDraft(draft: string) {
  useWorkspace.setState({ draft });
}
export function setExpanded(id: string, value: boolean) {
  useWorkspace.setState((s) => ({ expanded: { ...s.expanded, [id]: value } }));
}
