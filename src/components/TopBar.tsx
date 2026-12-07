import React, { useRef, useState, useEffect } from 'react';
import { ChevronDown, Download, FileText, Upload } from 'lucide-react';
import { SAMPLE_RESUMES } from '../data/sampleResumes';

interface TopBarProps {
  onLoadSample: (key: keyof typeof SAMPLE_RESUMES) => void;
  onResetEmpty: () => void;
  onExportPDF: () => void;
  onExportDOCX: () => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  isExportingPDF: boolean;
  isExportingDOCX: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  onLoadSample,
  onResetEmpty,
  onExportPDF,
  onExportDOCX,
  onExportJSON,
  onImportJSON,
  isExportingPDF,
  isExportingDOCX,
}) => {
  const [samplesOpen, setSamplesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSamplesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="no-print h-12 lg:h-14 px-3 lg:px-6 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 flex items-center justify-between gap-4 lg:gap-8 shrink-0">
      {/* Zone 1: Single text element wordmark */}
      <a
        href="/"
        onClick={(e) => e.preventDefault()}
        className="font-display text-lg font-bold tracking-tight text-neutral-900 dark:text-neutral-50 whitespace-nowrap shrink-0"
      >
        ClearFolio
      </a>

      {/* Zone 2: Concise workspace links & file actions */}
      <nav aria-label="Workspace actions" className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-600 dark:text-neutral-300">
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setSamplesOpen((prev) => !prev)}
            aria-expanded={samplesOpen}
            className="flex items-center gap-1.5 hover:text-neutral-900 dark:hover:text-neutral-50 transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            <span>Load Sample</span>
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          {samplesOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-64 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-lg py-1.5 z-50">
              {(Object.keys(SAMPLE_RESUMES) as (keyof typeof SAMPLE_RESUMES)[]).map((key) => {
                const preset = SAMPLE_RESUMES[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      onLoadSample(key);
                      setSamplesOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                      {preset.label}
                    </div>
                    <div className="text-xs text-neutral-500 dark:text-neutral-400">
                      {preset.subtitle}
                    </div>
                  </button>
                );
              })}
              <div className="my-1 border-t border-neutral-200 dark:border-neutral-800" />
              <button
                type="button"
                onClick={() => {
                  onResetEmpty();
                  setSamplesOpen(false);
                }}
                className="w-full text-left px-3.5 py-2 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Start Blank Resume
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 hover:text-neutral-900 dark:hover:text-neutral-50 transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Import JSON</span>
        </button>

        <button
          type="button"
          onClick={onExportJSON}
          className="flex items-center gap-1.5 hover:text-neutral-900 dark:hover:text-neutral-50 transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Export JSON</span>
        </button>

        <button
          type="button"
          onClick={onExportDOCX}
          disabled={isExportingDOCX}
          className="flex items-center gap-1.5 hover:text-neutral-900 dark:hover:text-neutral-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isExportingDOCX ? 'Exporting DOCX...' : 'Export DOCX'}</span>
        </button>
      </nav>

      {/* Zone 3: Single primary action */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onExportPDF}
          disabled={isExportingPDF}
          className="px-4 py-2 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isExportingPDF ? 'Generating PDF...' : 'Export PDF'}</span>
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        aria-label="Import JSON resume backup"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            onImportJSON(file);
            e.target.value = '';
          }
        }}
      />
    </header>
  );
};
