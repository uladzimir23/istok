import { Lead } from "@istok/pb-schemas";
import { pb } from "../pb";
import type { RecordModel } from "pocketbase";

export interface LeadRow {
  raw: RecordModel;
  parsed: Lead | null;
  errors: string[];
}

export async function getLeads(): Promise<LeadRow[]> {
  const raw = await pb.collection("leads").getFullList({ sort: "-created" });
  return raw.map((record) => {
    const result = Lead.safeParse(record);
    if (result.success) return { raw: record, parsed: result.data, errors: [] };
    const errors = result.error.issues.map((i) => `[${i.path.join(".")}] ${i.message}`);
    return { raw: record, parsed: null, errors };
  });
}

export async function updateLeadStatus(id: string, status: Lead["status"]): Promise<void> {
  await pb.collection("leads").update(id, { status });
}
