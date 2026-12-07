import { NextRequest, NextResponse } from "next/server";
import { getStoredProfile, saveStoredProfile } from "@/lib/store";
import type { CandidateProfile } from "@/lib/types";

export async function GET() {
  const profile = await getStoredProfile();
  return NextResponse.json({ profile });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { profile?: CandidateProfile };
    if (!body.profile) {
      return NextResponse.json(
        { error: "Missing profile payload." },
        { status: 400 }
      );
    }
    const saved = await saveStoredProfile(body.profile);
    return NextResponse.json({ profile: saved });
  } catch {
    return NextResponse.json(
      { error: "Invalid profile JSON payload." },
      { status: 400 }
    );
  }
}
