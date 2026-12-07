import type {
  CandidateProfile,
  FounderMatch,
  StartupFounder,
} from "./types";

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "their", "your",
  "have", "has", "was", "were", "are", "been", "being", "who", "what", "where",
  "when", "how", "will", "can", "all", "over", "more", "than", "using", "built",
  "building", "company", "startup", "team", "work", "indian", "india", "platform",
]);

function normalizeToken(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+.#/\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text: string): string[] {
  return normalizeToken(text)
    .split(/[\s,/|]+/)
    .map((t) => t.replace(/^\.+|\.+$/g, ""))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function tokenMatch(a: string, b: string): boolean {
  const na = normalizeToken(a);
  const nb = normalizeToken(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  if (na.length >= 4 && nb.includes(na)) return true;
  if (nb.length >= 4 && na.includes(nb)) return true;
  const ta = new Set(tokenize(na));
  const tb = tokenize(nb);
  const overlap = tb.filter((t) => ta.has(t));
  return overlap.length >= 2 || (overlap.length === 1 && (ta.size === 1 || tb.length === 1));
}

function computeTfIdfCosine(docA: string, corpus: string[]): number[] {
  const docs = [docA, ...corpus].map(tokenize);
  const docCount = docs.length;
  const df = new Map<string, number>();

  for (const tokens of docs) {
    const unique = new Set(tokens);
    for (const token of unique) {
      df.set(token, (df.get(token) ?? 0) + 1);
    }
  }

  const vectorize = (tokens: string[]): Map<string, number> => {
    const tf = new Map<string, number>();
    for (const t of tokens) {
      tf.set(t, (tf.get(t) ?? 0) + 1);
    }
    const vec = new Map<string, number>();
    for (const [t, count] of tf.entries()) {
      const idf = Math.log((docCount + 1) / ((df.get(t) ?? 0) + 1)) + 1;
      vec.set(t, (count / Math.max(tokens.length, 1)) * idf);
    }
    return vec;
  };

  const vecA = vectorize(docs[0]);
  const normA = Math.sqrt(Array.from(vecA.values()).reduce((s, v) => s + v * v, 0)) || 1;

  return docs.slice(1).map((tokens) => {
    const vecB = vectorize(tokens);
    let dot = 0;
    for (const [t, valA] of vecA.entries()) {
      const valB = vecB.get(t);
      if (valB) dot += valA * valB;
    }
    const normB = Math.sqrt(Array.from(vecB.values()).reduce((s, v) => s + v * v, 0)) || 1;
    return dot / (normA * normB);
  });
}

function extractPedigreeSignals(items: string[]): string[] {
  const signals: string[] = [];
  const joined = items.join(" | ");
  const patterns: Array<{ label: string; regex: RegExp }> = [
    { label: "IIT Bombay", regex: /\biit\s*bombay\b/i },
    { label: "IIT Delhi", regex: /\biit\s*delhi\b/i },
    { label: "IIT Madras", regex: /\biit\s*madras\b/i },
    { label: "IIT Roorkee", regex: /\biit\s*roorkee\b/i },
    { label: "BITS Pilani", regex: /\bbits\s*pilani\b/i },
    { label: "NIT", regex: /\bnit\b/i },
    { label: "IIT Ecosystem", regex: /\biit\b/i },
    { label: "Computer Science", regex: /\bcomputer science\b|\bcse\b/i },
    { label: "Y Combinator / Accelerator", regex: /\by\s*combinator\b|\byc\b/i },
    { label: "Open Source", regex: /\bopen[- ]source\b|\bgithub\b/i },
    { label: "Postman / API Ecosystem", regex: /\bpostman\b|\bapi\b/i },
    { label: "Freshworks / SaaS DNA", regex: /\bfreshworks\b|\bzoho\b|\bsaas\b/i },
    { label: "Flipkart / Consumer Scale", regex: /\bflipkart\b|\bzomato\b|\bconsumer\b/i },
  ];
  for (const p of patterns) {
    if (p.regex.test(joined)) signals.push(p.label);
  }
  return signals;
}

export function rankFounders(
  profile: CandidateProfile,
  startups: StartupFounder[]
): FounderMatch[] {
  const candidateDoc = [
    profile.headline,
    profile.education.join(" "),
    profile.past_companies.join(" "),
    profile.skills.join(" "),
    profile.interests.join(" "),
    profile.target_roles.join(" "),
    profile.achievements.join(" "),
  ].join(" ");

  const startupDocs = startups.map((s) =>
    [
      s.company_name,
      s.sector,
      s.stage,
      s.what_they_build,
      s.founder_bio,
      s.founder_education.join(" "),
      s.founder_past_companies.join(" "),
      s.founder_interests.join(" "),
      s.tags.join(" "),
    ].join(" ")
  );

  const cosines = computeTfIdfCosine(candidateDoc, startupDocs);
  const candidatePedigree = extractPedigreeSignals([
    ...profile.education,
    ...profile.past_companies,
  ]);

  const matches: FounderMatch[] = startups.map((startup, idx) => {
    // 1. Skills overlap (0 - 1)
    const shared_skills: string[] = [];
    for (const tag of startup.tags) {
      if (profile.skills.some((sk) => tokenMatch(sk, tag))) {
        shared_skills.push(tag);
      }
    }
    const skillsDenominator = Math.max(Math.min(startup.tags.length, 6), 3);
    const skills_score = Math.min(1, shared_skills.length / skillsDenominator);

    // 2. Interests & sector alignment (0 - 1)
    const shared_interests: string[] = [];
    for (const fi of startup.founder_interests) {
      if (
        profile.interests.some((ci) => tokenMatch(ci, fi)) ||
        profile.skills.some((sk) => tokenMatch(sk, fi))
      ) {
        shared_interests.push(fi);
      }
    }
    if (
      profile.interests.some((ci) => tokenMatch(ci, startup.sector)) &&
      !shared_interests.some((s) => tokenMatch(s, startup.sector))
    ) {
      shared_interests.push(startup.sector);
    }
    const interestsDenominator = Math.max(Math.min(startup.founder_interests.length, 4), 2);
    const interests_score = Math.min(1, shared_interests.length / interestsDenominator);

    // 3. Background & pedigree overlap (0 - 1)
    const shared_background: string[] = [];
    for (const fe of startup.founder_education) {
      if (profile.education.some((ce) => tokenMatch(ce, fe))) {
        shared_background.push(`Education: ${fe}`);
      }
    }
    for (const fc of startup.founder_past_companies) {
      if (profile.past_companies.some((cc) => tokenMatch(cc, fc))) {
        shared_background.push(`Experience: ${fc}`);
      }
    }
    const founderPedigree = extractPedigreeSignals([
      ...startup.founder_education,
      ...startup.founder_past_companies,
      startup.founder_bio,
    ]);
    for (const sig of candidatePedigree) {
      if (founderPedigree.includes(sig) && !shared_background.some((b) => b.includes(sig))) {
        shared_background.push(sig);
      }
    }
    const background_score = Math.min(1, shared_background.length / 2);

    // 4. TF-IDF semantic similarity normalized cleanly
    const rawCosine = cosines[idx] ?? 0;
    const semantic_tfidf_score = Math.min(1, rawCosine * 3.1);

    // 5. Role & stage alignment
    const roleText = profile.target_roles.join(" ").toLowerCase();
    const isFoundingOrFullStack =
      roleText.includes("founding") ||
      roleText.includes("full-stack") ||
      roleText.includes("ai") ||
      roleText.includes("intern");
    const stageBoost =
      startup.stage === "Seed" || startup.stage === "Series A" ? 1 : 0.78;
    const role_alignment_score = isFoundingOrFullStack ? stageBoost : 0.6;

    // Weighted composite score scaled to 42 - 98
    const weighted =
      skills_score * 0.36 +
      interests_score * 0.24 +
      background_score * 0.14 +
      semantic_tfidf_score * 0.18 +
      role_alignment_score * 0.08;

    const score = Math.max(42, Math.min(98, Math.round(38 + weighted * 60)));

    // Grounded, transparent "Why Relevant to You" highlight pills
    const reasons: string[] = [];
    if (shared_skills.length > 0) {
      reasons.push(`Matches your ${shared_skills.slice(0, 3).join(" + ")} stack`);
    }
    if (shared_interests.length > 0) {
      reasons.push(`Shared focus in ${shared_interests.slice(0, 2).join(" & ")}`);
    }
    if (shared_background.length > 0) {
      reasons.push(`Shared background: ${shared_background[0]}`);
    }
    if (reasons.length < 2) {
      reasons.push(
        `${startup.stage} ${startup.sector} team in ${startup.hq_city} aligned with ${
          profile.target_roles[0] || "your target role"
        }`
      );
    }

    return {
      startup,
      score,
      reasons: reasons.slice(0, 3),
      shared_skills,
      shared_interests,
      shared_background,
      breakdown: {
        skills_score: Math.round(skills_score * 100),
        interests_score: Math.round(interests_score * 100),
        background_score: Math.round(background_score * 100),
        semantic_tfidf_score: Math.round(semantic_tfidf_score * 100),
        role_alignment_score: Math.round(role_alignment_score * 100),
      },
    };
  });

  return matches.sort((a, b) => b.score - a.score);
}
