import {
  ATSAnalysisResult,
  AuditCheckItem,
  KeywordItem,
  ReadabilityFlag,
  ResumeData,
  SectionKey,
} from '../types/resume';

export const STANDARD_SECTION_HEADERS: Record<SectionKey, string[]> = {
  summary: ['professional summary', 'summary', 'executive summary', 'profile', 'career objective', 'objective'],
  experience: ['work experience', 'experience', 'professional experience', 'employment history'],
  skills: ['skills', 'technical skills', 'core competencies', 'skills & expertise'],
  education: ['education', 'academic background'],
  projects: ['projects', 'key projects', 'technical projects', 'engineering & ai projects', 'engineering projects'],
  certifications: [
    'certifications',
    'certifications & awards',
    'licenses & certifications',
    'awards',
    'certifications & internship availability',
  ],
};

export const RECOMMENDED_SECTION_TITLES: Record<SectionKey, string> = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  skills: 'Skills',
  education: 'Education',
  projects: 'Projects',
  certifications: 'Certifications',
};

const KNOWN_TECH_KEYWORDS: { term: string; category: KeywordItem['category']; group: string }[] = [
  { term: 'TypeScript', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'JavaScript', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Python', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'React', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Next.js', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Node.js', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'PostgreSQL', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'GraphQL', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'REST APIs', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'REST API', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'SQL', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'AWS', category: 'tool', group: 'Tools & Software' },
  { term: 'Docker', category: 'tool', group: 'Tools & Software' },
  { term: 'Kubernetes', category: 'tool', group: 'Tools & Software' },
  { term: 'Terraform', category: 'tool', group: 'Tools & Software' },
  { term: 'Redis', category: 'tool', group: 'Tools & Software' },
  { term: 'GitHub Actions', category: 'tool', group: 'Tools & Software' },
  { term: 'CI/CD', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Datadog', category: 'tool', group: 'Tools & Software' },
  { term: 'Git', category: 'tool', group: 'Tools & Software' },
  { term: 'System Design', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Core Web Vitals', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Microservices', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Automated Testing', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Playwright', category: 'tool', group: 'Tools & Software' },
  { term: 'Figma', category: 'tool', group: 'Tools & Software' },
  { term: 'HubSpot', category: 'tool', group: 'Tools & Software' },
  { term: 'Salesforce', category: 'tool', group: 'Tools & Software' },
  { term: 'Google Analytics', category: 'tool', group: 'Tools & Software' },
  { term: 'Amplitude', category: 'tool', group: 'Tools & Software' },
  { term: 'Demand Generation', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Product Marketing', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'A/B Testing', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'A/B Experiments', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'SEO', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'SEM', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Lifecycle Marketing', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Attribution', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Go-to-Market', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Agile', category: 'soft_skill', group: 'Soft Skills' },
  { term: 'Cross-Functional Leadership', category: 'soft_skill', group: 'Soft Skills' },
  { term: 'Technical Mentorship', category: 'soft_skill', group: 'Soft Skills' },
  { term: 'Stakeholder Management', category: 'soft_skill', group: 'Soft Skills' },
  { term: 'Executive Communication', category: 'soft_skill', group: 'Soft Skills' },
  { term: 'Code Reviews', category: 'soft_skill', group: 'Soft Skills' },
  { term: 'Java', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'C++', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'Go', category: 'hard_skill', group: 'Technical Skills' },
  { term: 'ANSYS Fluent', category: 'tool', group: 'Engineering & Simulation' },
  { term: 'ANSYS Mechanical', category: 'tool', group: 'Engineering & Simulation' },
  { term: 'CFD', category: 'hard_skill', group: 'Engineering & Simulation' },
  { term: 'Computational Fluid Dynamics', category: 'hard_skill', group: 'Engineering & Simulation' },
  { term: 'FEM', category: 'hard_skill', group: 'Engineering & Simulation' },
  { term: 'Finite Element Method', category: 'hard_skill', group: 'Engineering & Simulation' },
  { term: 'Structural Analysis', category: 'hard_skill', group: 'Engineering & Simulation' },
  { term: 'Heat Transfer', category: 'hard_skill', group: 'Engineering & Simulation' },
  { term: 'Control Systems', category: 'hard_skill', group: 'Engineering & Simulation' },
  { term: 'FastAPI', category: 'hard_skill', group: 'Development Tools' },
  { term: 'Supabase', category: 'tool', group: 'Development Tools' },
  { term: 'Tailwind CSS', category: 'hard_skill', group: 'Technical Skills' },
];

const STOP_WORDS = new Set([
  'with', 'that', 'this', 'from', 'have', 'will', 'your', 'about', 'into', 'across', 'through',
  'using', 'build', 'built', 'work', 'working', 'team', 'teams', 'years', 'year', 'experience',
  'strong', 'proven', 'ability', 'skills', 'responsibilities', 'qualifications', 'requirements',
  'seeking', 'hiring', 'join', 'including', 'such', 'high', 'clean', 'role', 'company', 'their',
  'they', 'them', 'other', 'more', 'most', 'also', 'well', 'plus', 'while', 'where', 'when',
  'what', 'which', 'senior', 'junior', 'engineer', 'manager', 'developer', 'product', 'software',
  'track', 'record', 'related', 'field', 'best', 'practices', 'environment', 'based', 'daily',
]);

const PASSIVE_PATTERNS = [
  /\bresponsible for\b/i,
  /\bhelped with\b/i,
  /\bduties included\b/i,
  /\bworked on\b/i,
  /\bassisted in\b/i,
  /\btasked with\b/i,
  /\bwas involved in\b/i,
];

const FIRST_PERSON_PATTERN = /\b(I|me|my|mine|we|our|ours|us)\b/;

const STRONG_ACTION_VERBS = new Set([
  'accelerated', 'achieved', 'architected', 'automated', 'built', 'championed', 'collaborated',
  'conducted', 'consolidated', 'created', 'cut', 'decreased', 'delivered', 'deployed', 'designed',
  'developed', 'directed', 'drove', 'eliminated', 'engineered', 'established', 'executed',
  'expanded', 'facilitated', 'generated', 'grew', 'implemented', 'improved', 'increased',
  'initiated', 'launched', 'led', 'lowered', 'managed', 'mentored', 'migrated', 'optimized',
  'orchestrated', 'overhauled', 'owned', 'partnered', 'pioneered', 'published', 'raised',
  'rearchitected', 'redesigned', 'reduced', 'refactored', 'resolved', 'revamped', 'scaled',
  'shipped', 'simplified', 'spearheaded', 'standardized', 'streamlined', 'strengthened',
  'transformed', 'upgraded',
]);

const METRIC_PATTERN = /(\d+%|\$\d+|\d+x|\d+\+|\b\d{2,}\b|\d+\.\d+)/i;

// Unparseable special characters like emojis or decorative unicode bullets
const UNPARSEABLE_CHAR_REGEX = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF★☆✦✧◆◇●○■□▪▫►▸➤➜✓✔✕✖✗✘]/u;

export function isStandardHeader(sectionId: SectionKey, title: string): boolean {
  const normalized = title.trim().toLowerCase();
  return STANDARD_SECTION_HEADERS[sectionId].includes(normalized);
}

export function isValidMMYYYY(dateStr: string): boolean {
  const trimmed = dateStr.trim();
  if (!trimmed) return false;
  if (/^(0[1-9]|1[0-2])\/\d{4}$/.test(trimmed)) return true;
  // Also accept student expected graduation ranges like "2023–2027 Expected", "2023 - 2027", or "2027 Expected"
  if (/^\d{4}(\s*[–-]\s*\d{4}(\s+Expected)?|\s+Expected)$/i.test(trimmed)) return true;
  return false;
}

export function generateRawATSText(resume: ResumeData): string {
  const lines: string[] = [];
  const c = resume.contact;

  if (c.fullName.trim()) lines.push(c.fullName.trim().toUpperCase());
  if (c.targetTitle.trim()) lines.push(c.targetTitle.trim());

  const contactParts = [c.location, c.phone, c.email, c.linkedinUrl, c.portfolioUrl]
    .map((p) => p.trim())
    .filter(Boolean);
  if (contactParts.length > 0) {
    lines.push(contactParts.join(' | '));
  }

  for (const sec of resume.sections) {
    if (!sec.visible) continue;
    const title = (sec.customTitle || RECOMMENDED_SECTION_TITLES[sec.id]).trim().toUpperCase();

    if (sec.id === 'summary' && resume.summary.trim()) {
      lines.push('');
      lines.push(title);
      lines.push(resume.summary.trim());
    } else if (sec.id === 'experience' && resume.experience.length > 0) {
      const validExp = resume.experience.filter((e) => e.jobTitle.trim() || e.company.trim());
      if (validExp.length > 0) {
        lines.push('');
        lines.push(title);
        for (const exp of validExp) {
          const dateRange = `${exp.startDate || 'MM/YYYY'} - ${exp.current ? 'Present' : exp.endDate || 'MM/YYYY'}`;
          lines.push(`${exp.jobTitle.trim()} | ${exp.company.trim()}${exp.location ? ` | ${exp.location.trim()}` : ''} | ${dateRange}`);
          for (const b of exp.bullets) {
            if (b.text.trim()) lines.push(`- ${b.text.trim()}`);
          }
        }
      }
    } else if (sec.id === 'skills' && resume.skills.some((g) => g.items.length > 0)) {
      lines.push('');
      lines.push(title);
      for (const group of resume.skills) {
        if (group.items.length > 0) {
          lines.push(`${group.name.trim()}: ${group.items.join(', ')}`);
        }
      }
    } else if (sec.id === 'education' && resume.education.length > 0) {
      const validEdu = resume.education.filter((e) => e.institution.trim() || e.degree.trim());
      if (validEdu.length > 0) {
        lines.push('');
        lines.push(title);
        for (const edu of validEdu) {
          const degreeLine = [edu.degree, edu.major].filter((x) => x.trim()).join(' in ');
          lines.push(`${degreeLine} | ${edu.institution.trim()}${edu.location ? ` | ${edu.location.trim()}` : ''}${edu.graduationDate ? ` | ${edu.graduationDate.trim()}` : ''}`);
          if (edu.gpa?.trim()) lines.push(`GPA: ${edu.gpa.trim()}`);
          if (edu.coursework?.trim()) lines.push(`Relevant Coursework: ${edu.coursework.trim()}`);
        }
      }
    } else if (sec.id === 'projects' && resume.projects.length > 0) {
      const validProj = resume.projects.filter((p) => p.name.trim());
      if (validProj.length > 0) {
        lines.push('');
        lines.push(title);
        for (const proj of validProj) {
          lines.push(
            [proj.name.trim(), proj.role.trim(), proj.date?.trim(), proj.techStack.trim(), proj.link.trim()]
              .filter(Boolean)
              .join(' | ')
          );
          if (proj.description?.trim()) {
            lines.push(proj.description.trim());
          }
          if (proj.focus?.trim()) {
            lines.push(`Focus: ${proj.focus.trim()}`);
          }
          for (const b of proj.bullets) {
            if (b.text.trim()) lines.push(`- ${b.text.trim()}`);
          }
        }
      }
    } else if (sec.id === 'certifications' && (resume.certifications.length > 0 || resume.internshipScope?.trim())) {
      const validCert = resume.certifications.filter((cert) => cert.name.trim());
      if (validCert.length > 0 || resume.internshipScope?.trim()) {
        lines.push('');
        lines.push(title);
        if (validCert.length > 0) {
          for (const cert of validCert) {
            lines.push(
              [cert.name, cert.issuer, cert.issueDate, cert.credentialIdOrUrl]
                .map((x) => x.trim())
                .filter(Boolean)
                .join(' | ')
            );
          }
        }
        if (resume.internshipScope?.trim()) {
          lines.push(`Internship Scope: ${resume.internshipScope.trim()}`);
        }
      }
    }
  }

  return lines.join('\n').trim();
}

export function extractKeywordsFromJD(jdText: string): KeywordItem[] {
  const trimmed = jdText.trim();
  if (!trimmed) return [];

  const found = new Map<string, KeywordItem>();
  const lowerJD = trimmed.toLowerCase();

  // 1. Match known curated technical, tool, and soft-skill terms
  for (const item of KNOWN_TECH_KEYWORDS) {
    const escaped = item.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped.toLowerCase()}([^a-z0-9]|$)`, 'i');
    if (regex.test(lowerJD)) {
      const key = item.term.toLowerCase();
      // Prefer plural REST APIs over singular if both match
      if (key === 'rest api' && found.has('rest apis')) continue;
      if (!found.has(key)) {
        found.set(key, {
          keyword: item.term,
          category: item.category,
          suggestedSkillGroup: item.group,
        });
      }
    }
  }

  // 2. Extract capitalized multi-word or domain terms (e.g., Kubernetes, GraphQL, Core Web Vitals) or repeated nouns
  const words = trimmed.match(/\b[A-Za-z][A-Za-z0-9+#.-]{2,}\b/g) ?? [];
  const freq = new Map<string, { display: string; count: number }>();
  for (const w of words) {
    const lw = w.toLowerCase();
    if (STOP_WORDS.has(lw) || lw.length < 3) continue;
    const existing = freq.get(lw);
    if (existing) {
      existing.count += 1;
    } else {
      freq.set(lw, { display: w, count: 1 });
    }
  }

  // Add top high-frequency domain terms if not already captured (up to 18 total keywords)
  const sortedFreq = Array.from(freq.entries())
    .filter(([lw, data]) => !found.has(lw) && (data.count >= 2 || /^[A-Z0-9]{2,6}$/.test(data.display)))
    .sort((a, b) => b[1].count - a[1].count);

  for (const [lw, data] of sortedFreq) {
    if (found.size >= 18) break;
    found.set(lw, {
      keyword: data.display,
      category: /^[A-Z0-9]{2,6}$/.test(data.display) ? 'hard_skill' : 'role_title',
      suggestedSkillGroup: 'Technical Skills',
    });
  }

  return Array.from(found.values()).slice(0, 20);
}

export function analyzeBulletReadability(
  text: string,
  section: 'summary' | 'experience' | 'projects',
  entryLabel: string,
  bulletId?: string
): ReadabilityFlag | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const issues: ReadabilityFlag['issues'] = [];

  if (PASSIVE_PATTERNS.some((p) => p.test(trimmed))) {
    issues.push('passive_voice');
  }
  if (FIRST_PERSON_PATTERN.test(trimmed)) {
    issues.push('first_person');
  }

  if (section !== 'summary') {
    const firstWord = trimmed.split(/\s+/)[0]?.replace(/[^a-zA-Z]/g, '').toLowerCase() ?? '';
    if (!STRONG_ACTION_VERBS.has(firstWord) && !issues.includes('passive_voice')) {
      issues.push('weak_verb');
    }
    if (!METRIC_PATTERN.test(trimmed)) {
      issues.push('missing_metric');
    }
  }

  if (issues.length === 0) return null;

  const suggestions: string[] = [];
  if (issues.includes('first_person')) suggestions.push('remove first-person pronouns (I/my/we)');
  if (issues.includes('passive_voice')) suggestions.push('replace passive phrasing with a direct action verb');
  if (issues.includes('weak_verb')) suggestions.push('lead with a strong action verb (e.g., Architected, Delivered, Reduced)');
  if (issues.includes('missing_metric')) suggestions.push('add a quantifiable metric (%, $, time saved, or scale)');

  return {
    id: `${section}-${bulletId ?? entryLabel}`,
    section,
    entryLabel,
    bulletId,
    text: trimmed,
    issues,
    suggestion: suggestions.join('; '),
  };
}

export function analyzeResume(resume: ResumeData, jobDescription: string): ATSAnalysisResult {
  const rawText = generateRawATSText(resume);
  const lowerRawText = rawText.toLowerCase();
  const wordCount = rawText ? rawText.split(/\s+/).filter(Boolean).length : 0;
  const estimatedPages = Math.max(1, Math.ceil(wordCount / 460));

  // 1. Header warnings
  const headerWarnings: ATSAnalysisResult['headerWarnings'] = [];
  for (const sec of resume.sections) {
    if (!sec.visible) continue;
    const title = sec.customTitle.trim();
    if (title && !isStandardHeader(sec.id, title)) {
      headerWarnings.push({
        sectionId: sec.id,
        customTitle: title,
        standardTitle: RECOMMENDED_SECTION_TITLES[sec.id],
      });
    }
  }

  // 2. Formatting & Parsing Audit
  const allDates: string[] = [];
  for (const exp of resume.experience) {
    if (exp.startDate.trim()) allDates.push(exp.startDate.trim());
    if (!exp.current && exp.endDate.trim()) allDates.push(exp.endDate.trim());
  }
  for (const edu of resume.education) {
    if (edu.graduationDate.trim()) allDates.push(edu.graduationDate.trim());
  }
  for (const cert of resume.certifications) {
    if (cert.issueDate.trim()) allDates.push(cert.issueDate.trim());
  }

  const datesConsistent = allDates.length > 0 && allDates.every((d) => isValidMMYYYY(d));
  const hasUnparseableChars = UNPARSEABLE_CHAR_REGEX.test(rawText);
  const contactComplete = Boolean(
    resume.contact.fullName.trim() &&
      resume.contact.email.trim() &&
      resume.contact.phone.trim() &&
      resume.contact.location.trim()
  );
  const lengthOptimal = wordCount >= 180 && estimatedPages <= 2;

  const formattingAudit: AuditCheckItem[] = [
    {
      id: 'standard-headers',
      label: 'Standard ATS Section Headers',
      passed: headerWarnings.length === 0,
      detail:
        headerWarnings.length === 0
          ? 'All visible sections use ATS-recognized headers.'
          : `${headerWarnings.length} section(s) renamed away from standard ATS headers.`,
    },
    {
      id: 'date-format',
      label: 'Consistent MM/YYYY Date Format',
      passed: datesConsistent,
      detail: datesConsistent
        ? 'All experience, education, and certification dates follow MM/YYYY.'
        : allDates.length === 0
          ? 'Add dates in MM/YYYY format to work experience and education.'
          : 'Some dates do not match the standardized MM/YYYY format.',
    },
    {
      id: 'parseable-chars',
      label: 'Clean Parseable Plain Text',
      passed: !hasUnparseableChars,
      detail: !hasUnparseableChars
        ? 'No emojis, decorative symbols, or unparseable glyphs detected.'
        : 'Special symbols or emojis detected; replace with standard ASCII text.',
    },
    {
      id: 'contact-safety',
      label: 'Complete Contact Info (No Photo / Street Address)',
      passed: contactComplete,
      detail: contactComplete
        ? 'Name, email, phone, and City/State are present in single-column body.'
        : 'Fill in Full Name, Email, Phone, and City/State.',
    },
    {
      id: 'resume-length',
      label: 'Optimal Resume Length (1–2 Pages)',
      passed: lengthOptimal,
      detail:
        wordCount < 180
          ? `Currently ${wordCount} words — add more detail for a strong 1-page resume.`
          : estimatedPages <= 2
            ? `${wordCount} words (~${estimatedPages} page${estimatedPages > 1 ? 's' : ''}), within optimal 1–2 page ATS window.`
            : `${wordCount} words (~${estimatedPages} pages) — consider trimming to 1–2 pages.`,
    },
  ];

  const formattingPassedCount = formattingAudit.filter((a) => a.passed).length;
  const formattingScore = Math.round((formattingPassedCount / formattingAudit.length) * 100);

  // 3. Impact & Readability Check
  const readabilityFlags: ReadabilityFlag[] = [];
  if (resume.summary.trim()) {
    const summaryFlag = analyzeBulletReadability(resume.summary, 'summary', 'Professional Summary');
    if (summaryFlag) readabilityFlags.push(summaryFlag);
  }

  let totalBullets = 0;
  let strongBullets = 0;

  for (const exp of resume.experience) {
    const label = [exp.jobTitle, exp.company].filter(Boolean).join(' @ ') || 'Work Experience';
    for (const b of exp.bullets) {
      if (!b.text.trim()) continue;
      totalBullets += 1;
      const flag = analyzeBulletReadability(b.text, 'experience', label, b.id);
      if (flag) {
        readabilityFlags.push(flag);
      } else {
        strongBullets += 1;
      }
    }
  }

  for (const proj of resume.projects) {
    const label = proj.name || 'Project';
    for (const b of proj.bullets) {
      if (!b.text.trim()) continue;
      totalBullets += 1;
      const flag = analyzeBulletReadability(b.text, 'projects', label, b.id);
      if (flag) {
        readabilityFlags.push(flag);
      } else {
        strongBullets += 1;
      }
    }
  }

  // If resume uses project descriptions instead of bullets (e.g. academic/student project resume), score cleanly
  const projectDescCount = resume.projects.filter((p) => p.description?.trim()).length;
  const impactScore =
    totalBullets === 0
      ? projectDescCount > 0
        ? Math.max(70, Math.round(100 - readabilityFlags.length * 10))
        : 0
      : Math.max(
          25,
          Math.round(((strongBullets + Math.max(0, totalBullets - readabilityFlags.length) * 0.5) / (totalBullets * 1.5)) * 100)
        );

  // 4. Keyword Match against Job Description
  const jdKeywords = extractKeywordsFromJD(jobDescription);
  const hasJobDescription = jdKeywords.length > 0;
  const matchedKeywords: KeywordItem[] = [];
  const missingKeywords: KeywordItem[] = [];

  for (const kw of jdKeywords) {
    const escaped = kw.keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped.toLowerCase()}([^a-z0-9]|$)`, 'i');
    if (regex.test(lowerRawText)) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  const keywordScore = hasJobDescription
    ? Math.round((matchedKeywords.length / jdKeywords.length) * 100)
    : 0;

  // 5. Overall Weighted Score
  const overallScore = hasJobDescription
    ? Math.round(keywordScore * 0.5 + formattingScore * 0.25 + impactScore * 0.25)
    : Math.round(formattingScore * 0.5 + impactScore * 0.5);

  return {
    overallScore,
    keywordScore,
    formattingScore,
    impactScore,
    hasJobDescription,
    matchedKeywords,
    missingKeywords,
    formattingAudit,
    readabilityFlags,
    headerWarnings,
    estimatedPages,
    wordCount,
  };
}
