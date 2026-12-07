"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  Cpu,
  FileText,
  GraduationCap,
  Plus,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import type { CandidateProfile } from "@/lib/types";

interface ChipEditorProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  items: string[];
  placeholder: string;
  accentClass: string;
  onAdd: (val: string) => void;
  onRemove: (idx: number) => void;
}

function ChipEditor({
  title,
  subtitle,
  icon,
  items,
  placeholder,
  accentClass,
  onAdd,
  onRemove,
}: ChipEditorProps) {
  const [draft, setDraft] = useState("");

  const handleAdd = () => {
    const clean = draft.trim();
    if (!clean) return;
    onAdd(clean);
    setDraft("");
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-slate-300/90">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            {icon}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
          {items.length}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 min-h-[44px]">
        {items.length === 0 ? (
          <span className="text-xs italic text-slate-400">
            No items extracted yet — add one below.
          </span>
        ) : (
          items.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${accentClass}`}
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => onRemove(idx)}
                aria-label={`Remove ${item}`}
                className="rounded p-0.5 opacity-60 hover:opacity-100 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          className="flex-1 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const { profile, updateProfile, loadSampleProfile, showToast } = useApp();

  const [editedProfile, setEditedProfile] = useState<CandidateProfile | null>(null);
  const [pasteMode, setPasteMode] = useState(false);
  const [rawPaste, setRawPaste] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parseStatus, setParseStatus] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const draftProfile = editedProfile ?? profile;

  const setDraftProfile = (
    updater: CandidateProfile | ((prev: CandidateProfile) => CandidateProfile)
  ) => {
    setEditedProfile((prev) => {
      const base = prev ?? profile;
      return typeof updater === "function" ? updater(base) : updater;
    });
  };

  const handleFileUpload = async (file: File) => {
    setIsParsing(true);
    setParseError(null);
    setParseStatus(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/parse-cv", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        profile?: CandidateProfile;
        extracted_chars?: number;
        error?: string;
      };
      if (!res.ok || !data.profile) {
        throw new Error(data.error || "Could not extract text from resume.");
      }
      setDraftProfile(data.profile);
      await updateProfile(
        data.profile,
        `Extracted ${data.profile.skills.length} skills & ranked 25 startups`
      );
      setParseStatus(
        `Parsed "${file.name}" (${data.extracted_chars ?? 0} characters extracted)`
      );
    } catch (err) {
      setParseError(
        err instanceof Error ? err.message : "Failed to parse uploaded file."
      );
    } finally {
      setIsParsing(false);
    }
  };

  const handleParseText = async () => {
    if (!rawPaste.trim()) return;
    setIsParsing(true);
    setParseError(null);
    setParseStatus(null);
    try {
      const res = await fetch("/api/parse-cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: rawPaste }),
      });
      const data = (await res.json()) as {
        profile?: CandidateProfile;
        extracted_chars?: number;
        error?: string;
      };
      if (!res.ok || !data.profile) {
        throw new Error(data.error || "Failed to parse pasted text.");
      }
      setDraftProfile(data.profile);
      await updateProfile(
        data.profile,
        `Parsed resume text (${data.profile.skills.length} skills extracted)`
      );
      setParseStatus(
        `Extracted profile from ${data.extracted_chars ?? rawPaste.length} characters`
      );
      setPasteMode(false);
    } catch (err) {
      setParseError(
        err instanceof Error ? err.message : "Failed to parse pasted text."
      );
    } finally {
      setIsParsing(false);
    }
  };

  const handleSaveAndMatch = async () => {
    setIsSaving(true);
    try {
      await updateProfile(
        draftProfile,
        "Background saved — ranked 25 Indian startup founders"
      );
      router.push("/matches");
    } finally {
      setIsSaving(false);
    }
  };

  const updateListField = (
    field: "education" | "past_companies" | "skills" | "interests" | "target_roles" | "achievements",
    updater: (prev: string[]) => string[]
  ) => {
    setDraftProfile((prev) => ({
      ...prev,
      [field]: updater(prev[field]),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            <span>Step 1 of 5</span>
            <span>·</span>
            <span>Add Your Background</span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Build your candidate fact sheet
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload a PDF resume, paste your bio/JSON, or load our sample builder profile. Every fact below directly powers founder ranking and email personalization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={async () => {
              setEditedProfile(null);
              await loadSampleProfile();
              showToast("Sample Candidate Profile loaded");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            Load Sample Candidate Profile
          </button>
          <button
            type="button"
            onClick={handleSaveAndMatch}
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
          >
            <span>{isSaving ? "Ranking..." : "Save & Find Matching Founders"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Upload / Paste Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPasteMode(false)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                !pasteMode
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              Upload PDF / TXT Resume
            </button>
            <button
              type="button"
              onClick={() => setPasteMode(true)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                pasteMode
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              Paste Resume Text / JSON
            </button>
          </div>
          <span className="text-xs text-slate-400">
            Zero-cost local parser (`unpdf` + deterministic NLP)
          </span>
        </div>

        {!pasteMode ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) handleFileUpload(f);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition cursor-pointer ${
              isDragging
                ? "border-indigo-500 bg-indigo-50/50"
                : "border-slate-200 bg-slate-50/50 hover:border-indigo-300 hover:bg-slate-50"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.md,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileUpload(f);
              }}
            />
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Upload className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-800">
              {isParsing
                ? "Extracting resume facts..."
                : "Drop your PDF resume here, or click to browse"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Supports `.pdf`, `.txt`, `.md`, or `.json` — processed on the backend with zero external API keys
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <textarea
              rows={6}
              value={rawPaste}
              onChange={(e) => setRawPaste(e.target.value)}
              placeholder={`Paste your resume text or JSON here...\nExample:\nPriya Nair | priya@example.com\nEducation: NIT Surathkal B.Tech CSE\nExperience: Software Intern @ Freshworks, Built RAG Copilot\nSkills: TypeScript, React, Next.js, Node.js, Python, PostgreSQL, AI Agents\nInterests: B2B SaaS, Developer Tools, AI Agents`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleParseText}
                disabled={isParsing || !rawPaste.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                {isParsing ? "Extracting..." : "Extract Facts from Text"}
              </button>
            </div>
          </div>
        )}

        {parseStatus && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{parseStatus}</span>
          </div>
        )}
        {parseError && (
          <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {parseError}
          </div>
        )}
      </div>

      {/* Identity & Headline Strip */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
        <h2 className="text-sm font-semibold text-slate-900">
          Candidate Identity & Pitch Headline
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={draftProfile.name}
              onChange={(e) =>
                setDraftProfile((p) => ({ ...p, name: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Your Email (Used for Safe Test Sends)
            </label>
            <input
              type="email"
              value={draftProfile.email}
              onChange={(e) =>
                setDraftProfile((p) => ({ ...p, email: e.target.value }))
              }
              placeholder="you@gmail.com"
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              One-line Builder Headline
            </label>
            <input
              type="text"
              value={draftProfile.headline}
              onChange={(e) =>
                setDraftProfile((p) => ({ ...p, headline: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 4 Editable Fact Categories */}
      <div className="grid gap-5 md:grid-cols-2">
        <ChipEditor
          title="Education"
          subtitle="Universities, degrees, and graduation track"
          icon={<GraduationCap className="h-4 w-4 text-indigo-600" />}
          items={draftProfile.education}
          placeholder="e.g. IIIT Hyderabad — B.Tech CSE"
          accentClass="bg-indigo-50 text-indigo-800 ring-1 ring-indigo-200/80"
          onAdd={(val) => updateListField("education", (prev) => [...prev, val])}
          onRemove={(idx) =>
            updateListField("education", (prev) => prev.filter((_, i) => i !== idx))
          }
        />

        <ChipEditor
          title="Past Companies & Projects"
          subtitle="Internships, startups, or flagship shipped products"
          icon={<Briefcase className="h-4 w-4 text-indigo-600" />}
          items={draftProfile.past_companies}
          placeholder="e.g. Backend Intern @ Razorpay"
          accentClass="bg-slate-100 text-slate-800 ring-1 ring-slate-200"
          onAdd={(val) =>
            updateListField("past_companies", (prev) => [...prev, val])
          }
          onRemove={(idx) =>
            updateListField("past_companies", (prev) =>
              prev.filter((_, i) => i !== idx)
            )
          }
        />

        <ChipEditor
          title="Skills & Tech Stack"
          subtitle="Languages, frameworks, infra, and AI tooling"
          icon={<Cpu className="h-4 w-4 text-indigo-600" />}
          items={draftProfile.skills}
          placeholder="e.g. Next.js, TypeScript, RAG, PostgreSQL"
          accentClass="bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80"
          onAdd={(val) => updateListField("skills", (prev) => [...prev, val])}
          onRemove={(idx) =>
            updateListField("skills", (prev) => prev.filter((_, i) => i !== idx))
          }
        />

        <ChipEditor
          title="Interests & Domains"
          subtitle="Sectors and problem spaces you want to work in"
          icon={<Compass className="h-4 w-4 text-indigo-600" />}
          items={draftProfile.interests}
          placeholder="e.g. AI Agents, Developer Tools, Fintech"
          accentClass="bg-amber-50 text-amber-800 ring-1 ring-amber-200/80"
          onAdd={(val) => updateListField("interests", (prev) => [...prev, val])}
          onRemove={(idx) =>
            updateListField("interests", (prev) => prev.filter((_, i) => i !== idx))
          }
        />
      </div>

      {/* Target Roles & Proof Points */}
      <div className="grid gap-5 md:grid-cols-2">
        <ChipEditor
          title="Target Roles"
          subtitle="Roles used to frame cold-email CTAs"
          icon={<Sparkles className="h-4 w-4 text-indigo-600" />}
          items={draftProfile.target_roles}
          placeholder="e.g. Founding Full-Stack Engineer"
          accentClass="bg-indigo-50 text-indigo-800 ring-1 ring-indigo-200/80"
          onAdd={(val) =>
            updateListField("target_roles", (prev) => [...prev, val])
          }
          onRemove={(idx) =>
            updateListField("target_roles", (prev) =>
              prev.filter((_, i) => i !== idx)
            )
          }
        />

        <ChipEditor
          title="Quantified Proof Points"
          subtitle="Grounded achievements woven into personalized drafts"
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-600" />}
          items={draftProfile.achievements}
          placeholder="e.g. Shipped AI Chrome extension to 1,200 weekly users"
          accentClass="bg-slate-100 text-slate-800 ring-1 ring-slate-200"
          onAdd={(val) =>
            updateListField("achievements", (prev) => [...prev, val])
          }
          onRemove={(idx) =>
            updateListField("achievements", (prev) =>
              prev.filter((_, i) => i !== idx)
            )
          }
        />
      </div>

      {/* Bottom Sticky-Style Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 px-5 py-4">
        <p className="text-xs text-indigo-950">
          Ready to rank <span className="font-semibold">25 curated Indian startup founders</span> against your extracted facts?
        </p>
        <button
          type="button"
          onClick={handleSaveAndMatch}
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 cursor-pointer"
        >
          <span>{isSaving ? "Computing Matches..." : "Save & Find Matching Founders"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
