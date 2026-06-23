import { create } from "zustand";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface OceanMindState {
  theme: "dark" | "light";
  toggleTheme: () => void;
  selectedSpeciesId: string | null;
  setSelectedSpeciesId: (id: string | null) => void;
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  chatHistory: Message[];
  addChatMessage: (msg: Message) => void;
  clearChatHistory: () => void;
  notifications: Array<{ id: string; title: string; message: string; type: "info" | "success" | "warning" }>;
  addNotification: (notification: Omit<{ id: string }, "id">) => void;
  dismissNotification: (id: string) => void;
}

export const useStore = create<OceanMindState>((set) => ({
  theme: "dark",
  toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
  selectedSpeciesId: null,
  setSelectedSpeciesId: (id) => set({ selectedSpeciesId: id }),
  chatOpen: false,
  setChatOpen: (open) => set({ chatOpen: open }),
  chatHistory: [
    { role: "assistant", content: "Welcome to OceanGPT. I am your specialized marine database assistant. Ask me anything about ocean parameters, taxonomy records, or molecular biodiversity datasets!" }
  ],
  addChatMessage: (msg) => set((state) => ({ chatHistory: [...state.chatHistory, msg] })),
  clearChatHistory: () => set({
    chatHistory: [{ role: "assistant", content: "Welcome to OceanGPT. I am your specialized marine database assistant. Ask me anything about ocean parameters, taxonomy records, or molecular biodiversity datasets!" }]
  }),
  notifications: [
    { id: "1", title: "Cruises Telemetry Ingested", message: "FORV Sagar Sampada Cruise SS-409 datasets loaded successfully.", type: "success" },
    { id: "2", title: "eDNA Anomaly Detected", message: "High sequence alignment match for Thunnus albacares near Lakshadweep Sea.", type: "info" }
  ],
  addNotification: (notification) => set((state) => {
    const id = Math.random().toString(36).substring(2, 9);
    return { notifications: [{ ...notification, id } as any, ...state.notifications] };
  }),
  dismissNotification: (id) => set((state) => ({
    notifications: state.notifications.filter((n) => n.id !== id)
  }))
}));
