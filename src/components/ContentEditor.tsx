import React, { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  GripVertical,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  BulletItem,
  ResumeData,
  SectionConfigItem,
  SectionKey,
} from '../types/resume';
import { SKILL_SUGGESTIONS } from '../data/sampleResumes';
import {
  RECOMMENDED_SECTION_TITLES,
  isStandardHeader,
  isValidMMYYYY,
} from '../utils/atsAnalyzer';
import { SortableBulletList } from './SortableBulletList';
import { AIEnhanceTarget } from './AIEnhanceModal';

interface ContentEditorProps {
  resume: ResumeData;
  onChange: (next: ResumeData) => void;
  onOpenAIEnhance: (target: AIEnhanceTarget) => void;
  jobDescription: string;
}

interface SortableSectionWrapperProps {
  section: SectionConfigItem;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onToggleVisible: () => void;
  onChangeTitle: (newTitle: string) => void;
  onResetTitle: () => void;
  children: React.ReactNode;
}

const SortableSectionWrapper: React.FC<SortableSectionWrapperProps> = ({
  section,
  isExpanded,
  onToggleExpand,
  onToggleVisible,
  onChangeTitle,
  onResetTitle,
  children,
}) => {
  const [editingTitle, setEditingTitle] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.65 : 1,
  };

  const standardTitle = RECOMMENDED_SECTION_TITLES[section.id];
  const currentTitle = section.customTitle.trim() || standardTitle;
  const headerIsStandard = isStandardHeader(section.id, currentTitle);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden ${
        !section.visible ? 'opacity-65' : ''
      }`}
    >
      <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-neutral-50/70 dark:bg-neutral-900 border-b border-neutral-200/70 dark:border-neutral-800/70">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Reorder ${currentTitle} section`}
            className="p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-grab active:cursor-grabbing shrink-0"
          >
            <GripVertical className="w-4 h-4" />
          </button>

          {editingTitle ? (
            <div className="flex items-center gap-1.5 flex-1 max-w-xs">
              <input
                type="text"
                autoFocus
                aria-label={`Custom title for ${standardTitle}`}
                value={section.customTitle}
                onChange={(e) => onChangeTitle(e.target.value)}
                onBlur={() => setEditingTitle(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setEditingTitle(false);
                }}
                className="w-full px-2 py-0.5 text-xs font-semibold rounded border border-indigo-400 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={onToggleExpand}
              aria-expanded={isExpanded}
              className="flex items-center gap-1.5 text-left min-w-0 flex-1 py-0.5 cursor-pointer"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-neutral-500 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-4 h-4 text-neutral-500 shrink-0" aria-hidden="true" />
              )}
              <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                {currentTitle}
              </span>
              {!section.visible && (
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400 ml-1 shrink-0">
                  (Hidden)
                </span>
              )}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setEditingTitle((prev) => !prev)}
            title="Rename section title"
            aria-label={`Rename ${currentTitle} section`}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleVisible}
            title={section.visible ? 'Hide section from resume' : 'Show section on resume'}
            aria-label={section.visible ? `Hide ${currentTitle}` : `Show ${currentTitle}`}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded transition-colors cursor-pointer"
          >
            {section.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {!headerIsStandard && section.visible && (
        <div className="px-3.5 py-2 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-900/50 flex items-center justify-between gap-2 text-[11px] text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              Non-standard header — ATS parsers expect "{standardTitle}".
            </span>
          </div>
          <button
            type="button"
            onClick={onResetTitle}
            className="inline-flex items-center gap-1 font-semibold underline shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      )}

      {isExpanded && <div className="p-4 space-y-4">{children}</div>}
    </div>
  );
};

export const ContentEditor: React.FC<ContentEditorProps> = ({
  resume,
  onChange,
  onOpenAIEnhance,
  jobDescription,
}) => {
  const [contactOpen, setContactOpen] = useState(true);
  const [expandedSections, setExpandedSections] = useState<Record<SectionKey, boolean>>({
    summary: true,
    experience: false,
    skills: true,
    education: true,
    projects: true,
    certifications: false,
  });
  const [skillInputs, setSkillInputs] = useState<Record<string, string>>({});

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleSectionDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = resume.sections.findIndex((s) => s.id === active.id);
    const newIndex = resume.sections.findIndex((s) => s.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onChange({
        ...resume,
        sections: arrayMove(resume.sections, oldIndex, newIndex),
      });
    }
  };

  const toggleExpand = (id: SectionKey) => {
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const summaryCharCount = resume.summary.length;
  const summaryCountColor =
    summaryCharCount >= 300 && summaryCharCount <= 500
      ? 'text-emerald-700 dark:text-emerald-400'
      : summaryCharCount > 500
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-neutral-500 dark:text-neutral-400';

  const inputClass =
    'w-full px-2.5 py-1.5 text-xs rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40';
  const labelClass = 'block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1';

  const addSkillTag = (groupId: string, rawTag: string) => {
    const cleaned = rawTag.trim();
    if (!cleaned) return;
    onChange({
      ...resume,
      skills: resume.skills.map((g) =>
        g.id === groupId && !g.items.some((i) => i.toLowerCase() === cleaned.toLowerCase())
          ? { ...g, items: [...g.items, cleaned] }
          : g
      ),
    });
  };

  const renderSectionBody = (id: SectionKey) => {
    if (id === 'summary') {
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
              3–4 concise lines · avoid first-person pronouns
            </span>
            <span className={`text-[11px] font-mono tabular-nums ${summaryCountColor}`}>
              {summaryCharCount} / 300–500 chars
            </span>
          </div>

          <textarea
            rows={4}
            aria-label="Professional Summary"
            value={resume.summary}
            onChange={(e) => onChange({ ...resume, summary: e.target.value })}
            placeholder="Senior Engineer with 6+ years building scalable React and Node.js platforms..."
            className="w-full px-3 py-2 text-xs leading-relaxed rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>
      );
    }

    if (id === 'experience') {
      return (
        <div className="space-y-4">
          {resume.experience.map((exp, idx) => {
            const startInvalid = exp.startDate.trim() && !isValidMMYYYY(exp.startDate);
            const endInvalid = !exp.current && exp.endDate.trim() && !isValidMMYYYY(exp.endDate);

            return (
              <div
                key={exp.id}
                className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/40 dark:bg-neutral-950/40 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    Role {idx + 1}
                    {exp.jobTitle ? ` · ${exp.jobTitle}` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...resume,
                        experience: resume.experience.filter((e) => e.id !== exp.id),
                      })
                    }
                    aria-label={`Remove role ${exp.jobTitle || idx + 1}`}
                    className="p-1 text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className={labelClass}>Job Title</label>
                    <input
                      type="text"
                      value={exp.jobTitle}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          experience: resume.experience.map((item) =>
                            item.id === exp.id ? { ...item, jobTitle: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="Senior Software Engineer"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Company Name</label>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          experience: resume.experience.map((item) =>
                            item.id === exp.id ? { ...item, company: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="Acme Corp"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Location (City, State)</label>
                    <input
                      type="text"
                      value={exp.location}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          experience: resume.experience.map((item) =>
                            item.id === exp.id ? { ...item, location: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="San Francisco, CA"
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={labelClass}>Start (MM/YYYY)</label>
                      <input
                        type="text"
                        value={exp.startDate}
                        onChange={(e) =>
                          onChange({
                            ...resume,
                            experience: resume.experience.map((item) =>
                              item.id === exp.id ? { ...item, startDate: e.target.value } : item
                            ),
                          })
                        }
                        placeholder="03/2023"
                        className={`${inputClass} font-mono tabular-nums ${
                          startInvalid ? 'border-amber-500' : ''
                        }`}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>End (MM/YYYY)</label>
                      <input
                        type="text"
                        disabled={exp.current}
                        value={exp.current ? 'Present' : exp.endDate}
                        onChange={(e) =>
                          onChange({
                            ...resume,
                            experience: resume.experience.map((item) =>
                              item.id === exp.id ? { ...item, endDate: e.target.value } : item
                            ),
                          })
                        }
                        placeholder="08/2025"
                        className={`${inputClass} font-mono tabular-nums disabled:opacity-50 ${
                          endInvalid ? 'border-amber-500' : ''
                        }`}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exp.current}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          experience: resume.experience.map((item) =>
                            item.id === exp.id ? { ...item, current: e.target.checked } : item
                          ),
                        })
                      }
                      className="rounded border-neutral-300"
                    />
                    <span>I currently work here</span>
                  </label>

                  {(startInvalid || endInvalid) && (
                    <span className="text-[11px] text-amber-700 dark:text-amber-400">
                      Use MM/YYYY format (e.g. 03/2023)
                    </span>
                  )}
                </div>

                <div className="pt-1">
                  <div className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                    Accomplishment Bullets (drag handle to reorder)
                  </div>
                  <SortableBulletList
                    bullets={exp.bullets}
                    onChange={(nextBullets) =>
                      onChange({
                        ...resume,
                        experience: resume.experience.map((item) =>
                          item.id === exp.id ? { ...item, bullets: nextBullets } : item
                        ),
                      })
                    }
                    onEnhanceBullet={(bullet: BulletItem) =>
                      onOpenAIEnhance({
                        mode: 'rewrite_bullet',
                        title: `AI Enhance Bullet · ${exp.jobTitle || 'Experience'}`,
                        originalText: bullet.text,
                        role: exp.jobTitle,
                        company: exp.company,
                        jobDescription,
                        onApply: (nextText) =>
                          onChange({
                            ...resume,
                            experience: resume.experience.map((item) =>
                              item.id === exp.id
                                ? {
                                    ...item,
                                    bullets: item.bullets.map((b) =>
                                      b.id === bullet.id ? { ...b, text: nextText } : b
                                    ),
                                  }
                                : item
                            ),
                          }),
                      })
                    }
                  />
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={() =>
              onChange({
                ...resume,
                experience: [
                  ...resume.experience,
                  {
                    id: `exp-${Date.now()}`,
                    jobTitle: '',
                    company: '',
                    location: '',
                    startDate: '',
                    endDate: '',
                    current: false,
                    bullets: [{ id: `b-${Date.now()}`, text: '' }],
                  },
                ],
              })
            }
            className="w-full py-2 text-xs font-medium rounded-md border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Work Experience</span>
          </button>
        </div>
      );
    }

    if (id === 'skills') {
      return (
        <div className="space-y-4">
          {resume.skills.map((group) => {
            const suggestions = (SKILL_SUGGESTIONS[group.name] ?? []).filter(
              (s) => !group.items.some((existing) => existing.toLowerCase() === s.toLowerCase())
            );
            const currentInput = skillInputs[group.id] ?? '';

            return (
              <div
                key={group.id}
                className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/40 dark:bg-neutral-950/40 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    aria-label="Skill category name"
                    value={group.name}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        skills: resume.skills.map((g) =>
                          g.id === group.id ? { ...g, name: e.target.value } : g
                        ),
                      })
                    }
                    className="text-xs font-semibold bg-transparent border-b border-transparent focus:border-indigo-400 focus:outline-none text-neutral-900 dark:text-neutral-100"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...resume,
                        skills: resume.skills.filter((g) => g.id !== group.id),
                      })
                    }
                    aria-label={`Remove ${group.name} category`}
                    className="p-1 text-neutral-400 hover:text-rose-600 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Current skill tags */}
                {group.items.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          aria-label={`Remove skill ${item}`}
                          onClick={() =>
                            onChange({
                              ...resume,
                              skills: resume.skills.map((g) =>
                                g.id === group.id
                                  ? { ...g, items: g.items.filter((i) => i !== item) }
                                  : g
                              ),
                            })
                          }
                          className="text-neutral-400 hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Add skill input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    aria-label={`Add skill to ${group.name}`}
                    value={currentInput}
                    onChange={(e) =>
                      setSkillInputs((prev) => ({ ...prev, [group.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        addSkillTag(group.id, currentInput.replace(/,$/, ''));
                        setSkillInputs((prev) => ({ ...prev, [group.id]: '' }));
                      }
                    }}
                    placeholder="Type skill and press Enter..."
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addSkillTag(group.id, currentInput);
                      setSkillInputs((prev) => ({ ...prev, [group.id]: '' }));
                    }}
                    className="px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 shrink-0 cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {/* Autocomplete Suggestions */}
                {suggestions.length > 0 && (
                  <div className="pt-1 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400 mr-0.5">
                      Suggestions:
                    </span>
                    {suggestions.slice(0, 6).map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => addSkillTag(group.id, sug)}
                        className="px-2 py-0.5 text-[11px] rounded border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                      >
                        + {sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap gap-2">
            {['Technical Skills', 'Tools & Software', 'Languages', 'Soft Skills'].map((preset) => {
              const exists = resume.skills.some(
                (g) => g.name.toLowerCase() === preset.toLowerCase()
              );
              if (exists) return null;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...resume,
                      skills: [
                        ...resume.skills,
                        { id: `sk-${Date.now()}`, name: preset, items: [] },
                      ],
                    })
                  }
                  className="px-2.5 py-1 text-xs rounded-md border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  + Add {preset}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (id === 'education') {
      return (
        <div className="space-y-4">
          {resume.education.map((edu, idx) => (
            <div
              key={edu.id}
              className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/40 dark:bg-neutral-950/40 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Education {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...resume,
                      education: resume.education.filter((e) => e.id !== edu.id),
                    })
                  }
                  aria-label={`Remove education ${idx + 1}`}
                  className="p-1 text-neutral-400 hover:text-rose-600 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Degree</label>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        education: resume.education.map((item) =>
                          item.id === edu.id ? { ...item, degree: e.target.value } : item
                        ),
                      })
                    }
                    placeholder="Bachelor of Science"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Major / Field</label>
                  <input
                    type="text"
                    value={edu.major}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        education: resume.education.map((item) =>
                          item.id === edu.id ? { ...item, major: e.target.value } : item
                        ),
                      })
                    }
                    placeholder="Computer Science"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>University / Institution</label>
                  <input
                    type="text"
                    value={edu.institution}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        education: resume.education.map((item) =>
                          item.id === edu.id ? { ...item, institution: e.target.value } : item
                        ),
                      })
                    }
                    placeholder="University of Washington"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Location</label>
                  <input
                    type="text"
                    value={edu.location}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        education: resume.education.map((item) =>
                          item.id === edu.id ? { ...item, location: e.target.value } : item
                        ),
                      })
                    }
                    placeholder="Seattle, WA"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Graduation Date (MM/YYYY)</label>
                  <input
                    type="text"
                    value={edu.graduationDate}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        education: resume.education.map((item) =>
                          item.id === edu.id ? { ...item, graduationDate: e.target.value } : item
                        ),
                      })
                    }
                    placeholder="05/2024"
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>GPA (Optional)</label>
                  <input
                    type="text"
                    value={edu.gpa ?? ''}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        education: resume.education.map((item) =>
                          item.id === edu.id ? { ...item, gpa: e.target.value } : item
                        ),
                      })
                    }
                    placeholder="3.82/4.00"
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Relevant Coursework (Optional)</label>
                <input
                  type="text"
                  value={edu.coursework ?? ''}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      education: resume.education.map((item) =>
                        item.id === edu.id ? { ...item, coursework: e.target.value } : item
                      ),
                    })
                  }
                  placeholder="Distributed Systems, Algorithms, Database Design"
                  className={inputClass}
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              onChange({
                ...resume,
                education: [
                  ...resume.education,
                  {
                    id: `edu-${Date.now()}`,
                    degree: '',
                    major: '',
                    institution: '',
                    location: '',
                    graduationDate: '',
                    gpa: '',
                    coursework: '',
                  },
                ],
              })
            }
            className="w-full py-2 text-xs font-medium rounded-md border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Education</span>
          </button>
        </div>
      );
    }

    if (id === 'projects') {
      return (
        <div className="space-y-4">
          {resume.projects.map((proj, idx) => (
            <div
              key={proj.id}
              className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/40 dark:bg-neutral-950/40 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Project {idx + 1}
                  {proj.name ? ` · ${proj.name}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...resume,
                      projects: resume.projects.filter((p) => p.id !== proj.id),
                    })
                  }
                  aria-label={`Remove project ${proj.name || idx + 1}`}
                  className="p-1 text-neutral-400 hover:text-rose-600 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Project Name</label>
                  <input
                    type="text"
                    value={proj.name}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        projects: resume.projects.map((p) =>
                          p.id === proj.id ? { ...p, name: e.target.value } : p
                        ),
                      })
                    }
                    placeholder="Distributed Trace Viewer"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Role / Project Tag (Right-Aligned)</label>
                  <input
                    type="text"
                    value={proj.role}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        projects: resume.projects.map((p) =>
                          p.id === proj.id ? { ...p, role: e.target.value } : p
                        ),
                      })
                    }
                    placeholder="Academic Research Study · ANSYS Fluent"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Timeline / Date (Optional)</label>
                  <input
                    type="text"
                    value={proj.date ?? ''}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        projects: resume.projects.map((p) =>
                          p.id === proj.id ? { ...p, date: e.target.value } : p
                        ),
                      })
                    }
                    placeholder="02/2024 - Present"
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Tech Stack / Tools (Optional)</label>
                  <input
                    type="text"
                    value={proj.techStack}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        projects: resume.projects.map((p) =>
                          p.id === proj.id ? { ...p, techStack: e.target.value } : p
                        ),
                      })
                    }
                    placeholder="TypeScript, React, PostgreSQL"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Live / Repo Link (Optional)</label>
                  <input
                    type="url"
                    value={proj.link}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        projects: resume.projects.map((p) =>
                          p.id === proj.id ? { ...p, link: e.target.value } : p
                        ),
                      })
                    }
                    placeholder="https://github.com/user/repo"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Project Summary Description (1–2 sentences)</label>
                <textarea
                  rows={2}
                  value={proj.description ?? ''}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      projects: resume.projects.map((p) =>
                        p.id === proj.id ? { ...p, description: e.target.value } : p
                      ),
                    })
                  }
                  placeholder="A computational fluid dynamics study investigating thermal and flow characteristics..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Focus Areas (pipe-separated, optional)</label>
                <input
                  type="text"
                  value={proj.focus ?? ''}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      projects: resume.projects.map((p) =>
                        p.id === proj.id ? { ...p, focus: e.target.value } : p
                      ),
                    })
                  }
                  placeholder="Forced Convection | Thermal Conductivity | Temperature Distribution"
                  className={inputClass}
                />
              </div>

              <SortableBulletList
                bullets={proj.bullets}
                onChange={(nextBullets) =>
                  onChange({
                    ...resume,
                    projects: resume.projects.map((p) =>
                      p.id === proj.id ? { ...p, bullets: nextBullets } : p
                    ),
                  })
                }
                onEnhanceBullet={(bullet: BulletItem) =>
                  onOpenAIEnhance({
                    mode: 'rewrite_bullet',
                    title: `AI Enhance Bullet · ${proj.name || 'Project'}`,
                    originalText: bullet.text,
                    role: proj.role,
                    jobDescription,
                    onApply: (nextText) =>
                      onChange({
                        ...resume,
                        projects: resume.projects.map((p) =>
                          p.id === proj.id
                            ? {
                                ...p,
                                bullets: p.bullets.map((b) =>
                                  b.id === bullet.id ? { ...b, text: nextText } : b
                                ),
                              }
                            : p
                        ),
                      }),
                  })
                }
              />
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              onChange({
                ...resume,
                projects: [
                  ...resume.projects,
                  {
                    id: `proj-${Date.now()}`,
                    name: '',
                    role: '',
                    date: '',
                    techStack: '',
                    link: '',
                    description: '',
                    focus: '',
                    bullets: [],
                  },
                ],
              })
            }
            className="w-full py-2 text-xs font-medium rounded-md border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Project</span>
          </button>
        </div>
      );
    }

    if (id === 'certifications') {
      return (
        <div className="space-y-3">
          {resume.certifications.map((cert, idx) => (
            <div
              key={cert.id}
              className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/40 dark:bg-neutral-950/40 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Certification {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...resume,
                      certifications: resume.certifications.filter((c) => c.id !== cert.id),
                    })
                  }
                  aria-label={`Remove certification ${idx + 1}`}
                  className="p-1 text-neutral-400 hover:text-rose-600 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Certification / Award Name</label>
                  <input
                    type="text"
                    value={cert.name}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        certifications: resume.certifications.map((c) =>
                          c.id === cert.id ? { ...c, name: e.target.value } : c
                        ),
                      })
                    }
                    placeholder="AWS Certified Solutions Architect"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Issuing Organization</label>
                  <input
                    type="text"
                    value={cert.issuer}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        certifications: resume.certifications.map((c) =>
                          c.id === cert.id ? { ...c, issuer: e.target.value } : c
                        ),
                      })
                    }
                    placeholder="Amazon Web Services"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Issue Date (MM/YYYY)</label>
                  <input
                    type="text"
                    value={cert.issueDate}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        certifications: resume.certifications.map((c) =>
                          c.id === cert.id ? { ...c, issueDate: e.target.value } : c
                        ),
                      })
                    }
                    placeholder="09/2023"
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Credential ID or URL</label>
                  <input
                    type="text"
                    value={cert.credentialIdOrUrl}
                    onChange={(e) =>
                      onChange({
                        ...resume,
                        certifications: resume.certifications.map((c) =>
                          c.id === cert.id ? { ...c, credentialIdOrUrl: e.target.value } : c
                        ),
                      })
                    }
                    placeholder="AWS-ASA-849201"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              onChange({
                ...resume,
                certifications: [
                  ...resume.certifications,
                  {
                    id: `cert-${Date.now()}`,
                    name: '',
                    issuer: '',
                    issueDate: '',
                    credentialIdOrUrl: '',
                  },
                ],
              })
            }
            className="w-full py-2 text-xs font-medium rounded-md border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Certification or Award</span>
          </button>

          <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800">
            <label className={labelClass}>Internship / Role Availability Scope (Optional)</label>
            <textarea
              rows={2}
              value={resume.internshipScope ?? ''}
              onChange={(e) => onChange({ ...resume, internshipScope: e.target.value })}
              placeholder="Open to remote and on-site roles in: Mechanical Engineering, CFD and ANSYS Simulation..."
              className={inputClass}
            />
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="p-4 sm:p-5 space-y-3">
      {/* 1. Pinned Contact Info Section */}
      <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden">
        <button
          type="button"
          onClick={() => setContactOpen((p) => !p)}
          aria-expanded={contactOpen}
          className="w-full px-3.5 py-2.5 flex items-center justify-between bg-neutral-50/70 dark:bg-neutral-900 border-b border-neutral-200/70 dark:border-neutral-800/70 cursor-pointer"
        >
          <div className="flex items-center gap-1.5">
            {contactOpen ? (
              <ChevronDown className="w-4 h-4 text-neutral-500" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4 text-neutral-500" aria-hidden="true" />
            )}
            <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
              Header & Contact Info
            </span>
          </div>
          <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
            No photo · City/State only
          </span>
        </button>

        {contactOpen && (
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="contact-name" className={labelClass}>
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={resume.contact.fullName}
                onChange={(e) =>
                  onChange({
                    ...resume,
                    contact: { ...resume.contact, fullName: e.target.value },
                  })
                }
                placeholder="Elena Rostova"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="contact-title" className={labelClass}>
                Target Job Title
              </label>
              <input
                id="contact-title"
                type="text"
                value={resume.contact.targetTitle}
                onChange={(e) =>
                  onChange({
                    ...resume,
                    contact: { ...resume.contact, targetTitle: e.target.value },
                  })
                }
                placeholder="Senior Software Engineer"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="contact-email" className={labelClass}>
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                value={resume.contact.email}
                onChange={(e) =>
                  onChange({
                    ...resume,
                    contact: { ...resume.contact, email: e.target.value },
                  })
                }
                placeholder="elena@example.com"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="contact-phone" className={labelClass}>
                Phone
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={resume.contact.phone}
                onChange={(e) =>
                  onChange({
                    ...resume,
                    contact: { ...resume.contact, phone: e.target.value },
                  })
                }
                placeholder="(415) 555-0194"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="contact-location" className={labelClass}>
                City, State (omit street address)
              </label>
              <input
                id="contact-location"
                type="text"
                value={resume.contact.location}
                onChange={(e) =>
                  onChange({
                    ...resume,
                    contact: { ...resume.contact, location: e.target.value },
                  })
                }
                placeholder="San Francisco, CA"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="contact-linkedin" className={labelClass}>
                LinkedIn URL
              </label>
              <input
                id="contact-linkedin"
                type="url"
                value={resume.contact.linkedinUrl}
                onChange={(e) =>
                  onChange({
                    ...resume,
                    contact: { ...resume.contact, linkedinUrl: e.target.value },
                  })
                }
                placeholder="https://linkedin.com/in/username"
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="contact-portfolio" className={labelClass}>
                Portfolio / GitHub URL
              </label>
              <input
                id="contact-portfolio"
                type="url"
                value={resume.contact.portfolioUrl}
                onChange={(e) =>
                  onChange({
                    ...resume,
                    contact: { ...resume.contact, portfolioUrl: e.target.value },
                  })
                }
                placeholder="https://github.com/username"
                className={inputClass}
              />
            </div>
          </div>
        )}
      </div>

      {/* 2. Drag-and-Drop Reorderable Resume Sections */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleSectionDragEnd}>
        <SortableContext
          items={resume.sections.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3">
            {resume.sections.map((sec) => (
              <SortableSectionWrapper
                key={sec.id}
                section={sec}
                isExpanded={expandedSections[sec.id]}
                onToggleExpand={() => toggleExpand(sec.id)}
                onToggleVisible={() =>
                  onChange({
                    ...resume,
                    sections: resume.sections.map((s) =>
                      s.id === sec.id ? { ...s, visible: !s.visible } : s
                    ),
                  })
                }
                onChangeTitle={(newTitle) =>
                  onChange({
                    ...resume,
                    sections: resume.sections.map((s) =>
                      s.id === sec.id ? { ...s, customTitle: newTitle } : s
                    ),
                  })
                }
                onResetTitle={() =>
                  onChange({
                    ...resume,
                    sections: resume.sections.map((s) =>
                      s.id === sec.id
                        ? { ...s, customTitle: RECOMMENDED_SECTION_TITLES[sec.id] }
                        : s
                    ),
                  })
                }
              >
                {renderSectionBody(sec.id)}
              </SortableSectionWrapper>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};
