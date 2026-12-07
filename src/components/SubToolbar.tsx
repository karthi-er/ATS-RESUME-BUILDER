import React from 'react';
import {
  FileCode2,
  Eye,
  Minus,
  Moon,
  Plus,
  Printer,
  Sun,
} from 'lucide-react';
import { PaperSize } from '../types/resume';
import { SAMPLE_RESUMES } from '../data/sampleResumes';

interface SubToolbarProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  previewMode: 'visual' | 'ats_raw';
  onChangePreviewMode: (mode: 'visual' | 'ats_raw') => void;
  paperSize: PaperSize;
  onChangePaperSize: (size: PaperSize) => void;
  zoom: number;
  onChangeZoom: (zoom: number) => void;
  atsScore: number;
  wordCount: number;
  estimatedPages: number;
  onJumpToATSCheck: () => void;
  onPrint: () => void;
  onLoadSample: (key: keyof typeof SAMPLE_RESUMES) => void;
  onExportDOCX: () => void;
}

export const SubToolbar: React.FC<SubToolbarProps> = ({
  darkMode,
  onToggleDarkMode,
  previewMode,
  onChangePreviewMode,
  paperSize,
  onChangePaperSize,
  zoom,
  onChangeZoom,
  atsScore,
  wordCount,
  estimatedPages,
  onJumpToATSCheck,
  onPrint,
  onLoadSample,
  onExportDOCX,
}) => {
  const scoreTone =
    atsScore >= 80
      ? 'text-emerald-700 dark:text-emerald-400'
      : atsScore >= 60
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-rose-700 dark:text-rose-400';

  return (
    <div className="no-print px-3 lg:px-6 py-1.5 lg:py-2 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/70 flex flex-wrap items-center justify-between gap-2 shrink-0">
      {/* Left: ATS Score summary */}
      <div className="flex items-center gap-2.5 lg:gap-4 text-xs min-w-0">
        <button
          type="button"
          onClick={onJumpToATSCheck}
          className="flex items-center gap-1.5 hover:underline cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="text-neutral-500 dark:text-neutral-400 font-medium">ATS</span>
          <span className={`font-mono font-semibold tabular-nums ${scoreTone}`}>
            {atsScore}%
          </span>
        </button>
        <span className="text-neutral-300 dark:text-neutral-700" aria-hidden="true">
          ·
        </span>
        <span className="text-neutral-500 dark:text-neutral-400 font-mono tabular-nums whitespace-nowrap shrink-0">
          {wordCount}w · {estimatedPages}p
        </span>
      </div>

      {/* Right: Mobile quick sample + View Switcher + Dark Mode */}
      <div className="flex items-center gap-1.5 lg:gap-2.5 flex-wrap">
        <div className="flex md:hidden items-center gap-1.5">
          <select
            aria-label="Load sample resume"
            defaultValue=""
            onChange={(e) => {
              const val = e.target.value as keyof typeof SAMPLE_RESUMES;
              if (val) {
                onLoadSample(val);
                e.target.value = '';
              }
            }}
            className="text-[11px] bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded px-1.5 py-1 text-neutral-700 dark:text-neutral-200 max-w-[105px]"
          >
            <option value="" disabled>
              Sample...
            </option>
            <option value="software_engineer">Software Eng</option>
            <option value="marketing_manager">Marketing Mgr</option>
            <option value="recent_graduate">Recent Grad</option>
          </select>
          <button
            type="button"
            onClick={onExportDOCX}
            className="text-[11px] px-2 py-1 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            DOCX
          </button>
        </div>
        {/* Visual vs Raw ATS Text */}
        <div className="flex items-center p-0.5 bg-neutral-200/70 dark:bg-neutral-800 rounded-md">
          <button
            type="button"
            onClick={() => onChangePreviewMode('visual')}
            className={`flex items-center gap-1 px-2 py-1 text-[11px] lg:text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              previewMode === 'visual'
                ? 'bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Visual View</span>
            <span className="sm:hidden">Visual</span>
          </button>
          <button
            type="button"
            onClick={() => onChangePreviewMode('ats_raw')}
            className={`flex items-center gap-1 px-2 py-1 text-[11px] lg:text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              previewMode === 'ats_raw'
                ? 'bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Raw ATS Text</span>
            <span className="sm:hidden">Raw ATS</span>
          </button>
        </div>

        {/* Paper Size */}
        <div className="hidden sm:flex items-center p-0.5 bg-neutral-200/70 dark:bg-neutral-800 rounded-md">
          <button
            type="button"
            onClick={() => onChangePaperSize('letter')}
            className={`px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              paperSize === 'letter'
                ? 'bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            Letter
          </button>
          <button
            type="button"
            onClick={() => onChangePaperSize('a4')}
            className={`px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              paperSize === 'a4'
                ? 'bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            A4
          </button>
        </div>

        {/* Zoom Controls */}
        {previewMode === 'visual' && (
          <div className="hidden sm:flex items-center border border-neutral-200 dark:border-neutral-700 rounded-md bg-white dark:bg-neutral-900">
            <button
              type="button"
              onClick={() => onChangeZoom(Math.max(0.6, Number((zoom - 0.1).toFixed(2))))}
              aria-label="Zoom out preview"
              className="p-1.5 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-l-md cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-mono tabular-nums text-neutral-700 dark:text-neutral-200 select-none">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => onChangeZoom(Math.min(1.2, Number((zoom + 0.1).toFixed(2))))}
              aria-label="Zoom in preview"
              className="p-1.5 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-r-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onPrint}
          aria-label="Print resume"
          title="Print / Browser Save PDF"
          className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-neutral-200 dark:border-neutral-700 rounded-md bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Print</span>
        </button>

        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-1.5 border border-neutral-200 dark:border-neutral-700 rounded-md bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
        >
          {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
};
