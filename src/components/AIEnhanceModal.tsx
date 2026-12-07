import React, { useEffect, useState } from 'react';
import { Check, Loader2, Sparkles, X } from 'lucide-react';

export interface AIEnhanceTarget {
  mode: 'rewrite_bullet' | 'fix_tone';
  title: string;
  originalText: string;
  role?: string;
  company?: string;
  jobDescription?: string;
  onApply: (newText: string) => void;
}

interface AIEnhanceModalProps {
  target: AIEnhanceTarget | null;
  onClose: () => void;
}

export const AIEnhanceModal: React.FC<AIEnhanceModalProps> = ({ target, onClose }) => {
  const [selectedMode, setSelectedMode] = useState<'rewrite_bullet' | 'fix_tone'>('rewrite_bullet');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ enhancedText: string; rationale: string } | null>(null);

  useEffect(() => {
    if (!target) return;
    setSelectedMode(target.mode);
    setResult(null);
    setError(null);
    void runEnhance(target.mode, target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const runEnhance = async (
    mode: 'rewrite_bullet' | 'fix_tone',
    t: AIEnhanceTarget
  ) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch('/api/ai/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          text: t.originalText,
          role: t.role,
          company: t.company,
          jobDescription: t.jobDescription,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to enhance text.');
      }
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI enhancement endpoint.');
    } finally {
      setLoading(false);
    }
  };

  if (!target) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-950/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-enhance-title"
    >
      <div className="w-full max-w-xl rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 id="ai-enhance-title" className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              {target.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Enhance dialog"
            className="p-1 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setSelectedMode('rewrite_bullet');
                void runEnhance('rewrite_bullet', target);
              }}
              className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                selectedMode === 'rewrite_bullet'
                  ? 'bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              XYZ / CAR Bullet Rewriter
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedMode('fix_tone');
                void runEnhance('fix_tone', target);
              }}
              className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                selectedMode === 'fix_tone'
                  ? 'bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              Tone & Grammar Fixer
            </button>
          </div>

          {target.originalText.trim() && (
            <div className="space-y-1">
              <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Original</div>
              <p className="text-xs leading-relaxed p-3 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300">
                {target.originalText}
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">AI Suggestion</div>

            {loading && (
              <div className="p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex items-center gap-2.5 text-xs text-neutral-600 dark:text-neutral-300">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600 dark:text-indigo-400" />
                <span>Refining wording for ATS impact...</span>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-xs text-rose-800 dark:text-rose-200 space-y-2">
                <p className="font-medium">{error}</p>
                <button
                  type="button"
                  onClick={() => void runEnhance(selectedMode, target)}
                  className="text-xs font-semibold underline cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {result && !loading && (
              <div className="space-y-2">
                <div className="p-3.5 rounded-lg border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20 text-sm leading-relaxed text-neutral-900 dark:text-neutral-100">
                  {result.enhancedText}
                </div>
                {result.rationale && (
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Why this works: {result.rationale}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="px-5 py-3 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 rounded-md transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!result || loading}
            onClick={() => {
              if (result) {
                target.onApply(result.enhancedText);
                onClose();
              }
            }}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Apply Suggestion</span>
          </button>
        </div>
      </div>
    </div>
  );
};
