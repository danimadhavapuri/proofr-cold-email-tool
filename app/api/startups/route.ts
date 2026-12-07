import { NextRequest, NextResponse } from "next/server";
import { getStartups } from "@/lib/store";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const sector = searchParams.get("sector")?.trim();
  const stage = searchParams.get("stage")?.trim();
  const city = searchParams.get("city")?.trim();
  const q = searchParams.get("q")?.trim().toLowerCase();

  let list = getStartups();

  if (sector && sector !== "All") {
    list = list.filter((s) => s.sector === sector);
  }
  if (stage && stage !== "All") {
    list = list.filter((s) => s.stage === stage);
  }
  if (city && city !== "All") {
    list = list.filter((s) => s.hq_city === city);
  }
  if (q) {
    list = list.filter((s) =>
      [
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
        .includes(q)
    );
  }

  return NextResponse.json({
    startups: list,
    total: list.length,
  });
}
