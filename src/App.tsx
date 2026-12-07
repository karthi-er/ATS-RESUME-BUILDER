import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, Sparkles, CheckCircle2, FileEdit, Eye } from 'lucide-react';
import { KeywordItem, ReadabilityFlag, ResumeData, ResumeSettings } from './types/resume';
import {
  DEFAULT_SETTINGS,
  EMPTY_RESUME,
  SAMPLE_RESUMES,
} from './data/sampleResumes';
import { analyzeResume } from './utils/atsAnalyzer';
import {
  exportToDOCX,
  exportToJSON,
  exportToPDF,
  importFromJSON,
} from './utils/exporters';
import { TopBar } from './components/TopBar';
import { SubToolbar } from './components/SubToolbar';
import { ContentEditor } from './components/ContentEditor';
import { ATSAnalyzerPanel } from './components/ATSAnalyzerPanel';
import { DesignPanel } from './components/DesignPanel';
import { PreviewPanel } from './components/PreviewPanel';
import { AIEnhanceModal, AIEnhanceTarget } from './components/AIEnhanceModal';

const STORAGE_KEYS = {
  resume: 'clearfolio_resume_v3',
  settings: 'clearfolio_settings_v2',
  jd: 'clearfolio_jd_v2',
  theme: 'clearfolio_theme_v1',
};

type LeftTab = 'content' | 'ats' | 'design';
type MobileTab = 'edit' | 'ats' | 'preview';

