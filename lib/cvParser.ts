import type { CandidateProfile } from "./types";

const SKILL_ALIASES: Array<{ canonical: string; patterns: RegExp[] }> = [
  { canonical: "TypeScript", patterns: [/\btypescript\b/i, /\bts\b/i] },
  { canonical: "JavaScript", patterns: [/\bjavascript\b/i, /\bjs\b/i] },
  { canonical: "Next.js", patterns: [/\bnext\.?js\b/i] },
  { canonical: "React", patterns: [/\breact(?:\.js)?\b/i] },
  { canonical: "React Native", patterns: [/\breact\s*native\b/i] },
  { canonical: "Node.js", patterns: [/\bnode(?:\.js)?\b/i] },
  { canonical: "Python", patterns: [/\bpython\b/i] },
  { canonical: "Go", patterns: [/\bgolang\b/i, /\bgo\b(?=\s|,|\/|$)/] },
  { canonical: "Java", patterns: [/\bjava\b(?!script)/i] },
  { canonical: "Rust", patterns: [/\brust\b/i] },
  { canonical: "Spring Boot", patterns: [/\bspring\s*boot\b/i] },
  { canonical: "FastAPI", patterns: [/\bfastapi\b/i] },
  { canonical: "PostgreSQL", patterns: [/\bpostgres(?:ql)?\b/i] },
  { canonical: "MySQL", patterns: [/\bmysql\b/i] },
  { canonical: "MongoDB", patterns: [/\bmongodb\b/i, /\bmongo\b/i] },
  { canonical: "Redis", patterns: [/\bredis\b/i] },
  { canonical: "GraphQL", patterns: [/\bgraphql\b/i] },
  { canonical: "REST APIs", patterns: [/\brest(?:\s*apis?)?\b/i, /\bapis?\b/i] },
  { canonical: "Tailwind CSS", patterns: [/\btailwind(?:\s*css)?\b/i] },
  { canonical: "Docker", patterns: [/\bdocker\b/i] },
  { canonical: "Kubernetes", patterns: [/\bkubernetes\b/i, /\bk8s\b/i] },
  { canonical: "AWS", patterns: [/\baws\b/i, /\bamazon web services\b/i] },
  { canonical: "Kafka", patterns: [/\bkafka\b/i] },
  { canonical: "LLMs", patterns: [/\bllms?\b/i, /\blarge language models?\b/i] },
  { canonical: "RAG", patterns: [/\brag\b/i, /\bretrieval[- ]augmented\b/i] },
  { canonical: "AI Agents", patterns: [/\bai\s*agents?\b/i, /\bagentic\b/i, /\btool[- ]calling\b/i] },
  { canonical: "PyTorch", patterns: [/\bpytorch\b/i] },
  { canonical: "Machine Learning", patterns: [/\bmachine learning\b/i, /\bml\b/i] },
  { canonical: "NLP", patterns: [/\bnlp\b/i, /\bnatural language processing\b/i] },
  { canonical: "Vector Databases", patterns: [/\bvector\s*(?:db|databases?)\b/i, /\bpinecone\b/i, /\bpgvector\b/i, /\bqdrant\b/i] },
  { canonical: "Distributed Systems", patterns: [/\bdistributed systems?\b/i] },
  { canonical: "Microservices", patterns: [/\bmicroservices?\b/i] },
  { canonical: "CI/CD", patterns: [/\bci\/cd\b/i, /\bgithub actions\b/i] },
  { canonical: "Playwright", patterns: [/\bplaywright\b/i] },
  { canonical: "Selenium", patterns: [/\bselenium\b/i] },
  { canonical: "SQL", patterns: [/\bsql\b/i] },
  { canonical: "Git", patterns: [/\bgit\b/i] },
  { canonical: "WebSockets", patterns: [/\bwebsockets?\b/i] },
];

