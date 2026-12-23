import { Lead, type CartItem } from "@istok/pb-schemas";
import { pb } from "../pb";
import type { RecordModel } from "pocketbase";

export interface LeadRow {
  raw: RecordModel;
  parsed: Lead | null;
  errors: string[];
}

function parseRow(record: RecordModel): LeadRow {
  const result = Lead.safeParse(record);
  if (result.success) return { raw: record, parsed: result.data, errors: [] };
  const errors = result.error.issues.map((i) => `[${i.path.join(".")}] ${i.message}`);
  return { raw: record, parsed: null, errors };
}

export async function getLeads(): Promise<LeadRow[]> {
  const raw = await pb.collection("leads").getFullList({ sort: "-created" });
  return raw.map(parseRow);
}

export async function getLead(id: string): Promise<LeadRow> {
  const record = await pb.collection("leads").getOne(id);
  return parseRow(record);
}

export interface LeadPatch {
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
  source?: string;
  productSlug?: string;
  status?: Lead["status"];
  cart?: CartItem[];
  totalByn?: number | null;
  notes?: string;
}

export async function createLead(patch: LeadPatch): Promise<string> {
  const record = await pb.collection("leads").create(patch);
  return record.id;
}

export async function updateLead(id: string, patch: LeadPatch): Promise<void> {
  await pb.collection("leads").update(id, patch);
}

export async function updateLeadStatus(id: string, status: Lead["status"]): Promise<void> {
  await pb.collection("leads").update(id, { status });
}
