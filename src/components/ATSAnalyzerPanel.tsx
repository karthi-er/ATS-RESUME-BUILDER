import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { ATSAnalysisResult, KeywordItem, ReadabilityFlag } from '../types/resume';
import { SAMPLE_JOB_DESCRIPTIONS } from '../data/sampleResumes';

interface ATSAnalyzerPanelProps {
  jobDescription: string;
  onChangeJobDescription: (jd: string) => void;
  analysis: ATSAnalysisResult;
  onInsertKeyword: (keyword: KeywordItem) => void;
  onFixReadability: (flag: ReadabilityFlag) => void;
}

export const ATSAnalyzerPanel: React.FC<ATSAnalyzerPanelProps> = ({
  jobDescription,
  onChangeJobDescription,
  analysis,
  onInsertKeyword,
  onFixReadability,
}) => {
  const scoreColor =
    analysis.overallScore >= 80
      ? 'text-emerald-700 dark:text-emerald-400'
      : analysis.overallScore >= 60
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-rose-700 dark:text-rose-400';

  const scoreLabel =
    analysis.overallScore >= 80
      ? 'Strong ATS Fit'
      : analysis.overallScore >= 60
        ? 'Moderate Fit'
        : 'Needs Optimization';

  return (
    <div className="p-5 space-y-6">
      {/* Overall Score & Subscores */}
      <div className="p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              Real-Time ATS Score
            </h3>
            <div className="flex items-baseline gap-2.5 mt-1">
              <span className={`font-mono text-3xl font-bold tabular-nums ${scoreColor}`}>
                {analysis.overallScore}%
              </span>
              <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                {scoreLabel}
              </span>
            </div>
          </div>

          <div className="text-right text-xs text-neutral-500 dark:text-neutral-400 font-mono tabular-nums space-y-0.5">
            <div>{analysis.wordCount} words</div>
            <div>~{analysis.estimatedPages} {analysis.estimatedPages === 1 ? 'page' : 'pages'}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-neutral-200 dark:border-neutral-800 text-xs">
          <div>
            <div className="text-neutral-500 dark:text-neutral-400">JD Keywords</div>
            <div className="font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100 mt-0.5">
              {analysis.hasJobDescription ? `${analysis.keywordScore}%` : 'No JD'}
            </div>
          </div>
          <div>
            <div className="text-neutral-500 dark:text-neutral-400">Formatting</div>
            <div className="font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100 mt-0.5">
              {analysis.formattingScore}%
            </div>
          </div>
          <div>
            <div className="text-neutral-500 dark:text-neutral-400">Impact & Verbs</div>
            <div className="font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100 mt-0.5">
              {analysis.impactScore}%
            </div>
          </div>
        </div>
      </div>

      {/* Job Description Input */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <label htmlFor="jd-input" className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
            Target Job Description
          </label>
          <div className="flex items-center gap-2 text-xs">
            <select
              aria-label="Load sample job description"
              defaultValue=""
              onChange={(e) => {
                const key = e.target.value as keyof typeof SAMPLE_JOB_DESCRIPTIONS;
                if (key && SAMPLE_JOB_DESCRIPTIONS[key]) {
                  onChangeJobDescription(SAMPLE_JOB_DESCRIPTIONS[key].text);
                  e.target.value = '';
                }
              }}
              className="px-2 py-1 text-xs rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200"
            >
              <option value="" disabled>
                Load Sample JD...
              </option>
              {Object.entries(SAMPLE_JOB_DESCRIPTIONS).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.label}
                </option>
              ))}
            </select>
            {jobDescription && (
              <button
                type="button"
                onClick={() => onChangeJobDescription('')}
                className="text-xs text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
        <textarea
          id="jd-input"
          rows={5}
          value={jobDescription}
          onChange={(e) => onChangeJobDescription(e.target.value)}
          placeholder="Paste a target job description here to extract required hard skills, tools, and soft skills..."
          className="w-full px-3 py-2.5 text-xs leading-relaxed rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
        />
      </div>

      {/* Keyword Match Results */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
          Keyword Match
        </h3>
        {!analysis.hasJobDescription ? (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Paste a job description above (or choose a sample JD) to see matched and missing keywords with one-click skill insertion.
          </p>
        ) : (
          <div className="space-y-4">
            {/* Missing Keywords (Interactive Insert Buttons) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-amber-700 dark:text-amber-400">
                  Missing Keywords ({analysis.missingKeywords.length})
                </span>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Click any keyword to add to Skills
                </span>
              </div>
              {analysis.missingKeywords.length === 0 ? (
                <p className="text-xs text-emerald-700 dark:text-emerald-400">
                  All extracted JD keywords are present in your resume.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {analysis.missingKeywords.map((kw) => (
                    <button
                      key={kw.keyword}
                      type="button"
                      onClick={() => onInsertKeyword(kw)}
                      title={`Insert "${kw.keyword}" into ${kw.suggestedSkillGroup}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" aria-hidden="true" />
                      <span>{kw.keyword}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Matched Keywords (Clean text list / unboxed inline or subtle state) */}
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Matched Keywords ({analysis.matchedKeywords.length})
              </div>
              {analysis.matchedKeywords.length === 0 ? (
                <p className="text-xs text-neutral-500 dark:text-neutral-400">No JD keywords matched yet.</p>
              ) : (
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-neutral-700 dark:text-neutral-300">
                  {analysis.matchedKeywords.map((kw) => (
                    <span key={kw.keyword} className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <span>{kw.keyword}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Formatting & Parsing Audit */}
      <div className="space-y-2.5 pt-2 border-t border-neutral-200 dark:border-neutral-800">
        <h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
          Formatting & Parsing Audit
        </h3>
        <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border border-neutral-200 dark:border-neutral-800 rounded-lg bg-white dark:bg-neutral-900">
          {analysis.formattingAudit.map((item) => (
            <div key={item.id} className="px-3.5 py-2.5 flex items-start gap-2.5">
              {item.passed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <XCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-medium text-neutral-900 dark:text-neutral-100">
                  {item.label}
                  <span className="ml-2 text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                    {item.passed ? 'PASS' : 'CHECK'}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Impact & Readability Check */}
      <div className="space-y-2.5 pt-2 border-t border-neutral-200 dark:border-neutral-800">
        <h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
          Impact & Readability Check ({analysis.readabilityFlags.length} suggestions)
        </h3>
        {analysis.readabilityFlags.length === 0 ? (
          <p className="text-xs text-emerald-700 dark:text-emerald-400">
            All bullets lead with strong action verbs, avoid passive or first-person phrasing, and include measurable impact.
          </p>
        ) : (
          <div className="space-y-2">
            {analysis.readabilityFlags.map((flag) => (
              <div
                key={flag.id}
                className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{flag.entryLabel}</span>
                  </div>
                  {flag.section !== 'summary' && (
                    <button
                      type="button"
                      onClick={() => onFixReadability(flag)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      <span>AI Fix</span>
                    </button>
                  )}
                </div>
                <p className="text-xs text-neutral-700 dark:text-neutral-300 line-clamp-2">
                  "{flag.text}"
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Tip: {flag.suggestion}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
