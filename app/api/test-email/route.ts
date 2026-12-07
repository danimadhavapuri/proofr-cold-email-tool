import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getStartupById, upsertOutreachRecord } from "@/lib/store";
import type { EmailAngle, OutreachRecord } from "@/lib/types";

async function tryEtherealSend(params: {
  to: string;
  subject: string;
  text: string;
  senderName: string;
}): Promise<{ previewUrl?: string; messageId?: string } | null> {
  try {
    const testAccount = await Promise.race([
      nodemailer.createTestAccount(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Ethereal timeout")), 4500)
      ),
    ]);

    const transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
      connectionTimeout: 4500,
      greetingTimeout: 4500,
    });

    const info = await transporter.sendMail({
      from: `"${params.senderName} (Proofr Cold-Email Studio)" <${testAccount.user}>`,
      to: params.to,
      subject: `[TEST PREVIEW] ${params.subject}`,
      text: `${params.text}\n\n---\n[SAFE TEST MODE] Delivered only to your test address (${params.to}). Real founders are never contacted.`,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;
    return { previewUrl, messageId: info.messageId };
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as {
      startupId?: string;
      subject?: string;
      body?: string;
      testRecipient?: string;
      angle?: EmailAngle;
      matchScore?: number;
      senderName?: string;
      useEthereal?: boolean;
    };

    if (!payload.startupId || !payload.subject?.trim() || !payload.body?.trim()) {
      return NextResponse.json(
        { error: "startupId, subject, and body are required." },
        { status: 400 }
      );
    }

    const recipient = (payload.testRecipient || "").trim();
    if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      return NextResponse.json(
        { error: "Please enter a valid test email address for yourself." },
        { status: 400 }
      );
    }

    const startup = getStartupById(payload.startupId);
    if (!startup) {
      return NextResponse.json(
        { error: "Startup not found." },
        { status: 404 }
      );
    }

    // Safety guard: explicitly block sending to startup domain
    const startupHost = startup.website
      .replace(/^https?:\/\/(www\.)?/, "")
      .split("/")[0]
      .toLowerCase();
    if (recipient.toLowerCase().endsWith(`@${startupHost}`)) {
      return NextResponse.json(
        {
          error:
            "Safety guard: Real founder/company domain addresses are blocked. Enter your own personal test email address.",
        },
        { status: 400 }
      );
    }

    let deliveryMode: "ethereal_smtp" | "simulated_smtp" = "simulated_smtp";
    let previewUrl: string | undefined;
    let messageId = `sim-${Date.now()}@proofr-sandbox.local`;

    if (payload.useEthereal !== false) {
      const ethResult = await tryEtherealSend({
        to: recipient,
        subject: payload.subject.trim(),
        text: payload.body.trim(),
        senderName: payload.senderName || "Candidate",
      });
      if (ethResult) {
        deliveryMode = "ethereal_smtp";
        previewUrl = ethResult.previewUrl;
        messageId = ethResult.messageId || messageId;
      }
    }

    const now = new Date().toISOString();
    const record: OutreachRecord = {
      id: `outreach-${startup.id}`,
      startup_id: startup.id,
      company_name: startup.company_name,
      founder_name: startup.founder_name,
      founder_role: startup.founder_role,
      sector: startup.sector,
      hq_city: startup.hq_city,
      match_score: payload.matchScore ?? 85,
      angle: payload.angle ?? "builder",
      subject: payload.subject.trim(),
      body: payload.body.trim(),
      test_recipient: recipient,
      delivery_mode: deliveryMode,
      preview_url: previewUrl,
      message_id: messageId,
      status: "Test Sent",
      notes:
        deliveryMode === "ethereal_smtp"
          ? `Safe test sent via Ethereal SMTP sandbox to ${recipient}`
          : `Safe simulated SMTP receipt generated for ${recipient}`,
      created_at: now,
      updated_at: now,
    };

    const records = await upsertOutreachRecord(record);

    return NextResponse.json({
      record,
      records,
      delivery_mode: deliveryMode,
      preview_url: previewUrl,
      message_id: messageId,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process test email send." },
      { status: 500 }
    );
  }
}