export default function App() {
  const [resume, setResume] = useState<ResumeData>(() => {
    try {
      localStorage.removeItem('clearfolio_resume_v2');
      const saved = localStorage.getItem(STORAGE_KEYS.resume);
      if (saved) return JSON.parse(saved) as ResumeData;
    } catch {
      // Fallback to default sample
    }
    return structuredClone(SAMPLE_RESUMES.software_engineer.data);
  });

  const [settings, setSettings] = useState<ResumeSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.settings);
      if (saved) return { ...DEFAULT_SETTINGS, ...(JSON.parse(saved) as Partial<ResumeSettings>) };
    } catch {
      // Fallback
    }
    return DEFAULT_SETTINGS;
  });

  const [jobDescription, setJobDescription] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.jd) ?? '';
    } catch {
      return '';
    }
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
    } catch {
      return false;
    }
  });

  const [leftTab, setLeftTab] = useState<LeftTab>('content');
  const [mobileTab, setMobileTab] = useState<MobileTab>('edit');
  const [previewMode, setPreviewMode] = useState<'visual' | 'ats_raw'>('visual');
  const [zoom, setZoom] = useState<number>(0.85);
  const [aiTarget, setAiTarget] = useState<AIEnhanceTarget | null>(null);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isExportingDOCX, setIsExportingDOCX] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.resume, JSON.stringify(resume));
    } catch {
      // ignore
    }
  }, [resume]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.jd, jobDescription);
    } catch {
      // ignore
    }
  }, [jobDescription]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const analysis = useMemo(() => analyzeResume(resume, jobDescription), [resume, jobDescription]);

  const handleLoadSample = (key: keyof typeof SAMPLE_RESUMES) => {
    setResume(structuredClone(SAMPLE_RESUMES[key].data));
    showToast(`Loaded ${SAMPLE_RESUMES[key].label} sample resume`);
  };

  const handleResetEmpty = () => {
    setResume(structuredClone(EMPTY_RESUME));
    showToast('Started blank resume');
  };

  const handleExportPDF = async () => {
    setIsExportingPDF(true);
    try {
      await exportToPDF(resume, settings);
      showToast('Exported ATS-friendly selectable PDF');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'PDF export failed');
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handleExportDOCX = async () => {
    setIsExportingDOCX(true);
    try {
      await exportToDOCX(resume, settings);
      showToast('Exported clean single-column DOCX');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'DOCX export failed');
    } finally {
      setIsExportingDOCX(false);
    }
  };

  const handleImportJSON = async (file: File) => {
    try {
      const imported = await importFromJSON(file);
      setResume(imported.resume);
      if (imported.settings) {
        setSettings({ ...DEFAULT_SETTINGS, ...imported.settings });
      }
      showToast('Imported JSON backup successfully');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid JSON backup');
    }
  };

  const handleInsertKeyword = (kw: KeywordItem) => {
    const groupIdx = resume.skills.findIndex(
      (g) => g.name.toLowerCase() === kw.suggestedSkillGroup.toLowerCase()
    );
    const nextSkills = resume.skills.map((g) => ({ ...g, items: [...g.items] }));

    if (groupIdx !== -1) {
      if (!nextSkills[groupIdx].items.some((i) => i.toLowerCase() === kw.keyword.toLowerCase())) {
        nextSkills[groupIdx].items.push(kw.keyword);
      }
    } else if (nextSkills.length > 0) {
      if (!nextSkills[0].items.some((i) => i.toLowerCase() === kw.keyword.toLowerCase())) {
        nextSkills[0].items.push(kw.keyword);
      }
    } else {
      nextSkills.push({
        id: `sk-${Date.now()}`,
        name: kw.suggestedSkillGroup,
        items: [kw.keyword],
      });
    }

    setResume({ ...resume, skills: nextSkills });
    showToast(`Added "${kw.keyword}" to Skills`);
  };

  const handleFixReadability = (flag: ReadabilityFlag) => {
    if (flag.section === 'summary') {
      setLeftTab('content');
      setMobileTab('edit');
      return;
    }

    if (flag.section === 'experience' && flag.bulletId) {
      setAiTarget({
        mode: 'rewrite_bullet',
        title: `AI Fix · ${flag.entryLabel}`,
        originalText: flag.text,
        jobDescription,
        onApply: (nextText) =>
          setResume((prev) => ({
            ...prev,
            experience: prev.experience.map((exp) => ({
              ...exp,
              bullets: exp.bullets.map((b) =>
                b.id === flag.bulletId ? { ...b, text: nextText } : b
              ),
            })),
          })),
      });
      return;
    }

    if (flag.section === 'projects' && flag.bulletId) {
      setAiTarget({
        mode: 'rewrite_bullet',
        title: `AI Fix · ${flag.entryLabel}`,
        originalText: flag.text,
        jobDescription,
        onApply: (nextText) =>
          setResume((prev) => ({
            ...prev,
            projects: prev.projects.map((proj) => ({
              ...proj,
              bullets: proj.bullets.map((b) =>
                b.id === flag.bulletId ? { ...b, text: nextText } : b
              ),
            })),
          })),
      });
    }
  };

  return (
    <div className="h-screen flex flex-col bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 overflow-hidden">
      <TopBar
        onLoadSample={handleLoadSample}
        onResetEmpty={handleResetEmpty}
        onExportPDF={() => void handleExportPDF()}
        onExportDOCX={() => void handleExportDOCX()}
        onExportJSON={() => {
          exportToJSON(resume, settings);
          showToast('Exported JSON backup');
        }}
        onImportJSON={(file) => void handleImportJSON(file)}
        isExportingPDF={isExportingPDF}
        isExportingDOCX={isExportingDOCX}
      />

      <SubToolbar
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        previewMode={previewMode}
        onChangePreviewMode={setPreviewMode}
        paperSize={settings.paperSize}
        onChangePaperSize={(paperSize) => setSettings((s) => ({ ...s, paperSize }))}
        zoom={zoom}
        onChangeZoom={setZoom}
        atsScore={analysis.overallScore}
        wordCount={analysis.wordCount}
        estimatedPages={analysis.estimatedPages}
        onJumpToATSCheck={() => {
          setLeftTab('ats');
          setMobileTab('ats');
        }}
        onPrint={() => window.print()}
        onLoadSample={handleLoadSample}
        onExportDOCX={() => void handleExportDOCX()}
      />

      {/* Mobile Primary Switcher (Edit | ATS Check | Preview) */}
      <div className="no-print lg:hidden px-3 py-1.5 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => {
            setMobileTab('edit');
            if (leftTab === 'ats') setLeftTab('content');
          }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            mobileTab === 'edit'
              ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          }`}
        >
          <FileEdit className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Edit</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMobileTab('ats');
            setLeftTab('ats');
          }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            mobileTab === 'ats'
              ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>ATS Check</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            mobileTab === 'preview'
              ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          }`}
        >
          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Preview</span>
        </button>
      </div>

      {/* Main Split-Screen Workspace (45% Left Editor / 55% Right Preview on Desktop) */}
      <main className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Panel (45%) */}
        <section
          aria-label="Resume Editor and ATS Analyzer"
          className={`no-print w-full lg:w-[45%] flex flex-col border-r border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950 min-h-0 ${
            mobileTab === 'preview' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Left Panel Tabs (on mobile when Edit is active, show Content | Templates; on desktop show all 3) */}
          <div
            className={`px-3 lg:px-4 pt-2.5 pb-2 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 items-center gap-1 shrink-0 ${
              mobileTab === 'ats' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setLeftTab('content');
                setMobileTab('edit');
              }}
              className={`px-2.5 lg:px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                leftTab === 'content'
                  ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900'
              }`}
            >
              <FileEdit className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Content</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setLeftTab('ats');
                setMobileTab('ats');
              }}
              className={`hidden lg:flex px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 items-center gap-1.5 cursor-pointer ${
                leftTab === 'ats'
                  ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ATS Check & JD Match</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setLeftTab('design');
                setMobileTab('edit');
              }}
              className={`px-2.5 lg:px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                leftTab === 'design'
                  ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Templates & Typography</span>
              <span className="sm:hidden">Templates</span>
            </button>
          </div>

          {/* Left Scrollable Body */}
          <div className="flex-1 overflow-y-auto">
            {leftTab === 'content' && (
              <ContentEditor
                resume={resume}
                onChange={setResume}
                onOpenAIEnhance={setAiTarget}
                jobDescription={jobDescription}
              />
            )}

            {leftTab === 'ats' && (
              <ATSAnalyzerPanel
                jobDescription={jobDescription}
                onChangeJobDescription={setJobDescription}
                analysis={analysis}
                onInsertKeyword={handleInsertKeyword}
                onFixReadability={handleFixReadability}
              />
            )}

            {leftTab === 'design' && (
              <DesignPanel settings={settings} onChange={setSettings} />
            )}
          </div>
        </section>

        {/* Right Panel (55%) */}
        <section
          aria-label="Resume Preview"
          className={`w-full lg:w-[55%] min-h-0 flex flex-col ${
            mobileTab === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <PreviewPanel
            resume={resume}
            settings={settings}
            previewMode={previewMode}
            zoom={zoom}
          />
        </section>
      </main>

      <AIEnhanceModal target={aiTarget} onClose={() => setAiTarget(null)} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-4 right-4 z-50 px-3.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-950 text-xs font-medium shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
