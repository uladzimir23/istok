import "server-only";
import * as fs from "node:fs";
import * as path from "node:path";
import { Project, type Project as ProjectT } from "./schema";

const PB_SNAPSHOT = path.resolve(process.cwd(), ".pb", "projects.json");

let cache: ProjectT[] | null = null;

function loadAll(): ProjectT[] {
  if (cache) return cache;
  const arr = JSON.parse(fs.readFileSync(PB_SNAPSHOT, "utf8")) as unknown[];
  cache = arr
    .map((d) => Project.parse(d))
    .filter((p) => p.published)
    .sort((a, b) => a.order - b.order);
  return cache;
}

export function getAllProjects(): ProjectT[] {
  return loadAll();
}
