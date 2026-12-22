import { z } from "zod";
import { Project } from "@istok/pb-schemas";
import { pb } from "../pb";

export async function getProjects() {
  const raw = await pb.collection("projects").getFullList({ sort: "name" });
  return z.array(Project).parse(raw);
}
