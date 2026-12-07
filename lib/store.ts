import fs from "fs/promises";
import path from "path";
import startupsData from "@/data/indian_startups.json";
import { SAMPLE_CANDIDATE_PROFILE } from "./sampleProfile";
import type {
  CandidateProfile,
  OutreachRecord,
  StartupFounder,
} from "./types";

interface AppStoreData {
  profile: CandidateProfile | null;
  outreach: OutreachRecord[];
}

const LOCAL_STORE_PATH = path.join(process.cwd(), "data", "outreach_store.json");
const TMP_STORE_PATH = "/tmp/proofr_outreach_store.json";

let memoryStore: AppStoreData | null = null;

export function getStartups(): StartupFounder[] {
  return startupsData as StartupFounder[];
}

export function getStartupById(id: string): StartupFounder | undefined {
  return getStartups().find((s) => s.id === id);
}

async function resolveReadableStorePath(): Promise<string | null> {
  for (const candidate of [LOCAL_STORE_PATH, TMP_STORE_PATH]) {
    try {
      await fs.access(/*turbopackIgnore: true*/ candidate);
      return candidate;
    } catch {
      // keep checking
    }
  }
  return null;
}

async function readStore(): Promise<AppStoreData> {
  if (memoryStore) return memoryStore;

  const existing = await resolveReadableStorePath();
  if (existing) {
    try {
      const raw = await fs.readFile(/*turbopackIgnore: true*/ existing, "utf-8");
      const parsed = JSON.parse(raw) as AppStoreData;
      memoryStore = {
        profile: parsed.profile ?? null,
        outreach: Array.isArray(parsed.outreach) ? parsed.outreach : [],
      };
      return memoryStore;
    } catch {
      // fall through
    }
  }

  memoryStore = {
    profile: SAMPLE_CANDIDATE_PROFILE,
    outreach: [],
  };
  return memoryStore;
}

async function writeStore(data: AppStoreData): Promise<void> {
  memoryStore = data;
  const serialized = JSON.stringify(data, null, 2);

  try {
    await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    await fs.writeFile(/*turbopackIgnore: true*/ LOCAL_STORE_PATH, serialized, "utf-8");
    return;
  } catch {
    // Vercel / read-only deployment filesystem fallback
  }

  try {
    await fs.writeFile(/*turbopackIgnore: true*/ TMP_STORE_PATH, serialized, "utf-8");
  } catch {
    // Keep in-memory state if filesystem is completely locked
  }
}

export async function getStoredProfile(): Promise<CandidateProfile> {
  const store = await readStore();
  return store.profile ?? SAMPLE_CANDIDATE_PROFILE;
}

export async function saveStoredProfile(
  profile: CandidateProfile
): Promise<CandidateProfile> {
  const store = await readStore();
  const next: CandidateProfile = {
    ...profile,
    updated_at: new Date().toISOString(),
  };
  await writeStore({ ...store, profile: next });
  return next;
}

export async function getOutreachRecords(): Promise<OutreachRecord[]> {
  const store = await readStore();
  return [...store.outreach].sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );
}

export async function upsertOutreachRecord(
  record: OutreachRecord
): Promise<OutreachRecord[]> {
  const store = await readStore();
  const idx = store.outreach.findIndex((r) => r.id === record.id);
  const nextList = [...store.outreach];
  if (idx >= 0) {
    nextList[idx] = record;
  } else {
    nextList.unshift(record);
  }
  await writeStore({ ...store, outreach: nextList });
  return nextList;
}

export async function updateOutreachStatusOrNotes(
  id: string,
  patch: Partial<Pick<OutreachRecord, "status" | "notes" | "subject" | "body">>
): Promise<OutreachRecord | null> {
  const store = await readStore();
  const idx = store.outreach.findIndex((r) => r.id === id);
  if (idx < 0) return null;

  const updated: OutreachRecord = {
    ...store.outreach[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  };
  const nextList = [...store.outreach];
  nextList[idx] = updated;
  await writeStore({ ...store, outreach: nextList });
  return updated;
}

export async function deleteOutreachRecord(id: string): Promise<OutreachRecord[]> {
  const store = await readStore();
  const nextList = store.outreach.filter((r) => r.id !== id);
  await writeStore({ ...store, outreach: nextList });
  return nextList;
}
