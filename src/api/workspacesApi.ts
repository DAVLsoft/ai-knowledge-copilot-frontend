import { api } from "@/api/client";
import type { Workspace } from "@/types/workspace";

export const getWorkspaces = async (): Promise<Workspace[]> => {
  const { data } = await api.get<Workspace[]>("/workspaces");
  return data;
};

export const createWorkspace = async (name: string): Promise<Workspace> => {
  const { data } = await api.post<Workspace>("/workspaces", { name });
  return data;
};
