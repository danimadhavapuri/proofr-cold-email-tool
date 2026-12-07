import { NextRequest, NextResponse } from "next/server";
import { rankFounders } from "@/lib/matcher";
import { getStartups, getStoredProfile, saveStoredProfile } from "@/lib/store";
import type { CandidateProfile } from "@/lib/types";

export async function GET() {
  const profile = await getStoredProfile();
  const startups = getStartups();
  const matches = rankFounders(profile, startups);

  return NextResponse.json({
    profile,
    matches,
    total_startups: startups.length,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      profile?: CandidateProfile;
      persist?: boolean;
    };
    const profile = body.profile ?? (await getStoredProfile());
    if (body.profile && body.persist !== false) {
      await saveStoredProfile(body.profile);
    }
    const startups = getStartups();
    const matches = rankFounders(profile, startups);

    return NextResponse.json({
      profile,
      matches,
      total_startups: startups.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to run matching engine." },
      { status: 400 }
    );
  }
}
