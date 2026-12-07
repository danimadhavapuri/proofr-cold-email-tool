"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import type { FounderMatch } from "@/lib/types";

interface FounderDrawerProps {
  match: FounderMatch | null;
  onClose: () => void;
}

export function FounderDrawer({ match, onClose }: FounderDrawerProps) {
  if (!match) return null;
  const { startup, score, reasons, shared_skills, shared_interests, shared_background, breakdown } =
    match;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
        onClick={onClose}
      />
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl border-l border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 bg-slate-50/60">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                {score}% Match
              </span>
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {startup.sector} · {startup.stage}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {startup.hq_city}
              </span>
            </div>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
              {startup.founder_name}
            </h2>
            <p className="text-sm text-slate-600">
              {startup.founder_role} at{" "}
              <span className="font-semibold text-slate-900">
                {startup.company_name}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close founder profile"
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Why Relevant */}
          <section className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-800">
              <Sparkles className="h-3.5 w-3.5" />
              Why Relevant to You
            </div>
            <ul className="mt-2.5 space-y-1.5">
              {reasons.map((r) => (
                <li
                  key={r}
                  className="flex items-start gap-2 text-sm text-indigo-950"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
            {(shared_skills.length > 0 ||
              shared_interests.length > 0 ||
              shared_background.length > 0) && (
              <div className="mt-3 pt-3 border-t border-indigo-200/60 flex flex-wrap gap-1.5">
                {shared_skills.map((s) => (
                  <span
                    key={`sk-${s}`}
                    className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200"
                  >
                    Skill: {s}
                  </span>
                ))}
                {shared_interests.map((i) => (
                  <span
                    key={`in-${i}`}
                    className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200"
                  >
                    Interest: {i}
                  </span>
                ))}
                {shared_background.map((b) => (
                  <span
                    key={`bg-${b}`}
                    className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-200"
                  >
                    {b}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* What They Build */}
          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                What {startup.company_name} Builds
              </h3>
              <a
                href={startup.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                Visit site <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {startup.what_they_build}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {startup.tags.map((tag) => {
                const isShared = shared_skills.includes(tag);
                return (
                  <span
                    key={tag}
                    className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                      isShared
                        ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tag}
                  </span>
                );
              })}
            </div>
          </section>

          {/* Founder Bio & Background */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Founder Background
            </h3>
            <p className="text-sm leading-relaxed text-slate-700">
              {startup.founder_bio}
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <GraduationCap className="h-4 w-4 text-indigo-600" />
                  Education
                </div>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  {startup.founder_education.map((edu) => (
                    <li key={edu}>• {edu}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Building2 className="h-4 w-4 text-indigo-600" />
                  Past Companies
                </div>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  {startup.founder_past_companies.map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Match Breakdown */}
          <section className="rounded-xl border border-slate-200 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Deterministic Score Breakdown
            </h3>
            <div className="mt-3 space-y-2.5 text-xs">
              {[
                { label: "Skills & Stack Overlap (36%)", val: breakdown.skills_score },
                { label: "Interests & Sector (24%)", val: breakdown.interests_score },
                { label: "TF-IDF Semantic Similarity (18%)", val: breakdown.semantic_tfidf_score },
                { label: "Background & Pedigree (14%)", val: breakdown.background_score },
                { label: "Role & Stage Alignment (8%)", val: breakdown.role_alignment_score },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex justify-between text-slate-600 mb-1">
                    <span>{row.label}</span>
                    <span className="font-semibold text-slate-900">{row.val}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${row.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Pattern Notice */}
          <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs text-amber-900">
            <span className="font-semibold">Public Pattern Reference: </span>
            <span className="font-mono">{startup.public_email_pattern}</span>
            <p className="mt-1 text-[11px] text-amber-800">
              Sourced from: {startup.source_note}. Never used for live outreach in this assignment.
            </p>
          </section>
        </div>

        {/* Footer CTA */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
          <Link
            href={`/compose?startupId=${encodeURIComponent(startup.id)}`}
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Mail className="h-4 w-4" />
            Draft Personalized Email →
          </Link>
        </div>
      </aside>
    </div>
  );
}
