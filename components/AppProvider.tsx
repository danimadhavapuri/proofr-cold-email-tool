"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { SAMPLE_CANDIDATE_PROFILE } from "@/lib/sampleProfile";
import type {
  CandidateProfile,
  FounderMatch,
  OutreachRecord,
  StartupFounder,
} from "@/lib/types";
import startupsData from "@/data/indian_startups.json";

const LS_PROFILE_KEY = "proofr_candidate_profile_v1";
const LS_OUTREACH_KEY = "proofr_outreach_records_v1";

interface AppContextValue {
  profile: CandidateProfile;
  isUsingDemoProfile: boolean;
  startups: StartupFounder[];
  matches: FounderMatch[];
  outreach: OutreachRecord[];
  isLoadingMatches: boolean;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  updateProfile: (next: CandidateProfile, toast?: string) => Promise<FounderMatch[]>;
  loadSampleProfile: () => Promise<void>;
  refreshMatches: (overrideProfile?: CandidateProfile) => Promise<FounderMatch[]>;
  saveOutreachDraft: (record: OutreachRecord) => Promise<void>;
  upsertOutreachInState: (record: OutreachRecord) => void;
  updateOutreachItem: (
    id: string,
    patch: Partial<Pick<OutreachRecord, "status" | "notes" | "subject" | "body">>
  ) => Promise<void>;
  deleteOutreachItem: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const startups = useMemo(() => startupsData as StartupFounder[], []);
  const [profile, setProfile] = useState<CandidateProfile>(SAMPLE_CANDIDATE_PROFILE);
  const [matches, setMatches] = useState<FounderMatch[]>([]);
  const [outreach, setOutreach] = useState<OutreachRecord[]>([]);
  const [isLoadingMatches, setIsLoadingMatches] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const refreshMatches = useCallback(
    async (overrideProfile?: CandidateProfile): Promise<FounderMatch[]> => {
      setIsLoadingMatches(true);
      try {
        const res = await fetch("/api/match", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile: overrideProfile ?? profile,
            persist: Boolean(overrideProfile),
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { matches: FounderMatch[] };
          setMatches(data.matches);
          return data.matches;
        }
      } catch {
        // Ignore transient network errors
      } finally {
        setIsLoadingMatches(false);
      }
      return [];
    },
    [profile]
  );

  // Hydrate from localStorage + server on mount
  useEffect(() => {
    let active = true;
    async function hydrate() {
      let initialProfile = SAMPLE_CANDIDATE_PROFILE;
      try {
        const rawProfile = localStorage.getItem(LS_PROFILE_KEY);
        if (rawProfile) {
          initialProfile = JSON.parse(rawProfile) as CandidateProfile;
        }
      } catch {
        // ignore storage errors
      }

      let initialOutreach: OutreachRecord[] = [];
      try {
        const rawOutreach = localStorage.getItem(LS_OUTREACH_KEY);
        if (rawOutreach) {
          initialOutreach = JSON.parse(rawOutreach) as OutreachRecord[];
        }
      } catch {
        // ignore
      }

      if (!active) return;
      setProfile(initialProfile);
      if (initialOutreach.length > 0) {
        setOutreach(initialOutreach);
      } else {
        try {
          const r = await fetch("/api/outreach");
          if (r.ok) {
            const d = (await r.json()) as { records: OutreachRecord[] };
            if (active && Array.isArray(d.records)) {
              setOutreach(d.records);
            }
          }
        } catch {
          // ignore
        }
      }

      try {
        const res = await fetch("/api/match", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profile: initialProfile, persist: true }),
        });
        if (res.ok && active) {
          const data = (await res.json()) as { matches: FounderMatch[] };
          setMatches(data.matches);
        }
      } finally {
        if (active) setIsLoadingMatches(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  const persistLocalProfile = (next: CandidateProfile) => {
    try {
      localStorage.setItem(LS_PROFILE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const persistLocalOutreach = (next: OutreachRecord[]) => {
    try {
      localStorage.setItem(LS_OUTREACH_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const updateProfile = useCallback(
    async (next: CandidateProfile, toast?: string): Promise<FounderMatch[]> => {
      const stamped: CandidateProfile = {
        ...next,
        updated_at: new Date().toISOString(),
      };
      setProfile(stamped);
      persistLocalProfile(stamped);
      const nextMatches = await refreshMatches(stamped);
      if (toast) showToast(toast);
      return nextMatches;
    },
    [refreshMatches, showToast]
  );

  const loadSampleProfile = useCallback(async () => {
    await updateProfile(
      SAMPLE_CANDIDATE_PROFILE,
      "Loaded Demo Candidate Profile (Aarav Sharma) and re-ranked 25 founders"
    );
  }, [updateProfile]);

  const upsertOutreachInState = useCallback((record: OutreachRecord) => {
    setOutreach((prev) => {
      const idx = prev.findIndex((r) => r.id === record.id);
      const next = [...prev];
      if (idx >= 0) next[idx] = record;
      else next.unshift(record);
      persistLocalOutreach(next);
      return next;
    });
  }, []);

  const saveOutreachDraft = useCallback(
    async (record: OutreachRecord) => {
      upsertOutreachInState(record);
      try {
        await fetch("/api/outreach", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            startupId: record.startup_id,
            subject: record.subject,
            body: record.body,
            angle: record.angle,
            matchScore: record.match_score,
            testRecipient: record.test_recipient,
            notes: record.notes,
          }),
        });
      } catch {
        // localStorage already updated
      }
      showToast(`Saved draft for ${record.company_name}`);
    },
    [upsertOutreachInState, showToast]
  );

  const updateOutreachItem = useCallback(
    async (
      id: string,
      patch: Partial<Pick<OutreachRecord, "status" | "notes" | "subject" | "body">>
    ) => {
      setOutreach((prev) => {
        const next = prev.map((item) =>
          item.id === id
            ? { ...item, ...patch, updated_at: new Date().toISOString() }
            : item
        );
        persistLocalOutreach(next);
        return next;
      });
      try {
        await fetch("/api/outreach", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, ...patch }),
        });
      } catch {
        // ignore
      }
    },
    []
  );

  const deleteOutreachItem = useCallback(async (id: string) => {
    setOutreach((prev) => {
      const next = prev.filter((item) => item.id !== id);
      persistLocalOutreach(next);
      return next;
    });
    try {
      await fetch(`/api/outreach?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    } catch {
      // ignore
    }
  }, []);

  const isUsingDemoProfile =
    profile.name === SAMPLE_CANDIDATE_PROFILE.name &&
    profile.email === SAMPLE_CANDIDATE_PROFILE.email;

  return (
    <AppContext.Provider
      value={{
        profile,
        isUsingDemoProfile,
        startups,
        matches,
        outreach,
        isLoadingMatches,
        toastMessage,
        showToast,
        updateProfile,
        loadSampleProfile,
        refreshMatches,
        saveOutreachDraft,
        upsertOutreachInState,
        updateOutreachItem,
        deleteOutreachItem,
      }}
    >
      {children}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-indigo-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