const INTEREST_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: "AI Agents", pattern: /\bai\s*agents?\b|\bagentic\b|\bautonomous\b/i },
  { label: "Developer Tools", pattern: /\bdev\s*tools?\b|\bdeveloper\s*(?:tools?|experience|platforms?|workflows?)\b|\bsdk\b/i },
  { label: "B2B SaaS", pattern: /\bb2b\b|\bsaas\b|\benterprise\b/i },
  { label: "Fintech Infrastructure", pattern: /\bfintech\b|\bpayments?\b|\bupi\b|\bbanking\b|\bcredit\b/i },
  { label: "Workflow Automation", pattern: /\bworkflow\s*automation\b|\bautomation\b|\bautomating\b/i },
  { label: "Consumer AI", pattern: /\bconsumer\s*ai\b|\bconsumer\s*tech\b|\bconsumer\s*products?\b/i },
  { label: "Open Source", pattern: /\bopen[- ]source\b|\bgithub\b/i },
  { label: "AI Infrastructure", pattern: /\bai\s*infra(?:structure)?\b|\bmlops\b|\binference\b|\bgpu\b/i },
  { label: "Foundation Models", pattern: /\bfoundation\s*models?\b|\bfine[- ]tuning\b|\bindic\b|\bspeech\b/i },
  { label: "Product-Led Growth", pattern: /\bproduct[- ]led\b|\bplg\b|\bgrowth\b/i },
  { label: "Healthtech", pattern: /\bhealth\s*tech\b|\bhealthcare\b|\bbiomarker\b|\bdiagnostics\b/i },
  { label: "HR Tech & Hiring", pattern: /\bhiring\b|\bcareer[- ]tech\b|\brecruiting\b|\bhr\s*tech\b/i },
  { label: "Data Engineering", pattern: /\bdata\s*pipelines?\b|\banalytics\b|\btelemetry\b/i },
  { label: "UI/UX Craft", pattern: /\bui\/ux\b|\bdesign\s*systems?\b|\bfrontend\b/i },
];

const ROLE_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: "Founding Engineer", pattern: /\bfounding\s*(?:engineer|full[- ]stack|developer)\b/i },
  { label: "Full-Stack Engineer", pattern: /\bfull[- ]?stack\b/i },
  { label: "AI Product Engineer", pattern: /\bai\s*(?:engineer|product|builder|developer)\b/i },
  { label: "Backend Engineer", pattern: /\bbackend\b/i },
  { label: "Frontend Engineer", pattern: /\bfrontend\b/i },
  { label: "Product Engineer", pattern: /\bproduct\s*engineer\b/i },
  { label: "Software Engineering Intern", pattern: /\bintern(?:ship)?\b/i },
];

function uniqueClean(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const trimmed = item.replace(/\s+/g, " ").trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(trimmed);
    }
  }
  return out;
}

function extractSectionLines(text: string, sectionRegex: RegExp): string[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const results: string[] = [];
  let capturing = false;
  const anyHeading =
    /^(education|experience|work\s*experience|internships?|projects?|skills|technical\s*skills|interests|achievements|publications|summary|about|certifications?)\b[:\s-]*$/i;

  for (const line of lines) {
    if (!line) {
      if (capturing && results.length > 0) {
        // allow single blank lines inside sections
        continue;
      }
      continue;
    }
    const cleanHeader = line.replace(/[:\-|]+$/g, "").trim();
    if (sectionRegex.test(cleanHeader)) {
      capturing = true;
      continue;
    }
    if (capturing && anyHeading.test(cleanHeader) && cleanHeader.length < 40) {
      capturing = false;
      continue;
    }
    if (capturing) {
      const cleaned = line.replace(/^[•\-*▪◦]+\s*/, "").trim();
      if (cleaned.length >= 4 && cleaned.length <= 180) {
        results.push(cleaned);
      }
    }
  }
  return results;
}

