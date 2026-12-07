"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  ExternalLink,
  Mail,
  MapPin,
  Search,
  ShieldAlert,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";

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

export default function StartupsPage() {
  const { startups, matches } = useApp();
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("All");
  const [stage, setStage] = useState("All");
  const [city, setCity] = useState("All");

  const scoreById = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of matches) map.set(m.startup.id, m.score);
    return map;
  }, [matches]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return startups.filter((s) => {
      if (sector !== "All" && s.sector !== sector) return false;
      if (stage !== "All" && s.stage !== stage) return false;
      if (city !== "All" && s.hq_city !== city) return false;
      if (!q) return true;
      return [
        s.company_name,
        s.founder_name,
        s.what_they_build,
        s.sector,
        s.hq_city,
        ...s.tags,
        ...s.founder_interests,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [startups, query, sector, stage, city]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            <span>Step 2 of 5</span>
            <span>·</span>
            <span>Curated Indian Startup Pool</span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            25 High-Growth Indian Startups & Founders
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Self-sourced local JSON dataset spanning AI, DevTools, Fintech, SaaS, Consumer Tech, and Healthtech across India&apos;s startup hubs.
          </p>
        </div>
        <Link
          href="/matches"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          View Ranked Matches →
        </Link>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company, founder, stack..."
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
          <span>
            Showing <strong className="text-slate-800">{filtered.length}</strong> of{" "}
            {startups.length} Indian startups
          </span>
          <span className="inline-flex items-center gap-1 text-amber-700">
            <ShieldAlert className="h-3.5 w-3.5" />
            Email patterns shown for methodology demo only — never emailed
          </span>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((s) => {
          const score = scoreById.get(s.id);
          return (
            <div
              key={s.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-indigo-200 hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                        {s.sector}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {s.stage}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <MapPin className="h-3 w-3" />
                        {s.hq_city}
                      </span>
                    </div>
                    <h2 className="mt-2 text-lg font-semibold text-slate-900">
                      {s.company_name}
                    </h2>
                  </div>

                  {score !== undefined && (
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      {score}% Match
                    </span>
                  )}
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {s.what_they_build}
                </p>

                <div className="mt-4 rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">
                      {s.founder_name}
                    </span>
                    <span className="text-slate-500">{s.founder_role}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">
                    {s.founder_education[0]} · Ex:{" "}
                    {s.founder_past_companies.slice(0, 2).join(", ")}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {s.tags.slice(0, 6).map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="truncate font-mono text-[11px] text-slate-400">
                  {s.public_email_pattern}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={s.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <Link
                    href={`/compose?startupId=${encodeURIComponent(s.id)}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600 transition"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Draft Email
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
