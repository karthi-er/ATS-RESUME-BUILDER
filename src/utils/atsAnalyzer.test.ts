import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeBulletReadability,
  analyzeResume,
  extractKeywordsFromJD,
  generateRawATSText,
  isStandardHeader,
  isValidMMYYYY,
} from './atsAnalyzer';
import { SAMPLE_JOB_DESCRIPTIONS, SAMPLE_RESUMES } from '../data/sampleResumes';

test('isValidMMYYYY validates standardized MM/YYYY date format', () => {
  assert.equal(isValidMMYYYY('03/2023'), true);
  assert.equal(isValidMMYYYY('12/2025'), true);
  assert.equal(isValidMMYYYY('00/2025'), false);
  assert.equal(isValidMMYYYY('13/2025'), false);
  assert.equal(isValidMMYYYY('March 2023'), false);
  assert.equal(isValidMMYYYY('2023'), false);
});

test('isStandardHeader warns when section title deviates from ATS standards', () => {
  assert.equal(isStandardHeader('experience', 'Work Experience'), true);
  assert.equal(isStandardHeader('experience', 'Professional Experience'), true);
  assert.equal(isStandardHeader('experience', 'My Career Journey'), false);
  assert.equal(isStandardHeader('skills', 'Superpowers'), false);
});

test('generateRawATSText outputs linear reading order and respects section visibility', () => {
  const sample = structuredClone(SAMPLE_RESUMES.software_engineer.data);
  const fullText = generateRawATSText(sample);
  assert.ok(fullText.includes('ELENA ROSTOVA'));
  assert.ok(fullText.includes('WORK EXPERIENCE'));
  assert.ok(fullText.includes('PROJECTS'));

  const projConfig = sample.sections.find((s) => s.id === 'projects');
  if (projConfig) projConfig.visible = false;
  const hiddenProjText = generateRawATSText(sample);
  assert.equal(hiddenProjText.includes('PulseTrace'), false);
});

test('extractKeywordsFromJD identifies hard skills, tools, and soft skills', () => {
  const jd = SAMPLE_JOB_DESCRIPTIONS.software_engineer.text;
  const keywords = extractKeywordsFromJD(jd);
  const terms = keywords.map((k) => k.keyword.toLowerCase());
  assert.ok(terms.includes('typescript'));
  assert.ok(terms.includes('react'));
  assert.ok(terms.includes('postgresql'));
  assert.ok(terms.includes('docker'));
});

test('analyzeBulletReadability flags passive voice, first-person pronouns, and missing metrics', () => {
  const weak = analyzeBulletReadability(
    'I was responsible for helping with backend APIs on my team.',
    'experience',
    'Engineer'
  );
  assert.ok(weak !== null);
  assert.ok(weak.issues.includes('passive_voice'));
  assert.ok(weak.issues.includes('first_person'));
  assert.ok(weak.issues.includes('missing_metric'));

  const strong = analyzeBulletReadability(
    'Architected PostgreSQL ingestion pipelines, increasing peak throughput by 40% across 4 squads.',
    'experience',
    'Engineer'
  );
  assert.equal(strong, null);
});

test('analyzeResume computes high ATS score for matching sample resume and JD', () => {
  const sample = SAMPLE_RESUMES.software_engineer.data;
  const jd = SAMPLE_JOB_DESCRIPTIONS.software_engineer.text;
  const result = analyzeResume(sample, jd);

  assert.equal(result.hasJobDescription, true);
  assert.ok(result.overallScore >= 70, `Expected >= 70, got ${result.overallScore}`);
  assert.ok(result.matchedKeywords.length >= 8);
  assert.ok(result.missingKeywords.some((k) => k.keyword === 'Kubernetes'));
  assert.equal(result.headerWarnings.length, 0);
});

test('project focus, internship scope, expected grad date, and executive ATS headers validate properly', () => {
  assert.equal(isValidMMYYYY('2023–2027 Expected'), true);
  assert.equal(isStandardHeader('summary', 'Career Objective'), true);
  assert.equal(isStandardHeader('projects', 'Engineering & AI Projects'), true);
  assert.equal(isStandardHeader('certifications', 'Certifications & Internship Availability'), true);

  const syntheticEng = {
    ...structuredClone(SAMPLE_RESUMES.recent_graduate.data),
    contact: {
      fullName: 'Alex Rivera',
      targetTitle: 'Mechanical Engineering Undergraduate | CFD | FEM | Python',
      email: 'alex.rivera@example.com',
      phone: '(555) 555-0140',
      location: 'Austin, TX',
      linkedinUrl: 'https://linkedin.com/in/alex-rivera',
      portfolioUrl: 'https://github.com/alexrivera-eng',
    },
    experience: [],
    education: [
      {
        id: 'edu-1',
        degree: 'Bachelor of Engineering (B.E.)',
        major: 'Mechanical Engineering',
        institution: 'State Institute of Technology',
        location: 'Austin, TX',
        graduationDate: '2023–2027 Expected',
        gpa: '8.50 / 10',
        coursework: '',
      },
    ],
    projects: [
      {
        id: 'p-1',
        name: 'Thermal Channel Flow Study',
        role: 'Academic Research Study · ANSYS Fluent',
        date: '',
        techStack: '',
        link: '',
        description: 'A computational fluid dynamics study investigating thermal transfer in porous channels.',
        focus: 'Forced Convection | Heat Transfer | Velocity Contours',
        bullets: [],
      },
    ],
    internshipScope: 'Open to remote and on-site roles in Mechanical Engineering and CFD Simulation.',
    sections: [
      { id: 'summary' as const, visible: true, customTitle: 'Career Objective' },
      { id: 'education' as const, visible: true, customTitle: 'Education' },
      { id: 'skills' as const, visible: true, customTitle: 'Technical Skills' },
      { id: 'projects' as const, visible: true, customTitle: 'Engineering & AI Projects' },
      { id: 'experience' as const, visible: false, customTitle: 'Work Experience' },
      { id: 'certifications' as const, visible: true, customTitle: 'Certifications & Internship Availability' },
    ],
  };

  const raw = generateRawATSText(syntheticEng);
  assert.ok(raw.includes('ALEX RIVERA'));
  assert.ok(raw.includes('Focus: Forced Convection'));
  assert.ok(raw.includes('Internship Scope:'));

  const analysis = analyzeResume(syntheticEng, SAMPLE_JOB_DESCRIPTIONS.mechanical_cfd_ai.text);
  assert.equal(analysis.headerWarnings.length, 0);
  assert.ok(analysis.overallScore >= 75, `Expected >= 75, got ${analysis.overallScore}`);
});
