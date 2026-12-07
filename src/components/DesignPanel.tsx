import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { ATSFontFamily, ResumeSettings, TemplateId } from '../types/resume';

interface DesignPanelProps {
  settings: ResumeSettings;
  onChange: (next: ResumeSettings) => void;
}

const TEMPLATES: { id: TemplateId; name: string; desc: string }[] = [
  {
    id: 'executive-projects',
    name: 'Executive Projects (Clean)',
    desc: 'Left-aligned uppercase header, crisp dark dividers, right-aligned project tags & focus lines.',
  },
  {
    id: 'classic-executive',
    name: 'Classic Executive',
    desc: 'Centered header, crisp full-width section rules, traditional hierarchy.',
  },
  {
    id: 'modern-tech',
    name: 'Modern Tech',
    desc: 'Left-aligned header, subtle slate dividers, dense technical readability.',
  },
  {
    id: 'minimalist-academic',
    name: 'Minimalist Academic',
    desc: 'Centered serif-friendly layout, clean spacing for education & research.',
  },
  {
    id: 'compact-professional',
    name: 'Compact Professional',
    desc: 'Tight vertical rhythm designed to fit extensive experience on 1 page.',
  },
];

const FONTS: ATSFontFamily[] = [
  'Inter',
  'Roboto',
  'Arial',
  'Calibri',
  'Georgia',
  'Times New Roman',
];

export const DesignPanel: React.FC<DesignPanelProps> = ({ settings, onChange }) => {
  return (
    <div className="p-5 space-y-6">
      <div className="p-3.5 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-emerald-900 dark:text-emerald-200">
          All templates enforce strict single-column ATS architecture: zero tables, zero floating text boxes, zero decorative icons, and 100% linear text flow.
        </p>
      </div>

      {/* Template Selection */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
          ATS-Safe Template
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {TEMPLATES.map((tpl) => {
            const active = settings.template === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onChange({ ...settings, template: tpl.id })}
                className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'border-indigo-600 dark:border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/30'
                    : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  {tpl.name}
                </div>
                <p className="text-[11px] leading-snug text-neutral-500 dark:text-neutral-400 mt-1">
                  {tpl.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Font Family */}
      <div className="space-y-2">
        <label htmlFor="design-font-family" className="block text-xs font-semibold text-neutral-900 dark:text-neutral-100">
          ATS-Safe Font Family
        </label>
        <select
          id="design-font-family"
          value={settings.fontFamily}
          onChange={(e) => onChange({ ...settings, fontFamily: e.target.value as ATSFontFamily })}
          className="w-full px-3 py-2 text-sm rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
        >
          {FONTS.map((font) => (
            <option key={font} value={font}>
              {font}
            </option>
          ))}
        </select>
      </div>

      {/* Type Sizes */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="design-body-size" className="block text-xs font-semibold text-neutral-900 dark:text-neutral-100">
            Body Font Size
          </label>
          <select
            id="design-body-size"
            value={settings.bodyFontSize}
            onChange={(e) =>
              onChange({ ...settings, bodyFontSize: Number(e.target.value) as ResumeSettings['bodyFontSize'] })
            }
            className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
          >
            {[10, 10.5, 11, 11.5, 12].map((pt) => (
              <option key={pt} value={pt}>
                {pt} pt
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="design-heading-size" className="block text-xs font-semibold text-neutral-900 dark:text-neutral-100">
            Heading Size
          </label>
          <select
            id="design-heading-size"
            value={settings.headingFontSize}
            onChange={(e) =>
              onChange({ ...settings, headingFontSize: Number(e.target.value) as ResumeSettings['headingFontSize'] })
            }
            className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
          >
            {[14, 15, 16, 17, 18].map((pt) => (
              <option key={pt} value={pt}>
                {pt} pt
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Line Height & Page Margins */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="design-line-height" className="block text-xs font-semibold text-neutral-900 dark:text-neutral-100">
            Line Height
          </label>
          <select
            id="design-line-height"
            value={settings.lineHeight}
            onChange={(e) =>
              onChange({ ...settings, lineHeight: Number(e.target.value) as ResumeSettings['lineHeight'] })
            }
            className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
          >
            {[1.25, 1.35, 1.45, 1.55].map((lh) => (
              <option key={lh} value={lh}>
                {lh}x
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="design-margin" className="block text-xs font-semibold text-neutral-900 dark:text-neutral-100">
            Page Margins
          </label>
          <select
            id="design-margin"
            value={settings.marginInches}
            onChange={(e) =>
              onChange({ ...settings, marginInches: Number(e.target.value) as ResumeSettings['marginInches'] })
            }
            className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
          >
            {[0.5, 0.6, 0.75, 0.85, 1.0].map((m) => (
              <option key={m} value={m}>
                {m.toFixed(2)}"
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
