import { create } from "zustand";

import type { Workspace } from "@/types/workspace";

export type WorkspaceStatus = "idle" | "loading" | "ready" | "error";

type WorkspaceState = {
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  status: WorkspaceStatus;
  error: string | null;

  setWorkspaces: (workspaces: Workspace[]) => void;
  setCurrentWorkspace: (workspace: Workspace | null) => void;
  setStatus: (status: WorkspaceStatus, error?: string | null) => void;
  reset: () => void;
};

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  workspaces: [],
  currentWorkspace: null,
  status: "idle",
  error: null,

  setWorkspaces: (workspaces) => set({ workspaces }),
  setCurrentWorkspace: (workspace) => set({ currentWorkspace: workspace }),
  setStatus: (status, error = null) => set({ status, error }),
  reset: () =>
    set({
      workspaces: [],
      currentWorkspace: null,
      status: "idle",
      error: null,
    }),
}));
