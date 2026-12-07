import type {
  CandidateProfile,
  EmailAngle,
  FounderMatch,
  GeneratedEmail,
} from "./types";

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || "there";
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function shortCompanyLine(pastCompanies: string[]): string {
  if (pastCompanies.length === 0) return "shipping full-stack AI products";
  const first = pastCompanies[0].replace(/^.*?@\s*/, "").trim();
  return pastCompanies[0].includes("@")
    ? `my work at ${first}`
    : `building ${first.slice(0, 60)}`;
}

export function generatePersonalizedEmail(
  profile: CandidateProfile,
  match: FounderMatch,
  angle: EmailAngle = "builder"
): GeneratedEmail {
  const { startup, shared_skills, shared_interests, shared_background } = match;
  const founderFirst = firstName(startup.founder_name);
  const candidateName = profile.name || "Aarav";
  const targetRole = profile.target_roles[0] || "Founding Full-Stack / AI Intern";

  const stackHighlight =
    shared_skills.length > 0
      ? shared_skills.slice(0, 3).join(", ")
      : profile.skills.slice(0, 3).join(", ") || "TypeScript, Next.js, Python";

  const interestHighlight =
    shared_interests[0] || startup.founder_interests[0] || startup.sector;

  const proofPoint =
    profile.achievements[0] ||
    shortCompanyLine(profile.past_companies);

  const eduHighlight = profile.education[0]
    ? profile.education[0].split("—")[0].split("(")[0].trim()
    : "";

  const grounded_points: string[] = [
    `Company context: ${startup.company_name} (${startup.sector}, ${startup.stage}, ${startup.hq_city})`,
    `Shared stack: ${stackHighlight}`,
  ];
  if (shared_interests.length > 0) {
    grounded_points.push(`Shared domain interest: ${shared_interests.join(", ")}`);
  }
  if (shared_background.length > 0) {
    grounded_points.push(`Shared background: ${shared_background[0]}`);
  }

  let subject = "";
  let body = "";

  if (angle === "builder") {
    subject = `${targetRole} — ${stackHighlight.split(",")[0].trim()} & ${startup.company_name}`;
    body = [
      `Hi ${founderFirst},`,
      ``,
      `I've been following what you're building at ${startup.company_name} around ${startup.what_they_build.charAt(0).toLowerCase() + startup.what_they_build.slice(1).replace(/\.$/, "")}.`,
      ``,
      `I'm a ${profile.headline.split("(")[0].trim()} (${eduHighlight || "CS"}) working heavily with ${stackHighlight}. Recently, I ${proofPoint.charAt(0).toLowerCase() + proofPoint.slice(1).replace(/\.$/, "")}.`,
      ``,
      `Given ${startup.company_name}'s focus on ${interestHighlight}, I'd love to contribute on a ${targetRole} track—shipping product end-to-end without heavy handholding.`,
      ``,
      `Open to a quick 10-minute chat this week? Happy to share a live demo or GitHub repo.`,
      ``,
      `Best,`,
      `${candidateName}`,
    ].join("\n");
  } else if (angle === "shared_background") {
    const bgLine =
      shared_background.length > 0
        ? `Notice we share roots in ${shared_background[0].replace(/^(Education|Experience):\s*/, "")} and a strong focus on ${interestHighlight}.`
        : `Your transition from ${startup.founder_past_companies[0] || startup.founder_education[0] || "deep engineering"} to building ${startup.company_name} really resonated with me.`;

    subject = `Quick note from a fellow ${interestHighlight} builder (${candidateName})`;
    body = [
      `Hi ${founderFirst},`,
      ``,
      `${bgLine}`,
      ``,
      `I'm currently exploring ${targetRole} roles in ${startup.hq_city} / remote. My background spans ${stackHighlight}, and most recently ${proofPoint.charAt(0).toLowerCase() + proofPoint.slice(1).replace(/\.$/, "")}.`,
      ``,
      `I dug into ${startup.company_name}'s product and would love to help ship core ${startup.sector} features right alongside your engineering team.`,
      ``,
      `Could I send over 2 concrete product ideas or jump on a brief call?`,
      ``,
      `Thanks,`,
      `${candidateName}`,
    ].join("\n");
  } else {
    // short_direct
    subject = `Helping ${startup.company_name} ship faster (${stackHighlight.split(",")[0].trim()})`;
    body = [
      `Hi ${founderFirst},`,
      ``,
      `Big fan of ${startup.company_name}'s work in ${interestHighlight}. I build with ${stackHighlight} and recently ${proofPoint.charAt(0).toLowerCase() + proofPoint.slice(1).replace(/\.$/, "")}.`,
      ``,
      `If you're open to a high-ownership ${targetRole} who ships fast from day one, I'd love to share my work and talk for 10 mins.`,
      ``,
      `Best,`,
      `${candidateName}`,
    ].join("\n");
  }

  return {
    subject,
    body,
    angle,
    word_count: wordCount(body),
    grounded_points,
  };
}