export function parseResumeText(rawText: string): CandidateProfile {
  const trimmed = rawText.trim();

  // JSON resume / structured payload fallback
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as Partial<CandidateProfile>;
      if (parsed && (parsed.name || parsed.skills || parsed.education)) {
        return {
          name: parsed.name || "Candidate",
          email: parsed.email || "",
          headline: parsed.headline || "Full-Stack & AI Builder",
          education: uniqueClean(Array.isArray(parsed.education) ? parsed.education : []),
          past_companies: uniqueClean(Array.isArray(parsed.past_companies) ? parsed.past_companies : []),
          skills: uniqueClean(Array.isArray(parsed.skills) ? parsed.skills : []),
          interests: uniqueClean(Array.isArray(parsed.interests) ? parsed.interests : []),
          target_roles: uniqueClean(
            Array.isArray(parsed.target_roles) && parsed.target_roles.length > 0
              ? parsed.target_roles
              : ["Founding Full-Stack Engineer", "Software Engineering Intern"]
          ),
          achievements: uniqueClean(Array.isArray(parsed.achievements) ? parsed.achievements : []),
          raw_text: trimmed,
          updated_at: new Date().toISOString(),
        };
      }
    } catch {
      // Fall through to plain-text parsing
    }
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Email extraction
  const emailMatch = trimmed.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const email = emailMatch ? emailMatch[0] : "";

  // Name extraction: first short clean non-contact line
  let name = "Candidate";
  for (const line of lines.slice(0, 6)) {
    if (
      !/@|http|linkedin|github|phone|\+?\d{8,}/i.test(line) &&
      line.length >= 3 &&
      line.length <= 48 &&
      !/^(resume|curriculum vitae|cv)$/i.test(line)
    ) {
      name = line.replace(/[|•].*$/, "").trim();
      break;
    }
  }

  // Education extraction
  const eduSection = extractSectionLines(trimmed, /^(education|academics?)$/i);
  const eduInline = lines.filter((l) =>
    /\b(iit|nit|iiit|bits|stanford|mit|university|college|institute|b\.?tech|m\.?tech|b\.?e\.?|b\.?sc|mba|computer science)\b/i.test(
      l
    ) && l.length <= 140
  );
  const education = uniqueClean([...eduSection, ...eduInline]).slice(0, 4);

  // Experience & Projects extraction
  const expSection = extractSectionLines(
    trimmed,
    /^(experience|work\s*experience|internships?|employment|projects?)$/i
  );
  const expInline = lines.filter(
    (l) =>
      /(?:@|intern\b|engineer\b|developer\b|founder\b|co-founder\b|built\b|shipped\b|contributor\b)/i.test(
        l
      ) &&
      l.length >= 10 &&
      l.length <= 140
  );
  const past_companies = uniqueClean([...expSection, ...expInline]).slice(0, 6);

  // Skills extraction
  const extractedSkills: string[] = [];
  for (const { canonical, patterns } of SKILL_ALIASES) {
    if (patterns.some((p) => p.test(trimmed))) {
      extractedSkills.push(canonical);
    }
  }
  const skillsSection = extractSectionLines(
    trimmed,
    /^(skills|technical\s*skills|tech\s*stack|tools?)$/i
  );
  if (extractedSkills.length < 4 && skillsSection.length > 0) {
    const tokens = skillsSection
      .join(",")
      .split(/[,|•/]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2 && s.length <= 32);
    extractedSkills.push(...tokens);
  }
  const skills = uniqueClean(extractedSkills).slice(0, 18);

  // Interests extraction
  const extractedInterests: string[] = [];
  for (const { label, pattern } of INTEREST_PATTERNS) {
    if (pattern.test(trimmed)) {
      extractedInterests.push(label);
    }
  }
  const interestSection = extractSectionLines(trimmed, /^(interests|focus\s*areas|domains?)$/i);
  if (interestSection.length > 0) {
    const tokens = interestSection
      .join(",")
      .split(/[,|•/]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 3 && s.length <= 40);
    extractedInterests.push(...tokens);
  }
  const interests = uniqueClean(extractedInterests).slice(0, 10);

  // Target roles
  const target_roles = uniqueClean(
    ROLE_PATTERNS.filter((r) => r.pattern.test(trimmed)).map((r) => r.label)
  );
  if (target_roles.length === 0) {
    target_roles.push("Founding Full-Stack Engineer", "Software Engineering Intern");
  }

  // Achievements / metrics
  const achievements = uniqueClean(
    lines.filter(
      (l) =>
        /(?:\d+%|\d+\+|\d+k\b|users|stars|latency|shipped|launched|won|finalist|top\s*\d+)/i.test(
          l
        ) &&
        l.length >= 15 &&
        l.length <= 160
    )
  ).slice(0, 4);

  // Headline
  const topSkills = skills.slice(0, 4).join(", ");
  const headline = topSkills
    ? `${target_roles[0]} (${topSkills})`
    : "Full-Stack & Product Builder";

  return {
    name,
    email,
    headline,
    education,
    past_companies,
    skills,
    interests,
    target_roles,
    achievements,
    raw_text: trimmed,
    updated_at: new Date().toISOString(),
  };
}
