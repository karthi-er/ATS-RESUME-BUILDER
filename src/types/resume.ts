export type SectionKey =
  | 'summary'
  | 'experience'
  | 'skills'
  | 'education'
  | 'projects'
  | 'certifications';

export interface SectionConfigItem {
  id: SectionKey;
  visible: boolean;
  customTitle: string;
}

export interface ContactInfo {
  fullName: string;
  targetTitle: string;
  email: string;
  phone: string;
  location: string; // City, State only
  linkedinUrl: string;
  portfolioUrl: string;
}

export interface BulletItem {
  id: string;
  text: string;
}

export interface WorkExperienceItem {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  startDate: string; // MM/YYYY
  endDate: string; // MM/YYYY
  current: boolean;
  bullets: BulletItem[];
}

export interface SkillCategory {
  id: string;
  name: string; // e.g., Technical Skills, Tools & Software, Languages, Soft Skills
  items: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  major: string;
  institution: string;
  location: string;
  graduationDate: string; // MM/YYYY
  gpa?: string;
  coursework?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string; // Right-aligned tag/role e.g. "Academic Research Study · ANSYS Fluent"
  date?: string; // Optional timeline e.g. "08/2024 - 12/2024"
  techStack: string;
  link: string;
  description?: string; // Concise 1-2 line project overview paragraph
  focus?: string; // Pipe-separated focus areas e.g. "Forced Convection | Thermal Conductivity"
  bullets: BulletItem[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string; // MM/YYYY
  credentialIdOrUrl: string;
}

export interface ResumeData {
  contact: ContactInfo;
  summary: string;
  experience: WorkExperienceItem[];
  skills: SkillCategory[];
  education: EducationItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  internshipScope?: string;
  sections: SectionConfigItem[];
}

export type TemplateId =
  | 'executive-projects'
  | 'classic-executive'
  | 'modern-tech'
  | 'minimalist-academic'
  | 'compact-professional';

export type ATSFontFamily =
  | 'Inter'
  | 'Roboto'
  | 'Arial'
  | 'Calibri'
  | 'Georgia'
  | 'Times New Roman';

export type PaperSize = 'letter' | 'a4';

export interface ResumeSettings {
  template: TemplateId;
  fontFamily: ATSFontFamily;
  bodyFontSize: 10 | 10.5 | 11 | 11.5 | 12;
  headingFontSize: 14 | 15 | 16 | 17 | 18;
  lineHeight: 1.25 | 1.35 | 1.45 | 1.55;
  marginInches: 0.5 | 0.6 | 0.75 | 0.85 | 1.0;
  paperSize: PaperSize;
}

export interface KeywordItem {
  keyword: string;
  category: 'hard_skill' | 'soft_skill' | 'role_title' | 'tool';
  suggestedSkillGroup: string;
}

export interface AuditCheckItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface ReadabilityFlag {
  id: string;
  section: 'summary' | 'experience' | 'projects';
  entryLabel: string;
  bulletId?: string;
  text: string;
  issues: ('passive_voice' | 'missing_metric' | 'weak_verb' | 'first_person')[];
  suggestion: string;
}

export interface ATSAnalysisResult {
  overallScore: number;
  keywordScore: number;
  formattingScore: number;
  impactScore: number;
  hasJobDescription: boolean;
  matchedKeywords: KeywordItem[];
  missingKeywords: KeywordItem[];
  formattingAudit: AuditCheckItem[];
  readabilityFlags: ReadabilityFlag[];
  headerWarnings: { sectionId: SectionKey; customTitle: string; standardTitle: string }[];
  estimatedPages: number;
  wordCount: number;
}
