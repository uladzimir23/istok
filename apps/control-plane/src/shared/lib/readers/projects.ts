import { Project } from "@istok/pb-schemas";
import { pb } from "../pb";
import type { RecordModel } from "pocketbase";

export interface ProjectRow {
  raw: RecordModel;
  parsed: Project | null;
  errors: string[];
}

export async function getProjects(): Promise<ProjectRow[]> {
  // sort by "objectType" — поля "name" нет в коллекции projects
  const raw = await pb.collection("projects").getFullList({ sort: "objectType" });
  return raw.map((record) => {
    const result = Project.safeParse(record);
    if (result.success) {
      return { raw: record, parsed: result.data, errors: [] };
    }
    const errors = result.error.issues.map(
      (i) => `[${i.path.join(".")}] ${i.message}`
    );
    return { raw: record, parsed: null, errors };
  });
}

export async function getProject(id: string): Promise<ProjectRow> {
  const record = await pb.collection("projects").getOne(id);
  const result = Project.safeParse(record);
  if (result.success) return { raw: record, parsed: result.data, errors: [] };
  const errors = result.error.issues.map((i) => `[${i.path.join(".")}] ${i.message}`);
  return { raw: record, parsed: null, errors };
}

export interface ProjectPatch {
  objectType?: string;
  city?: string;
  year?: number;
  summary?: string;
  published?: boolean;
  order?: number;
  delivered?: string;
}

export async function updateProject(id: string, patch: ProjectPatch): Promise<void> {
  await pb.collection("projects").update(id, patch);
}

export async function uploadProjectPhoto(id: string, file: File): Promise<void> {
  const form = new FormData();
  form.append("photo", file);
  await pb.collection("projects").update(id, form);
}

export async function deleteProject(id: string): Promise<void> {
  await pb.collection("projects").delete(id);
}
