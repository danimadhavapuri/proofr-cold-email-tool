import { NextRequest, NextResponse } from "next/server";
import {
  deleteOutreachRecord,
  getOutreachRecords,
  getStartupById,
  updateOutreachStatusOrNotes,
  upsertOutreachRecord,
} from "@/lib/store";
import type { EmailAngle, OutreachRecord, OutreachStatus } from "@/lib/types";

export async function GET() {
  const records = await getOutreachRecords();
  return NextResponse.json({ records });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      startupId?: string;
      subject?: string;
      body?: string;
      angle?: EmailAngle;
      matchScore?: number;
      testRecipient?: string;
      notes?: string;
    };

    if (!body.startupId || !body.subject?.trim() || !body.body?.trim()) {
      return NextResponse.json(
        { error: "startupId, subject, and body are required." },
        { status: 400 }
      );
    }

    const startup = getStartupById(body.startupId);
    if (!startup) {
      return NextResponse.json({ error: "Startup not found." }, { status: 404 });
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
      match_score: body.matchScore ?? 85,
      angle: body.angle ?? "builder",
      subject: body.subject.trim(),
      body: body.body.trim(),
      test_recipient: body.testRecipient?.trim() || "",
      delivery_mode: "draft",
      status: "Drafted",
      notes: body.notes ?? "Draft saved in Email Studio",
      created_at: now,
      updated_at: now,
    };

    const records = await upsertOutreachRecord(record);
    return NextResponse.json({ record, records });
  } catch {
    return NextResponse.json({ error: "Invalid outreach payload." }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      id?: string;
      status?: OutreachStatus;
      notes?: string;
      subject?: string;
      body?: string;
    };

    if (!body.id) {
      return NextResponse.json({ error: "id is required." }, { status: 400 });
    }

    const updated = await updateOutreachStatusOrNotes(body.id, {
      status: body.status,
      notes: body.notes,
      subject: body.subject,
      body: body.body,
    });

    if (!updated) {
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }

    const records = await getOutreachRecords();
    return NextResponse.json({ record: updated, records });
  } catch {
    return NextResponse.json({ error: "Failed to update record." }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id query param required." }, { status: 400 });
  }
  const records = await deleteOutreachRecord(id);
  return NextResponse.json({ records });
}
