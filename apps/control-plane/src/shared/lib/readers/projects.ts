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
