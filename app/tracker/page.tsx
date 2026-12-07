"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Download,
  ExternalLink,
  Eye,
  Mail,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import type { OutreachRecord, OutreachStatus } from "@/lib/types";

const STATUS_OPTIONS: OutreachStatus[] = [
  "Drafted",
  "Test Sent",
  "Replied",
  "Interview Scheduled",
  "Follow-up",
];

function statusStyle(status: OutreachStatus): string {
  switch (status) {
    case "Test Sent":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "Replied":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Interview Scheduled":
      return "bg-violet-50 text-violet-700 border-violet-200";
    case "Follow-up":
      return "bg-amber-50 text-amber-800 border-amber-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

function escapeCsv(val: string): string {
  const safe = val.replace(/"/g, '""');
  return `"${safe}"`;
}

export default function TrackerPage() {
  const {
    startups,
    outreach,
    updateOutreachItem,
    deleteOutreachItem,
    showToast,
  } = useApp();
  const [inspecting, setInspecting] = useState<OutreachRecord | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const stats = useMemo(() => {
    const drafted = outreach.filter((r) => r.status === "Drafted").length;
    const testSent = outreach.filter((r) => r.status === "Test Sent").length;
    const replied = outreach.filter(
      (r) => r.status === "Replied" || r.status === "Interview Scheduled"
    ).length;
    const followUp = outreach.filter((r) => r.status === "Follow-up").length;
    return {
      totalMatched: startups.length,
      drafted,
      testSent,
      replied,
      followUp,
    };
  }, [outreach, startups.length]);

  const filtered = useMemo(() => {
    if (statusFilter === "All") return outreach;
    return outreach.filter((r) => r.status === statusFilter);
  }, [outreach, statusFilter]);

  const handleExportCsv = () => {
    const headers = [
      "Company",
      "Founder",
      "Role",
      "Sector",
      "City",
      "Match Score",
      "Status",
      "Subject",
      "Test Recipient",
      "Delivery Mode",
      "Notes",
      "Updated At",
    ];
    const rows = outreach.map((r) =>
      [
        r.company_name,
        r.founder_name,
        r.founder_role,
        r.sector,
        r.hq_city,
        `${r.match_score}%`,
        r.status,
        r.subject,
        r.test_recipient,
        r.delivery_mode,
        r.notes,
        r.updated_at,
      ]
        .map((c) => escapeCsv(String(c ?? "")))
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `proofr-outreach-tracker-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Exported outreach logs to CSV");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            <span>Step 5 of 5</span>
            <span>·</span>
            <span>Outreach Tracker</span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Track drafts, test sends & responses
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage status updates, follow-up notes, inspect sent bodies, and export your pipeline as CSV.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={outreach.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <Link
            href="/compose"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Mail className="h-3.5 w-3.5" />
            Compose New Draft
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-5">
        {[
          { label: "Total Matched", value: stats.totalMatched, accent: "text-slate-900" },
          { label: "Drafted", value: stats.drafted, accent: "text-slate-700" },
          { label: "Test Sent", value: stats.testSent, accent: "text-indigo-600" },
          { label: "Replied / Call", value: stats.replied, accent: "text-emerald-600" },
          { label: "Follow-Up Needed", value: stats.followUp, accent: "text-amber-600" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs"
          >
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className={`mt-1.5 text-2xl font-semibold ${kpi.accent}`}>
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {["All", ...STATUS_OPTIONS].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
              statusFilter === st
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Pipeline Table */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Mail className="mx-auto h-8 w-8 text-slate-300" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">
            No outreach records yet
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Head to Matched Founders or Email Studio to draft and safely test-send your first cold email.
          </p>
          <div className="mt-4 flex justify-center gap-2.5">
            <Link
              href="/matches"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Browse Matched Founders →
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Founder & Company</th>
                  <th className="px-4 py-3">Email Subject</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Notes</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">
                        {row.founder_name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {row.founder_role} · {row.company_name} ({row.match_score}%)
                      </div>
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <div className="truncate font-medium text-slate-800">
                        {row.subject}
                      </div>
                      {row.test_recipient && (
                        <div className="truncate font-mono text-[10px] text-slate-400">
                          Test → {row.test_recipient}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={row.status}
                        onChange={(e) =>
                          updateOutreachItem(row.id, {
                            status: e.target.value as OutreachStatus,
                          })
                        }
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold focus:outline-none cursor-pointer ${statusStyle(
                          row.status
                        )}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 min-w-[200px]">
                      <input
                        type="text"
                        value={row.notes}
                        onChange={(e) =>
                          updateOutreachItem(row.id, { notes: e.target.value })
                        }
                        placeholder="Add follow-up notes..."
                        className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1 text-xs text-slate-700 hover:border-slate-200 focus:border-indigo-400 focus:bg-white focus:outline-none"
                      />
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-[11px] text-slate-500">
                      {new Date(row.updated_at).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setInspecting(row)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye className="h-3 w-3" />
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteOutreachItem(row.id)}
                          aria-label={`Delete ${row.company_name}`}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-rose-200 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inspect Email Modal */}
      {inspecting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setInspecting(null)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {inspecting.company_name} — {inspecting.founder_name}
                </h3>
                <p className="text-xs text-slate-500">
                  Status: {inspecting.status} · Mode: {inspecting.delivery_mode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspecting(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
              <span className="font-semibold text-slate-600">Subject: </span>
              <span className="text-slate-900">{inspecting.subject}</span>
            </div>

            <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 p-4 text-xs whitespace-pre-wrap leading-relaxed text-slate-700">
              {inspecting.body}
            </div>

            <div className="flex items-center justify-between pt-2">
              {inspecting.preview_url ? (
                <a
                  href={inspecting.preview_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Open Ethereal Preview <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="text-[11px] text-slate-400">
                  Test recipient: {inspecting.test_recipient || "Draft only"}
                </span>
              )}
              <Link
                href={`/compose?startupId=${encodeURIComponent(
                  inspecting.startup_id
                )}`}
                className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
              >
                Re-open in Email Studio
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
