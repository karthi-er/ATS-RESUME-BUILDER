import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ResumeData, ResumeSettings } from '../types/resume';
import { generateRawATSText, RECOMMENDED_SECTION_TITLES } from '../utils/atsAnalyzer';

interface PreviewPanelProps {
  resume: ResumeData;
  settings: ResumeSettings;
  previewMode: 'visual' | 'ats_raw';
  zoom: number;
}

function formatDisplayUrl(url: string): string {
  return url
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '');
}

function normalizeHref(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '#';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  resume,
  settings,
  previewMode,
  zoom,
}) => {
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(900);
  const [isMultiPage, setIsMultiPage] = useState<boolean>(false);

  const paperWidthPx = settings.paperSize === 'a4' ? 794 : 816; // 210mm or 8.5in
  const pageHeightPx = settings.paperSize === 'a4' ? 1123 : 1056; // 297mm or 11in

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(entry.contentRect.width);
        }
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [previewMode]);

  useEffect(() => {
    if (previewMode !== 'visual') return;
    const el = paperRef.current;
    if (!el) return;
    setIsMultiPage(el.scrollHeight > pageHeightPx + 4);
  }, [resume, settings, previewMode, pageHeightPx]);

  const rawATSText = generateRawATSText(resume);

  const handleCopyRaw = async () => {
    try {
      await navigator.clipboard.writeText(rawATSText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (previewMode === 'ats_raw') {
    return (
      <div className="h-full overflow-y-auto p-4 sm:p-6 bg-neutral-100 dark:bg-neutral-950">
        <div className="max-w-3xl mx-auto rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden">
          <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                Raw ATS Text Parser View
              </h2>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                Exact linear plain-text reading order extracted by Applicant Tracking Systems.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyRaw()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Plain Text</span>
                </>
              )}
            </button>
          </div>

          <pre
            data-testid="raw-ats-output"
            className="p-5 font-mono text-xs leading-relaxed text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap break-words select-all"
          >
            {rawATSText || 'Your parsed plain-text resume will appear here as you fill in sections.'}
          </pre>
        </div>
      </div>
    );
  }

  const paddingPx = Math.round(settings.marginInches * 96);
  const maxFitZoom = Math.max(0.35, (containerWidth - 32) / paperWidthPx);
  const effectiveZoom = containerWidth < 680 ? Math.min(zoom, maxFitZoom) : zoom;

  const isExecProjects = settings.template === 'executive-projects';
  const isCenteredHeader =
    settings.template === 'classic-executive' || settings.template === 'minimalist-academic';
  const isCompact = settings.template === 'compact-professional';
  const isModern = settings.template === 'modern-tech';
  const isAcademic = settings.template === 'minimalist-academic';

  const effectiveFontFamily =
    isAcademic && settings.fontFamily === 'Inter'
      ? 'Georgia, "Times New Roman", serif'
      : `"${settings.fontFamily}", Arial, sans-serif`;

  const contactEntries: { label: string; href?: string }[] = [];
  if (resume.contact.location.trim()) contactEntries.push({ label: resume.contact.location.trim() });
  if (resume.contact.phone.trim()) contactEntries.push({ label: resume.contact.phone.trim() });
  if (resume.contact.email.trim()) {
    contactEntries.push({
      label: resume.contact.email.trim(),
      href: `mailto:${resume.contact.email.trim()}`,
    });
  }
  if (resume.contact.linkedinUrl.trim()) {
    contactEntries.push({
      label: formatDisplayUrl(resume.contact.linkedinUrl),
      href: normalizeHref(resume.contact.linkedinUrl),
    });
  }
  if (resume.contact.portfolioUrl.trim()) {
    contactEntries.push({
      label: formatDisplayUrl(resume.contact.portfolioUrl),
      href: normalizeHref(resume.contact.portfolioUrl),
    });
  }

  const sectionGap = isCompact ? '8px' : isExecProjects ? '8px' : '13px';
  const entryGap = isCompact ? '5.5px' : isExecProjects ? '5.5px' : '9px';
  const sectionRuleColor = isModern ? '#1E293B' : '#374151';

  return (
    <div
      ref={containerRef}
      className="h-full overflow-auto bg-neutral-200/75 dark:bg-neutral-950 p-4 sm:p-8 flex justify-center items-start"
    >
      <div
        style={{
          width: `${paperWidthPx * effectiveZoom}px`,
          minHeight: `${pageHeightPx * effectiveZoom}px`,
        }}
        className="shrink-0"
      >
        <article
          ref={paperRef}
          data-testid="resume-paper-preview"
          aria-label="Live Resume Preview"
          className="print-only-sheet relative bg-white text-neutral-900 shadow-lg border border-neutral-300/80 dark:border-neutral-800 origin-top-left"
          style={{
            width: `${paperWidthPx}px`,
            minHeight: `${pageHeightPx}px`,
            padding: `${paddingPx}px`,
            transform: `scale(${effectiveZoom})`,
            fontFamily: effectiveFontFamily,
            fontSize: `${settings.bodyFontSize}pt`,
            lineHeight: settings.lineHeight,
          }}
        >
          {/* Page 1 Break Indicator (shown only when content spills onto Page 2) */}
          {isMultiPage && (
            <div
              className="no-print pointer-events-none absolute left-0 right-0 border-t border-dashed border-amber-500/80 flex justify-end pr-3"
              style={{ top: `${pageHeightPx}px` }}
              aria-hidden="true"
            >
              <span className="-mt-2.5 px-1.5 bg-amber-50 text-amber-800 font-mono text-[10px] rounded border border-amber-300">
                Page 1 Break · Page 2 Starts Below
              </span>
            </div>
          )}

          {/* Strictly Single-Column Executive Header */}
          <header
            style={{
              textAlign: isCenteredHeader ? 'center' : 'left',
              marginBottom: isExecProjects ? '8px' : isCompact ? '10px' : '13px',
              paddingBottom: isExecProjects ? '6px' : '0px',
              borderBottom: isExecProjects ? '1.5px solid #1F2937' : 'none',
            }}
          >
            {resume.contact.fullName.trim() ? (
              <h1
                style={{
                  fontSize: `${settings.headingFontSize + (isExecProjects ? 5 : 6)}pt`,
                  fontWeight: 700,
                  letterSpacing: isExecProjects ? '0.02em' : isCenteredHeader ? '0.01em' : '-0.015em',
                  color: '#111827',
                  margin: 0,
                  lineHeight: 1.15,
                }}
              >
                {resume.contact.fullName.trim()}
              </h1>
            ) : (
              <h1
                style={{
                  fontSize: `${settings.headingFontSize + 5}pt`,
                  fontWeight: 700,
                  color: '#9CA3AF',
                  margin: 0,
                }}
              >
                Your Full Name
              </h1>
            )}

            {resume.contact.targetTitle.trim() && (
              <div
                style={{
                  fontSize: `${settings.bodyFontSize + (isExecProjects ? 0.25 : 1)}pt`,
                  fontWeight: isExecProjects ? 500 : 600,
                  color: '#1F2937',
                  marginTop: '3px',
                }}
              >
                {resume.contact.targetTitle.trim()}
              </div>
            )}

            {contactEntries.length > 0 && (
              <div
                style={{
                  fontSize: `${Math.max(8.2, settings.bodyFontSize - (isExecProjects ? 1.5 : 1))}pt`,
                  color: '#4B5563',
                  marginTop: '3px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: isCenteredHeader ? 'center' : 'flex-start',
                  rowGap: '2px',
                }}
              >
                {contactEntries.map((entry, idx) => (
                  <span key={`${entry.label}-${idx}`} style={{ whiteSpace: 'nowrap' }}>
                    {entry.href ? (
                      <a
                        href={entry.href}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: '#374151', textDecoration: 'none' }}
                      >
                        {entry.label}
                      </a>
                    ) : (
                      <span>{entry.label}</span>
                    )}
                    {idx < contactEntries.length - 1 && (
                      <span style={{ margin: '0 5px', color: '#9CA3AF' }}>|</span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </header>

          {/* Sections in strict linear single-column order */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: sectionGap }}>
            {resume.sections.map((sec) => {
              if (!sec.visible) return null;
              const title = sec.customTitle.trim() || RECOMMENDED_SECTION_TITLES[sec.id];

              const sectionHeadingEl = (
                <h2
                  style={{
                    fontSize: `${Math.max(9.5, settings.headingFontSize - 3.5)}pt`,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: '#111827',
                    borderBottom: `${isModern ? '1.5px' : '1px'} solid ${sectionRuleColor}`,
                    paddingBottom: '2px',
                    marginBottom: isCompact || isExecProjects ? '4px' : '6px',
                  }}
                >
                  {title}
                </h2>
              );

              if (sec.id === 'summary') {
                if (!resume.summary.trim()) return null;
                return (
                  <section key={sec.id}>
                    {sectionHeadingEl}
                    <p style={{ margin: 0, color: '#1F2937' }}>{resume.summary.trim()}</p>
                  </section>
                );
              }

              if (sec.id === 'experience') {
                const validExp = resume.experience.filter(
                  (e) => e.jobTitle.trim() || e.company.trim() || e.bullets.some((b) => b.text.trim())
                );
                if (validExp.length === 0) return null;

                return (
                  <section key={sec.id}>
                    {sectionHeadingEl}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: entryGap }}>
                      {validExp.map((exp) => {
                        const dateStr = `${exp.startDate || 'MM/YYYY'} – ${
                          exp.current ? 'Present' : exp.endDate || 'MM/YYYY'
                        }`;
                        return (
                          <div key={exp.id}>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'baseline',
                                gap: '12px',
                              }}
                            >
                              <span style={{ fontWeight: 700, color: '#111827' }}>
                                {exp.jobTitle.trim() || 'Job Title'}
                              </span>
                              <span
                                style={{
                                  fontSize: `${Math.max(8.5, settings.bodyFontSize - 0.5)}pt`,
                                  fontWeight: 600,
                                  color: '#1F2937',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {dateStr}
                              </span>
                            </div>

                            {(exp.company.trim() || exp.location.trim()) && (
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'baseline',
                                  color: '#374151',
                                  fontStyle: isModern || isExecProjects ? 'normal' : 'italic',
                                  fontWeight: isModern ? 500 : 400,
                                }}
                              >
                                <span>{exp.company.trim()}</span>
                                {exp.location.trim() && (
                                  <span style={{ fontSize: `${Math.max(8.5, settings.bodyFontSize - 0.5)}pt` }}>
                                    {exp.location.trim()}
                                  </span>
                                )}
                              </div>
                            )}

                            {exp.bullets.some((b) => b.text.trim()) && (
                              <ul
                                style={{
                                  margin: '3px 0 0 0',
                                  paddingLeft: '16px',
                                  listStyleType: 'disc',
                                }}
                              >
                                {exp.bullets
                                  .filter((b) => b.text.trim())
                                  .map((b) => (
                                    <li key={b.id} style={{ marginBottom: '2px', color: '#1F2937' }}>
                                      {b.text.trim()}
                                    </li>
                                  ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              }

              if (sec.id === 'skills') {
                const validGroups = resume.skills.filter((g) => g.items.length > 0);
                if (validGroups.length === 0) return null;

                return (
                  <section key={sec.id}>
                    {sectionHeadingEl}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5px' }}>
                      {validGroups.map((group) => (
                        <div key={group.id} style={{ color: '#1F2937' }}>
                          <span style={{ fontWeight: 700, color: '#111827' }}>{group.name}: </span>
                          <span>{group.items.join(', ')}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              }

              if (sec.id === 'education') {
                const validEdu = resume.education.filter(
                  (e) => e.institution.trim() || e.degree.trim() || e.major.trim()
                );
                if (validEdu.length === 0) return null;

                return (
                  <section key={sec.id}>
                    {sectionHeadingEl}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: entryGap }}>
                      {validEdu.map((edu) => {
                        const degreeLine = [edu.degree, edu.major].filter((x) => x.trim()).join(' in ');
                        const gpaPart = edu.gpa?.trim()
                          ? edu.gpa.trim().toLowerCase().includes('cgpa') || edu.gpa.trim().toLowerCase().includes('gpa')
                            ? edu.gpa.trim()
                            : `CGPA: ${edu.gpa.trim()}`
                          : '';
                        const instText = [edu.institution.trim(), edu.location.trim()].filter(Boolean).join(' — ');

                        return (
                          <div key={edu.id}>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'baseline',
                                gap: '12px',
                              }}
                            >
                              <span style={{ fontWeight: 700, color: '#111827' }}>
                                {degreeLine || edu.institution.trim()}
                              </span>
                              {edu.graduationDate.trim() && (
                                <span
                                  style={{
                                    fontSize: `${Math.max(8.5, settings.bodyFontSize - 0.5)}pt`,
                                    fontWeight: 600,
                                    color: '#1F2937',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {edu.graduationDate.trim()}
                                </span>
                              )}
                            </div>

                            {(instText || gpaPart) && (
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'baseline',
                                  flexWrap: 'wrap',
                                  columnGap: '16px',
                                  rowGap: '1px',
                                  color: '#374151',
                                }}
                              >
                                <span style={{ flex: '1 1 auto', minWidth: '220px' }}>{instText}</span>
                                {gpaPart && (
                                  <span
                                    style={{
                                      fontSize: `${Math.max(8.5, settings.bodyFontSize - 0.5)}pt`,
                                      whiteSpace: 'nowrap',
                                      color: '#1F2937',
                                    }}
                                  >
                                    {gpaPart}
                                  </span>
                                )}
                              </div>
                            )}

                            {edu.coursework?.trim() && (
                              <div style={{ color: '#1F2937', marginTop: '1.5px' }}>
                                <span style={{ fontWeight: 600 }}>Relevant Coursework: </span>
                                {edu.coursework.trim()}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              }

              if (sec.id === 'projects') {
                const validProj = resume.projects.filter((p) => p.name.trim());
                if (validProj.length === 0) return null;

                return (
                  <section key={sec.id}>
                    {sectionHeadingEl}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: entryGap }}>
                      {validProj.map((proj) => {
                        const rightTag = [proj.role.trim(), proj.date?.trim()].filter(Boolean).join(' · ') ||
                          (proj.link.trim() ? formatDisplayUrl(proj.link) : '');
                        return (
                          <div key={proj.id}>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'baseline',
                                gap: '12px',
                              }}
                            >
                              <span
                                style={{
                                  fontWeight: 700,
                                  color: '#111827',
                                  fontSize: isExecProjects ? `${Math.max(9, settings.bodyFontSize - 0.5)}pt` : 'inherit',
                                }}
                              >
                                {proj.name.trim()}
                              </span>
                              {rightTag && (
                                <span
                                  style={{
                                    fontSize: `${Math.max(8.2, settings.bodyFontSize - 0.75)}pt`,
                                    fontWeight: 500,
                                    color: '#4B5563',
                                    whiteSpace: 'nowrap',
                                    flexShrink: 0,
                                  }}
                                >
                                  {rightTag}
                                </span>
                              )}
                            </div>

                            {proj.description?.trim() && (
                              <p style={{ margin: '1.5px 0 0 0', color: '#1F2937' }}>
                                {proj.description.trim()}
                              </p>
                            )}

                            {proj.focus?.trim() && (
                              <div
                                style={{
                                  marginTop: '1.5px',
                                  fontSize: `${Math.max(8.2, settings.bodyFontSize - 0.75)}pt`,
                                  color: '#4B5563',
                                }}
                              >
                                <span style={{ fontWeight: 600, color: '#374151' }}>Focus: </span>
                                {proj.focus.trim()}
                              </div>
                            )}

                            {(proj.techStack.trim() || (proj.role.trim() && proj.link.trim())) && (
                              <div
                                style={{
                                  marginTop: '1.5px',
                                  color: '#374151',
                                  fontSize: `${Math.max(8.2, settings.bodyFontSize - 0.75)}pt`,
                                }}
                              >
                                {proj.techStack.trim() && (
                                  <span>
                                    <span style={{ fontWeight: 600 }}>Tech Stack: </span>
                                    {proj.techStack.trim()}
                                  </span>
                                )}
                                {proj.techStack.trim() && proj.role.trim() && proj.link.trim() && (
                                  <span style={{ margin: '0 6px', color: '#9CA3AF' }}>|</span>
                                )}
                                {proj.role.trim() && proj.link.trim() && (
                                  <a
                                    href={normalizeHref(proj.link)}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ color: '#374151', textDecoration: 'none' }}
                                  >
                                    {formatDisplayUrl(proj.link)}
                                  </a>
                                )}
                              </div>
                            )}

                            {proj.bullets.some((b) => b.text.trim()) && (
                              <ul
                                style={{
                                  margin: '2.5px 0 0 0',
                                  paddingLeft: '16px',
                                  listStyleType: 'disc',
                                }}
                              >
                                {proj.bullets
                                  .filter((b) => b.text.trim())
                                  .map((b) => (
                                    <li key={b.id} style={{ marginBottom: '2px', color: '#1F2937' }}>
                                      {b.text.trim()}
                                    </li>
                                  ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              }

              if (sec.id === 'certifications') {
                const validCerts = resume.certifications.filter((c) => c.name.trim());
                const hasScope = Boolean(resume.internshipScope?.trim());
                if (validCerts.length === 0 && !hasScope) return null;

                const isCompactCertList =
                  validCerts.length > 0 &&
                  validCerts.every((c) => !c.issuer.trim() && !c.issueDate.trim() && !c.credentialIdOrUrl.trim());

                return (
                  <section key={sec.id}>
                    {sectionHeadingEl}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {isCompactCertList ? (
                        <div style={{ color: '#1F2937' }}>
                          <span style={{ fontWeight: 700, color: '#111827' }}>Certifications: </span>
                          <span>{validCerts.map((c) => c.name.trim()).join(' | ')}</span>
                        </div>
                      ) : (
                        validCerts.map((cert) => (
                          <div
                            key={cert.id}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'baseline',
                              gap: '12px',
                            }}
                          >
                            <span style={{ color: '#1F2937' }}>
                              <span style={{ fontWeight: 700, color: '#111827' }}>{cert.name.trim()}</span>
                              {cert.issuer.trim() ? ` — ${cert.issuer.trim()}` : ''}
                              {cert.credentialIdOrUrl.trim() ? ` (${cert.credentialIdOrUrl.trim()})` : ''}
                            </span>
                            {cert.issueDate.trim() && (
                              <span
                                style={{
                                  fontSize: `${Math.max(8.5, settings.bodyFontSize - 0.5)}pt`,
                                  fontWeight: 500,
                                  color: '#374151',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {cert.issueDate.trim()}
                              </span>
                            )}
                          </div>
                        ))
                      )}

                      {hasScope && (
                        <div style={{ color: '#1F2937', marginTop: validCerts.length > 0 ? '2px' : '0' }}>
                          <span style={{ fontWeight: 700, color: '#111827' }}>Internship Scope: </span>
                          <span>{resume.internshipScope?.trim()}</span>
                        </div>
                      )}
                    </div>
                  </section>
                );
              }

              return null;
            })}
          </div>
        </article>
      </div>
    </div>
  );
};
