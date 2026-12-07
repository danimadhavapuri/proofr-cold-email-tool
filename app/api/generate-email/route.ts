import { NextRequest, NextResponse } from "next/server";
import { generatePersonalizedEmail } from "@/lib/emailGenerator";
import { rankFounders } from "@/lib/matcher";
import { getStartups, getStoredProfile } from "@/lib/store";
import type { CandidateProfile, EmailAngle } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      startupId?: string;
      angle?: EmailAngle;
      profile?: CandidateProfile;
    };

    if (!body.startupId) {
      return NextResponse.json(
        { error: "startupId is required." },
        { status: 400 }
      );
    }

    const profile = body.profile ?? (await getStoredProfile());
    const startups = getStartups();
    const matches = rankFounders(profile, startups);
    const match = matches.find((m) => m.startup.id === body.startupId);

    if (!match) {
      return NextResponse.json(
        { error: `Startup '${body.startupId}' not found.` },
        { status: 404 }
      );
    }

    const email = generatePersonalizedEmail(
      profile,
      match,
      body.angle ?? "builder"
    );

    return NextResponse.json({ email, match });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate personalized email." },
      { status: 400 }
    );
  }
}
