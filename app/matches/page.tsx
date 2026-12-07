"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  MapPin,
  Search,
  Sparkles,
  SlidersHorizontal,
  UserCheck,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { FounderDrawer } from "@/components/FounderDrawer";
import type { FounderMatch } from "@/lib/types";

const SECTORS = [
  "All",
  "AI",
  "Fintech",
  "SaaS",
  "DevTools",
  "Consumer Tech",
  "Healthtech",
];
const STAGES = ["All", "Seed", "Series A", "Series B", "Growth"];
const CITIES = ["All", "Bengaluru", "Mumbai", "Delhi NCR", "Chennai", "Hyderabad"];

function scoreBadgeStyle(score: number): string {
  if (score >= 85) {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (score >= 70) {
    return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200";
  }
  return "bg-slate-100 text-slate-700 ring-1 ring-slate-200";
}

export default function MatchesPage() {
  const { profile, matches, isLoadingMatches } = useApp();
  const [selectedMatch, setSelectedMatch] = useState<FounderMatch | null>(null);
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("All");
  const [stage, setStage] = useState("All");
  const [city, setCity] = useState("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return matches.filter((m) => {
      const s = m.startup;
      if (sector !== "All" && s.sector !== sector) return false;
      if (stage !== "All" && s.stage !== stage) return false;
      if (city !== "All" && s.hq_city !== city) return false;
      if (!q) return true;
      return [
        s.company_name,
        s.founder_name,
        s.founder_role,
        s.what_they_build,
        ...m.reasons,
        ...s.tags,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [matches, query, sector, stage, city]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            <span>Step 3 of 5</span>
            <span>·</span>
            <span>Find the Right People</span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Ranked Founder Matches for {profile.name || "You"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Deterministic TF-IDF + weighted skill, interest, and background scoring across 25 Indian startups. Click any founder to inspect shared overlap and draft outreach.
          </p>
        </div>

        <Link
          href="/profile"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50"
        >
          <UserCheck className="h-3.5 w-3.5 text-indigo-600" />
          Edit Your Background
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by founder, company, skill..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            {SECTORS.map((sec) => (
              <option key={sec} value={sec}>
                Sector: {sec}
              </option>
            ))}
          </select>

          <select
            value={stage}
            onChange={(e) => setStage(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            {STAGES.map((st) => (
              <option key={st} value={st}>
                Stage: {st}
              </option>
            ))}
          </select>

          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                City: {c}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
            Ranked by Skills (36%) · Interests (24%) · TF-IDF (18%) · Background (14%) · Role Fit (8%)
          </span>
          <span>
            <strong className="text-slate-800">{filtered.length}</strong> matches shown
          </span>
        </div>
      </div>

      {/* Ranked Founder List */}
      {isLoadingMatches && matches.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Scoring 25 Indian startup founders against your profile...
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((match, idx) => {
            const { startup, score, reasons, shared_skills } = match;
            return (
              <div
                key={startup.id}
                onClick={() => setSelectedMatch(match)}
                className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-indigo-300 hover:shadow-sm cursor-pointer"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-2.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-400">
                        #{idx + 1}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${scoreBadgeStyle(
                          score
                        )}`}
                      >
                        {score}% Match
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {startup.sector}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {startup.stage}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5" />
                        {startup.hq_city}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                        {startup.founder_name}{" "}
                        <span className="font-normal text-slate-500">
                          — {startup.founder_role} at{" "}
                        </span>
                        <span className="text-slate-900">
                          {startup.company_name}
                        </span>
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
                        {startup.what_they_build}
                      </p>
                    </div>

                    {/* Why Relevant Pills */}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {reasons.map((reason) => (
                        <span
                          key={reason}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-200/80 bg-indigo-50/70 px-2.5 py-1 text-[11px] font-medium text-indigo-800"
                        >
                          <Sparkles className="h-3 w-3 text-indigo-600 shrink-0" />
                          <span>{reason}</span>
                        </span>
                      ))}
                      {shared_skills.slice(0, 3).map((sk) => (
                        <span
                          key={sk}
                          className="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200/80"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div
                    className="flex shrink-0 items-center gap-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedMatch(match)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      View Profile
                    </button>
                    <Link
                      href={`/compose?startupId=${encodeURIComponent(startup.id)}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
                    >
                      <span>View Profile & Draft Email</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Founder Profile Slide-Over Drawer */}
      <FounderDrawer
        match={selectedMatch}
        onClose={() => setSelectedMatch(null)}
      />
    </div>
  );
}
