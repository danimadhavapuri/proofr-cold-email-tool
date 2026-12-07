export type StartupSector =
  | "AI"
  | "Fintech"
  | "SaaS"
  | "DevTools"
  | "Consumer Tech"
  | "Healthtech";

export type StartupStage = "Seed" | "Series A" | "Series B" | "Growth";

export type IndianCity =
  | "Bengaluru"
  | "Mumbai"
  | "Delhi NCR"
  | "Chennai"
  | "Hyderabad";

export interface StartupFounder {
  id: string;
  company_name: string;
  sector: StartupSector;
  stage: StartupStage;
  hq_city: IndianCity;
  website: string;
  what_they_build: string;
  founder_name: string;
  founder_role: string;
  founder_bio: string;
  founder_education: string[];
  founder_past_companies: string[];
  founder_interests: string[];
  tags: string[];
  public_email_pattern: string;
  source_note: string;
}

export interface CandidateProfile {
  name: string;
  email: string;
  headline: string;
  education: string[];
  past_companies: string[];
  skills: string[];
  interests: string[];
  target_roles: string[];
  achievements: string[];
  raw_text?: string;
  updated_at?: string;
}

export interface MatchBreakdown {
  skills_score: number;
  interests_score: number;
  background_score: number;
  semantic_tfidf_score: number;
  role_alignment_score: number;
}

export interface FounderMatch {
  startup: StartupFounder;
  score: number; // 0 - 99
  reasons: string[];
  shared_skills: string[];
  shared_interests: string[];
  shared_background: string[];
  breakdown: MatchBreakdown;
}

export type EmailAngle = "builder" | "shared_background" | "short_direct";

export interface GeneratedEmail {
  subject: string;
  body: string;
  angle: EmailAngle;
  word_count: number;
  grounded_points: string[];
}

export type OutreachStatus =
  | "Drafted"
  | "Test Sent"
  | "Replied"
  | "Interview Scheduled"
  | "Follow-up";

export interface OutreachRecord {
  id: string;
  startup_id: string;
  company_name: string;
  founder_name: string;
  founder_role: string;
  sector: StartupSector;
  hq_city: IndianCity;
  match_score: number;
  angle: EmailAngle;
  subject: string;
  body: string;
  test_recipient: string;
  delivery_mode: "ethereal_smtp" | "simulated_smtp" | "draft";
  preview_url?: string;
  message_id?: string;
  status: OutreachStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}
