"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { generatePersonalizedEmail } from "@/lib/emailGenerator";
import type { EmailAngle, OutreachRecord } from "@/lib/types";

const ANGLES: Array<{ id: EmailAngle; label: string; desc: string }> = [
  {
    id: "builder",
    label: "Builder / Product Angle",
    desc: "Leads with what they build + your overlapping stack",
  },
  {
    id: "shared_background",
    label: "Shared Background Angle",
    desc: "Leads with shared alma mater, ecosystem, or domain",
  },
  {
    id: "short_direct",
    label: "Short & Direct",
    desc: "Ultra-crisp <85 word pitch for busy founders",
  },
];

interface DeliveryReceipt {
  recipient: string;
  companyName: string;
  founderName: string;
  subject: string;
  body: string;
  deliveryMode: "ethereal_smtp" | "simulated_smtp";
  previewUrl?: string;
  messageId?: string;
  timestamp: string;
}

function ComposeStudioInner() {
  const searchParams = useSearchParams();
  const initialStartupId = searchParams.get("startupId");

  const {
    profile,
    matches,
    saveOutreachDraft,
    upsertOutreachInState,
    showToast,
  } = useApp();

  const [userSelectedId, setUserSelectedId] = useState<string | null>(null);
  const [angle, setAngle] = useState<EmailAngle>("builder");
  const [editedDraft, setEditedDraft] = useState<{
    key: string;
    subject: string;
    body: string;
  } | null>(null);
  const [customRecipient, setCustomRecipient] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<DeliveryReceipt | null>(null);

  const testRecipient = customRecipient ?? (profile.email || "you@example.com");

  const activeMatch = useMemo(() => {
    if (matches.length === 0) return null;
    if (userSelectedId) {
      const found = matches.find((m) => m.startup.id === userSelectedId);
      if (found) return found;
    }
    if (initialStartupId) {
      const found = matches.find((m) => m.startup.id === initialStartupId);
      if (found) return found;
    }
    return matches[0];
  }, [matches, userSelectedId, initialStartupId]);

  const draftKey = activeMatch ? `${activeMatch.startup.id}:${angle}` : "";

  const generated = useMemo(() => {
    if (!activeMatch) return null;
    return generatePersonalizedEmail(profile, activeMatch, angle);
  }, [activeMatch, angle, profile]);

  const subject =
    editedDraft && editedDraft.key === draftKey
      ? editedDraft.subject
      : (generated?.subject ?? "");
  const body =
    editedDraft && editedDraft.key === draftKey
      ? editedDraft.body
      : (generated?.body ?? "");
  const groundedPoints = generated?.grounded_points ?? [];

  const setSelectedId = (id: string) => {
    setUserSelectedId(id);
    setSendError(null);
  };

  const setSubject = (nextSubject: string) => {
    setEditedDraft({
      key: draftKey,
      subject: nextSubject,
      body,
    });
  };

  const setBody = (nextBody: string) => {
    setEditedDraft({
      key: draftKey,
      subject,
      body: nextBody,
    });
  };

  const setTestRecipient = (val: string) => {
    setCustomRecipient(val);
  };

  const wordCount = useMemo(
    () => body.trim().split(/\s+/).filter(Boolean).length,
    [body]
  );

  const handleRegenerate = async () => {
    if (!activeMatch) return;
    try {
      const res = await fetch("/api/generate-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startupId: activeMatch.startup.id,
          angle,
          profile,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          email: { subject: string; body: string; grounded_points: string[] };
        };
        setEditedDraft({
          key: draftKey,
          subject: data.email.subject,
          body: data.email.body,
        });
        showToast("Regenerated grounded email draft");
        return;
      }
    } catch {
      // Fallback to local deterministic generation
    }
    setEditedDraft(null);
    showToast("Reset draft to grounded template");
  };

  const handleSaveDraft = async () => {
    if (!activeMatch) return;
    const now = new Date().toISOString();
    await saveOutreachDraft({
      id: `outreach-${activeMatch.startup.id}`,
      startup_id: activeMatch.startup.id,
      company_name: activeMatch.startup.company_name,
      founder_name: activeMatch.startup.founder_name,
      founder_role: activeMatch.startup.founder_role,
      sector: activeMatch.startup.sector,
      hq_city: activeMatch.startup.hq_city,
      match_score: activeMatch.score,
      angle,
      subject,
      body,
      test_recipient: testRecipient,
      delivery_mode: "draft",
      status: "Drafted",
      notes: `Draft saved (${angle.replace("_", " ")} angle)`,
      created_at: now,
      updated_at: now,
    });
  };

  const handleSendTestEmail = async () => {
    if (!activeMatch) return;
    setSendError(null);
    setIsSending(true);
    try {
      const res = await fetch("/api/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startupId: activeMatch.startup.id,
          subject,
          body,
          testRecipient,
          angle,
          matchScore: activeMatch.score,
          senderName: profile.name || "Candidate",
        }),
      });
      const data = (await res.json()) as {
        record?: OutreachRecord;
        delivery_mode?: "ethereal_smtp" | "simulated_smtp";
        preview_url?: string;
        message_id?: string;
        error?: string;
      };
      if (!res.ok || !data.record) {
        throw new Error(data.error || "Failed to send test email.");
      }

      upsertOutreachInState(data.record);
      setReceipt({
        recipient: testRecipient,
        companyName: activeMatch.startup.company_name,
        founderName: activeMatch.startup.founder_name,
        subject,
        body,
        deliveryMode: data.delivery_mode ?? "simulated_smtp",
        previewUrl: data.preview_url,
        messageId: data.message_id,
        timestamp: new Date().toLocaleString(),
      });
      showToast(`Test email delivered safely to ${testRecipient}`);
    } catch (err) {
      setSendError(
        err instanceof Error ? err.message : "Failed to send test email."
      );
    } finally {
      setIsSending(false);
    }
  };

  const mailtoHref = `mailto:${encodeURIComponent(
    testRecipient
  )}?subject=${encodeURIComponent(`[TEST] ${subject}`)}&body=${encodeURIComponent(
    body
  )}`;

  if (!activeMatch) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Loading matched founders...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            <span>Step 4 of 5</span>
            <span>·</span>
            <span>Email Studio & Safe Test Send</span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Review & personalize your cold email
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Every sentence is grounded in real overlap between your profile and the founder&apos;s background. Test-send safely to your own inbox—never to real founders.
          </p>
        </div>

        <Link
          href="/tracker"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50"
        >
          Open Outreach Tracker →
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Founder Picker + Grounding Facts */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Select Ranked Founder
            </label>
            <select
              value={activeMatch.startup.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              {matches.map((m, idx) => (
                <option key={m.startup.id} value={m.startup.id}>
                  #{idx + 1} · {m.score}% — {m.startup.founder_name} (
                  {m.startup.company_name})
                </option>
              ))}
            </select>

            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 border border-slate-100 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">
                  {activeMatch.startup.founder_name}
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  {activeMatch.score}% Match
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {activeMatch.startup.founder_role} ·{" "}
                {activeMatch.startup.company_name} ({activeMatch.startup.hq_city})
              </p>
              <p className="text-[11px] leading-relaxed text-slate-500 pt-1">
                {activeMatch.startup.what_they_build}
              </p>
            </div>
          </div>

          {/* Grounded Facts */}
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-800">
              <Sparkles className="h-3.5 w-3.5" />
              Grounded Common Ground
            </div>
            <p className="mt-1 text-[11px] text-indigo-700">
              No hallucinated claims—only facts from your CV & startup JSON:
            </p>
            <ul className="mt-3 space-y-2">
              {groundedPoints.map((pt) => (
                <li
                  key={pt}
                  className="flex items-start gap-2 rounded-lg bg-white/80 px-2.5 py-2 text-xs text-slate-700 ring-1 ring-indigo-100"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Safe Outreach Guard */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-900">
            <div className="flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              Safe Sandbox Guarantee
            </div>
            <p className="mt-1.5 leading-relaxed text-emerald-800">
              Startup email pattern (
              <span className="font-mono">
                {activeMatch.startup.public_email_pattern.split(" ")[0]}
              </span>
              ) is displayed for reference only. Real founder domains are blocked at the API layer.
            </p>
          </div>
        </div>

        {/* Right Column: Email Editor */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-5">
            {/* Tone / Angle Quick Toggles */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Personalization Angle
                </span>
                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  Reset / Regenerate
                </button>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {ANGLES.map((item) => {
                  const active = angle === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAngle(item.id)}
                      className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                        active
                          ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500/20"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div
                        className={`text-xs font-semibold ${
                          active ? "text-indigo-900" : "text-slate-800"
                        }`}
                      >
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {item.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Subject Line
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Body */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Email Body
                </label>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    wordCount <= 130
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {wordCount} words {wordCount <= 130 ? "(Ideal <130)" : "(Consider trimming)"}
                </span>
              </div>
              <textarea
                rows={11}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Test Recipient + Send Actions */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Test Email Address (Safe Test Inbox)
                </label>
                <input
                  type="email"
                  value={testRecipient}
                  onChange={(e) => setTestRecipient(e.target.value)}
                  placeholder="your.name@gmail.com"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {sendError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {sendError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Draft
                  </button>
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Open mailto: Preview
                  </a>
                </div>

                <button
                  type="button"
                  onClick={handleSendTestEmail}
                  disabled={isSending}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {isSending ? "Sending Safe Test..." : "Send Test Email to Myself"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Test Email Delivered Modal */}
      {receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setReceipt(null)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Test Email Delivered to Your Inbox
                  </h3>
                  <p className="text-xs text-slate-500">
                    Logged in Outreach Tracker · Real founder was NOT contacted
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-1.5">
              <div>
                <span className="font-semibold text-slate-600">To (You): </span>
                <span className="font-mono text-slate-900">{receipt.recipient}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-600">Target Profile: </span>
                <span className="text-slate-900">
                  {receipt.founderName} ({receipt.companyName})
                </span>
              </div>
              <div>
                <span className="font-semibold text-slate-600">Delivery Engine: </span>
                <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-medium text-indigo-700">
                  {receipt.deliveryMode === "ethereal_smtp"
                    ? "Ethereal SMTP Sandbox"
                    : "Simulated SMTP Receipt Preview"}
                </span>
              </div>
              <div>
                <span className="font-semibold text-slate-600">Message ID: </span>
                <span className="font-mono text-slate-500">{receipt.messageId}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-600">Subject: </span>
                <span className="font-medium text-slate-900">{receipt.subject}</span>
              </div>
            </div>

            <div className="max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3.5 text-xs whitespace-pre-wrap leading-relaxed text-slate-700">
              {receipt.body}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              {receipt.previewUrl ? (
                <a
                  href={receipt.previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  Open Ethereal Webmail Preview
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="text-[11px] text-slate-400">
                  {receipt.timestamp}
                </span>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Keep Editing
                </button>
                <Link
                  href="/tracker"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  View in Tracker →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ComposePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading Email Studio...
        </div>
      }
    >
      <ComposeStudioInner />
    </Suspense>
  );
}
