import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';
import { ResumeData, ResumeSettings } from '../types/resume';
import { RECOMMENDED_SECTION_TITLES } from '../utils/atsAnalyzer';

function sanitizeWinAnsi(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/\u00B7/g, '·')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

function formatDisplayUrl(url: string): string {
  return url
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '');
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function getSafeFileBase(resume: ResumeData): string {
  const name = resume.contact.fullName.trim() || 'Resume';
  return name.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'Resume';
}

function wrapTextToLines(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = sanitizeWinAnsi(text);
  const paragraphs = safe.split(/\n/);
  const result: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;

    let currentLine = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${currentLine} ${words[i]}`;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        currentLine = candidate;
      } else {
        result.push(currentLine);
        currentLine = words[i];
      }
    }
    result.push(currentLine);
  }
  return result;
}

export async function exportToPDF(resume: ResumeData, settings: ResumeSettings): Promise<void> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`${resume.contact.fullName || 'Resume'} - Resume`);
  pdfDoc.setCreator('ClearFolio ATS Resume Builder');

  const isSerif =
    settings.fontFamily === 'Georgia' ||
    settings.fontFamily === 'Times New Roman' ||
    (settings.template === 'minimalist-academic' && settings.fontFamily === 'Inter');
  const regularFont = await pdfDoc.embedFont(
    isSerif ? StandardFonts.TimesRoman : StandardFonts.Helvetica
  );
  const boldFont = await pdfDoc.embedFont(
    isSerif ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold
  );
  const italicFont = await pdfDoc.embedFont(
    isSerif ? StandardFonts.TimesRomanItalic : StandardFonts.HelveticaOblique
  );

  // Dimensions in points (72 pt = 1 inch)
  const pageWidth = settings.paperSize === 'a4' ? 595.28 : 612;
  const pageHeight = settings.paperSize === 'a4' ? 841.89 : 792;
  const margin = settings.marginInches * 72;
  const contentWidth = pageWidth - margin * 2;

  const isExecProjects = settings.template === 'executive-projects';
  const bodySize = settings.bodyFontSize;
  const headingSize = Math.max(9.5, settings.headingFontSize - 3.5);
  const nameSize = settings.headingFontSize + (isExecProjects ? 5 : 6);
  const lineSpacing = bodySize * settings.lineHeight;

  const primaryColor = rgb(0.07, 0.09, 0.13);
  const mutedColor = rgb(0.28, 0.32, 0.38);
  const ruleColor = rgb(0.15, 0.18, 0.22);

  let page: PDFPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  const ensureSpace = (needed: number) => {
    if (y - needed < margin) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }
  };

  const drawTextLine = (
    text: string,
    opts: {
      x?: number;
      font?: PDFFont;
      size?: number;
      color?: ReturnType<typeof rgb>;
      alignRight?: boolean;
    } = {}
  ) => {
    const f = opts.font ?? regularFont;
    const s = opts.size ?? bodySize;
    const c = opts.color ?? primaryColor;
    const safe = sanitizeWinAnsi(text);
    const xPos = opts.alignRight
      ? pageWidth - margin - f.widthOfTextAtSize(safe, s)
      : (opts.x ?? margin);
    page.drawText(safe, { x: xPos, y, font: f, size: s, color: c });
  };

  const drawWrapped = (
    text: string,
    opts: {
      x?: number;
      maxWidth?: number;
      font?: PDFFont;
      size?: number;
      color?: ReturnType<typeof rgb>;
      bullet?: boolean;
    } = {}
  ) => {
    const f = opts.font ?? regularFont;
    const s = opts.size ?? bodySize;
    const c = opts.color ?? primaryColor;
    const xStart = opts.x ?? margin;
    const widthAvail = opts.maxWidth ?? contentWidth - (xStart - margin);
    const lines = wrapTextToLines(text, f, s, widthAvail);

    lines.forEach((line, idx) => {
      ensureSpace(lineSpacing);
      if (opts.bullet && idx === 0) {
        page.drawText('-', { x: xStart - 10, y, font: boldFont, size: s, color: c });
      }
      page.drawText(line, { x: xStart, y, font: f, size: s, color: c });
      y -= lineSpacing;
    });
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(headingSize + 18);
    y -= 5;
    const upper = sanitizeWinAnsi(title.toUpperCase());
    page.drawText(upper, {
      x: margin,
      y,
      font: boldFont,
      size: headingSize,
      color: primaryColor,
    });
    y -= 4;
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageWidth - margin, y },
      thickness: settings.template === 'modern-tech' ? 1.25 : 0.85,
      color: ruleColor,
    });
    y -= lineSpacing;
  };

  // Header / Contact Info
  const c = resume.contact;
  const isCentered =
    settings.template === 'classic-executive' || settings.template === 'minimalist-academic';

  if (c.fullName.trim()) {
    ensureSpace(nameSize + 8);
    const safeName = sanitizeWinAnsi(c.fullName.trim());
    const nameX = isCentered
      ? (pageWidth - boldFont.widthOfTextAtSize(safeName, nameSize)) / 2
      : margin;
    page.drawText(safeName, {
      x: Math.max(margin, nameX),
      y,
      font: boldFont,
      size: nameSize,
      color: primaryColor,
    });
    y -= nameSize + 1;
  }

  if (c.targetTitle.trim()) {
    const safeTitle = sanitizeWinAnsi(c.targetTitle.trim());
    const titleSize = bodySize + (isExecProjects ? 0.25 : 1);
    const titleX = isCentered
      ? (pageWidth - regularFont.widthOfTextAtSize(safeTitle, titleSize)) / 2
      : margin;
    page.drawText(safeTitle, {
      x: Math.max(margin, titleX),
      y,
      font: isExecProjects ? regularFont : boldFont,
      size: titleSize,
      color: isExecProjects ? primaryColor : mutedColor,
    });
    y -= titleSize + 3;
  }

  const contactItems = [
    c.location,
    c.phone,
    c.email,
    c.linkedinUrl ? formatDisplayUrl(c.linkedinUrl) : '',
    c.portfolioUrl ? formatDisplayUrl(c.portfolioUrl) : '',
  ]
    .map((x) => x.trim())
    .filter(Boolean);

  if (contactItems.length > 0) {
    const contactLine = contactItems.join(' | ');
    const contactSize = Math.max(8.2, bodySize - (isExecProjects ? 1.5 : 1));
    const contactLines = wrapTextToLines(contactLine, regularFont, contactSize, contentWidth);
    for (const line of contactLines) {
      ensureSpace(lineSpacing);
      const cx = isCentered
        ? (pageWidth - regularFont.widthOfTextAtSize(line, contactSize)) / 2
        : margin;
      page.drawText(line, {
        x: Math.max(margin, cx),
        y,
        font: regularFont,
        size: contactSize,
        color: mutedColor,
      });
      y -= lineSpacing - 1.5;
    }
    if (isExecProjects) {
      y -= 2;
      page.drawLine({
        start: { x: margin, y },
        end: { x: pageWidth - margin, y },
        thickness: 1.1,
        color: ruleColor,
      });
      y -= 6;
    } else {
      y -= 3;
    }
  }

  // Sections in configured order
  for (const sec of resume.sections) {
    if (!sec.visible) continue;
    const title = sec.customTitle.trim() || RECOMMENDED_SECTION_TITLES[sec.id];

    if (sec.id === 'summary' && resume.summary.trim()) {
      drawSectionHeading(title);
      drawWrapped(resume.summary.trim());
      y -= 2;
    } else if (sec.id === 'experience') {
      const valid = resume.experience.filter((e) => e.jobTitle.trim() || e.company.trim());
      if (valid.length === 0) continue;
      drawSectionHeading(title);
      for (const exp of valid) {
        ensureSpace(lineSpacing * 2.5);
        const dateStr = `${exp.startDate || 'MM/YYYY'} - ${exp.current ? 'Present' : exp.endDate || 'MM/YYYY'}`;
        drawTextLine(exp.jobTitle.trim() || 'Role', { font: boldFont, size: bodySize + 0.25 });
        drawTextLine(dateStr, { font: boldFont, size: bodySize - 0.5, color: primaryColor, alignRight: true });
        y -= lineSpacing;

        if (exp.company.trim() || exp.location.trim()) {
          if (exp.company.trim()) {
            drawTextLine(exp.company.trim(), {
              font: settings.template === 'modern-tech' || isExecProjects ? regularFont : italicFont,
              size: bodySize,
              color: mutedColor,
            });
          }
          if (exp.location.trim()) {
            drawTextLine(exp.location.trim(), {
              font: regularFont,
              size: bodySize - 0.5,
              color: mutedColor,
              alignRight: true,
            });
          }
          y -= lineSpacing;
        }

        for (const b of exp.bullets) {
          if (b.text.trim()) {
            drawWrapped(b.text.trim(), { x: margin + 12, bullet: true });
          }
        }
        y -= 4;
      }
    } else if (sec.id === 'skills') {
      const validGroups = resume.skills.filter((g) => g.items.length > 0);
      if (validGroups.length === 0) continue;
      drawSectionHeading(title);
      for (const g of validGroups) {
        drawWrapped(`${g.name.trim()}: ${g.items.join(', ')}`);
      }
      y -= 2;
    } else if (sec.id === 'education') {
      const valid = resume.education.filter((e) => e.institution.trim() || e.degree.trim());
      if (valid.length === 0) continue;
      drawSectionHeading(title);
      for (const edu of valid) {
        ensureSpace(lineSpacing * 2);
        const degreeLine = [edu.degree, edu.major].filter((x) => x.trim()).join(' in ');
        drawTextLine(degreeLine || edu.institution.trim(), { font: boldFont });
        if (edu.graduationDate.trim()) {
          drawTextLine(edu.graduationDate.trim(), {
            font: boldFont,
            size: bodySize - 0.5,
            color: primaryColor,
            alignRight: true,
          });
        }
        y -= lineSpacing;

        const instText = [edu.institution.trim(), edu.location.trim()].filter(Boolean).join(' - ');
        const gpaPart = edu.gpa?.trim()
          ? edu.gpa.trim().toLowerCase().includes('cgpa') || edu.gpa.trim().toLowerCase().includes('gpa')
            ? edu.gpa.trim()
            : `CGPA: ${edu.gpa.trim()}`
          : '';

        if (instText || gpaPart) {
          const safeGpa = sanitizeWinAnsi(gpaPart);
          const gpaWidth = safeGpa ? regularFont.widthOfTextAtSize(safeGpa, bodySize - 0.5) : 0;
          const availInstWidth = safeGpa ? contentWidth - gpaWidth - 16 : contentWidth;
          const instLines = instText
            ? wrapTextToLines(instText, regularFont, bodySize, availInstWidth)
            : [];

          if (instLines.length <= 1) {
            if (instLines[0]) {
              drawTextLine(instLines[0], { font: regularFont, color: mutedColor });
            }
            if (safeGpa) {
              drawTextLine(safeGpa, { font: regularFont, size: bodySize - 0.5, color: primaryColor, alignRight: true });
            }
            y -= lineSpacing;
          } else {
            // Wrap institution cleanly on its own lines, then place CGPA on the final line or below
            drawWrapped(instText, { color: mutedColor });
            if (safeGpa) {
              ensureSpace(lineSpacing);
              drawTextLine(safeGpa, { font: regularFont, size: bodySize - 0.5, color: primaryColor });
              y -= lineSpacing;
            }
          }
        }

        if (edu.coursework?.trim()) {
          drawWrapped(`Relevant Coursework: ${edu.coursework.trim()}`);
        }
        y -= 3;
      }
    } else if (sec.id === 'projects') {
      const valid = resume.projects.filter((p) => p.name.trim());
      if (valid.length === 0) continue;
      drawSectionHeading(title);
      for (const proj of valid) {
        ensureSpace(lineSpacing * 2);
        const rightTag = sanitizeWinAnsi(
          [proj.role.trim(), proj.date?.trim()].filter(Boolean).join(' · ') ||
            (proj.link.trim() ? formatDisplayUrl(proj.link) : '')
        );
        const tagSize = Math.max(8, bodySize - 0.75);
        const tagWidth = rightTag ? regularFont.widthOfTextAtSize(rightTag, tagSize) : 0;
        const nameMaxWidth = rightTag ? contentWidth - tagWidth - 14 : contentWidth;
        const projTitleSize = isExecProjects ? Math.max(9, bodySize - 0.5) : bodySize;
        const nameLines = wrapTextToLines(proj.name.trim(), boldFont, projTitleSize, nameMaxWidth);

        nameLines.forEach((line, idx) => {
          ensureSpace(lineSpacing);
          page.drawText(line, { x: margin, y, font: boldFont, size: projTitleSize, color: primaryColor });
          if (idx === 0 && rightTag) {
            drawTextLine(rightTag, { font: regularFont, size: tagSize, color: mutedColor, alignRight: true });
          }
          y -= lineSpacing;
        });

        if (proj.description?.trim()) {
          drawWrapped(proj.description.trim());
        }

        if (proj.focus?.trim()) {
          drawWrapped(`Focus: ${proj.focus.trim()}`, {
            size: Math.max(8, bodySize - 0.75),
            color: mutedColor,
          });
        }

        const subParts = [
          proj.techStack.trim() ? `Tech Stack: ${proj.techStack.trim()}` : '',
          proj.role.trim() && proj.link.trim() ? formatDisplayUrl(proj.link) : '',
        ].filter(Boolean);

        if (subParts.length > 0) {
          drawWrapped(subParts.join('  |  '), {
            size: Math.max(8, bodySize - 0.75),
            color: mutedColor,
          });
        }
        for (const b of proj.bullets) {
          if (b.text.trim()) {
            drawWrapped(b.text.trim(), { x: margin + 12, bullet: true });
          }
        }
        y -= isExecProjects ? 3 : 4;
      }
    } else if (sec.id === 'certifications') {
      const valid = resume.certifications.filter((cert) => cert.name.trim());
      const hasScope = Boolean(resume.internshipScope?.trim());
      if (valid.length === 0 && !hasScope) continue;
      drawSectionHeading(title);

      const isCompactCertList =
        valid.length > 0 &&
        valid.every((cert) => !cert.issuer.trim() && !cert.issueDate.trim() && !cert.credentialIdOrUrl.trim());

      if (isCompactCertList) {
        drawWrapped(`Certifications: ${valid.map((cert) => cert.name.trim()).join(' | ')}`);
      } else {
        for (const cert of valid) {
          ensureSpace(lineSpacing);
          const mainText = [
            cert.name.trim(),
            cert.issuer.trim() ? ` - ${cert.issuer.trim()}` : '',
            cert.credentialIdOrUrl.trim() ? ` (${cert.credentialIdOrUrl.trim()})` : '',
          ].join('');
          drawTextLine(mainText, { font: regularFont });
          if (cert.issueDate.trim()) {
            drawTextLine(cert.issueDate.trim(), {
              font: regularFont,
              size: bodySize - 0.5,
              color: mutedColor,
              alignRight: true,
            });
          }
          y -= lineSpacing;
        }
      }

      if (hasScope) {
        drawWrapped(`Internship Scope: ${resume.internshipScope?.trim()}`);
      }
    }
  }

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
  triggerDownload(blob, `${getSafeFileBase(resume)}_ATS_Resume.pdf`);
}

export async function exportToDOCX(resume: ResumeData, settings: ResumeSettings): Promise<void> {
  const font = settings.fontFamily;
  const bodyHalfPt = Math.round(settings.bodyFontSize * 2);
  const headingHalfPt = Math.round(Math.max(19, (settings.headingFontSize - 3.5) * 2));
  const nameHalfPt = Math.round((settings.headingFontSize + 5) * 2);
  const marginTwips = Math.round(settings.marginInches * 1440);
  const isCentered =
    settings.template === 'classic-executive' || settings.template === 'minimalist-academic';
  const isExecProjects = settings.template === 'executive-projects';

  const children: Paragraph[] = [];
  const c = resume.contact;

  if (c.fullName.trim()) {
    children.push(
      new Paragraph({
        alignment: isCentered ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: c.fullName.trim(),
            bold: true,
            size: nameHalfPt,
            font,
            color: '111827',
          }),
        ],
      })
    );
  }

  if (c.targetTitle.trim()) {
    children.push(
      new Paragraph({
        alignment: isCentered ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: c.targetTitle.trim(),
            bold: !isExecProjects,
            size: bodyHalfPt + (isExecProjects ? 1 : 2),
            font,
            color: isExecProjects ? '1F2937' : '334155',
          }),
        ],
      })
    );
  }

  const contactItems = [
    c.location,
    c.phone,
    c.email,
    c.linkedinUrl ? formatDisplayUrl(c.linkedinUrl) : '',
    c.portfolioUrl ? formatDisplayUrl(c.portfolioUrl) : '',
  ]
    .map((x) => x.trim())
    .filter(Boolean);

  if (contactItems.length > 0) {
    children.push(
      new Paragraph({
        alignment: isCentered ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 140 },
        border: isExecProjects
          ? {
              bottom: {
                color: '1F2937',
                space: 4,
                style: BorderStyle.SINGLE,
                size: 8,
              },
            }
          : undefined,
        children: [
          new TextRun({
            text: contactItems.join(' | '),
            size: bodyHalfPt - 2,
            font,
            color: '4B5563',
          }),
        ],
      })
    );
  }

  const addSectionHeader = (title: string) => {
    children.push(
      new Paragraph({
        spacing: { before: 150, after: 70 },
        border: {
          bottom: {
            color: '374151',
            space: 2,
            style: BorderStyle.SINGLE,
            size: 6,
          },
        },
        children: [
          new TextRun({
            text: title.toUpperCase(),
            bold: true,
            size: headingHalfPt,
            font,
            color: '111827',
          }),
        ],
      })
    );
  };

  for (const sec of resume.sections) {
    if (!sec.visible) continue;
    const title = sec.customTitle.trim() || RECOMMENDED_SECTION_TITLES[sec.id];

    if (sec.id === 'summary' && resume.summary.trim()) {
      addSectionHeader(title);
      children.push(
        new Paragraph({
          spacing: { after: 90, line: Math.round(settings.lineHeight * 240) },
          children: [new TextRun({ text: resume.summary.trim(), size: bodyHalfPt, font })],
        })
      );
    } else if (sec.id === 'experience') {
      const valid = resume.experience.filter((e) => e.jobTitle.trim() || e.company.trim());
      if (valid.length === 0) continue;
      addSectionHeader(title);

      for (const exp of valid) {
        const dateRange = `${exp.startDate || 'MM/YYYY'} - ${exp.current ? 'Present' : exp.endDate || 'MM/YYYY'}`;
        children.push(
          new Paragraph({
            spacing: { before: 70, after: 20 },
            children: [
              new TextRun({ text: exp.jobTitle.trim() || 'Role', bold: true, size: bodyHalfPt + 1, font }),
              new TextRun({ text: `  |  ${dateRange}`, size: bodyHalfPt - 1, font, color: '374151' }),
            ],
          })
        );

        const companyLine = [exp.company.trim(), exp.location.trim()].filter(Boolean).join(' — ');
        if (companyLine) {
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [new TextRun({ text: companyLine, size: bodyHalfPt, font, color: '374151' })],
            })
          );
        }

        for (const b of exp.bullets) {
          if (b.text.trim()) {
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 35, line: Math.round(settings.lineHeight * 240) },
                children: [new TextRun({ text: b.text.trim(), size: bodyHalfPt, font })],
              })
            );
          }
        }
      }
    } else if (sec.id === 'skills') {
      const validGroups = resume.skills.filter((g) => g.items.length > 0);
      if (validGroups.length === 0) continue;
      addSectionHeader(title);
      for (const g of validGroups) {
        children.push(
          new Paragraph({
            spacing: { after: 45 },
            children: [
              new TextRun({ text: `${g.name.trim()}: `, bold: true, size: bodyHalfPt, font }),
              new TextRun({ text: g.items.join(', '), size: bodyHalfPt, font }),
            ],
          })
        );
      }
    } else if (sec.id === 'education') {
      const valid = resume.education.filter((e) => e.institution.trim() || e.degree.trim());
      if (valid.length === 0) continue;
      addSectionHeader(title);
      for (const edu of valid) {
        const deg = [edu.degree, edu.major].filter((x) => x.trim()).join(' in ');
        children.push(
          new Paragraph({
            spacing: { before: 55, after: 20 },
            children: [
              new TextRun({ text: deg || edu.institution.trim(), bold: true, size: bodyHalfPt, font }),
              ...(edu.graduationDate.trim()
                ? [new TextRun({ text: `  |  ${edu.graduationDate.trim()}`, bold: true, size: bodyHalfPt - 1, font, color: '1F2937' })]
                : []),
            ],
          })
        );
        const instHeader = [edu.institution.trim(), edu.location.trim()].filter(Boolean).join(' — ');
        const gpaPart = edu.gpa?.trim()
          ? edu.gpa.trim().toLowerCase().includes('cgpa') || edu.gpa.trim().toLowerCase().includes('gpa')
            ? edu.gpa.trim()
            : `CGPA: ${edu.gpa.trim()}`
          : '';
        const sub = [instHeader, gpaPart].filter(Boolean).join('  |  ');
        if (sub) {
          children.push(
            new Paragraph({
              spacing: { after: 30 },
              children: [new TextRun({ text: sub, size: bodyHalfPt, font, color: '374151' })],
            })
          );
        }
        if (edu.coursework?.trim()) {
          children.push(
            new Paragraph({
              spacing: { after: 50 },
              children: [new TextRun({ text: `Relevant Coursework: ${edu.coursework.trim()}`, size: bodyHalfPt, font })],
            })
          );
        }
      }
    } else if (sec.id === 'projects') {
      const valid = resume.projects.filter((p) => p.name.trim());
      if (valid.length === 0) continue;
      addSectionHeader(title);
      for (const proj of valid) {
        const rightMeta =
          [proj.role.trim(), proj.date?.trim()].filter(Boolean).join(' · ') ||
          (proj.link.trim() ? formatDisplayUrl(proj.link) : '');
        children.push(
          new Paragraph({
            spacing: { before: 65, after: 20 },
            children: [
              new TextRun({
                text: proj.name.trim(),
                bold: true,
                size: bodyHalfPt,
                font,
              }),
              ...(rightMeta
                ? [new TextRun({ text: `  |  ${rightMeta}`, size: bodyHalfPt - 1, font, color: '4B5563' })]
                : []),
            ],
          })
        );
        if (proj.description?.trim()) {
          children.push(
            new Paragraph({
              spacing: { after: 25 },
              children: [new TextRun({ text: proj.description.trim(), size: bodyHalfPt, font })],
            })
          );
        }
        if (proj.focus?.trim()) {
          children.push(
            new Paragraph({
              spacing: { after: 25 },
              children: [
                new TextRun({ text: 'Focus: ', bold: true, size: bodyHalfPt - 1, font, color: '374151' }),
                new TextRun({ text: proj.focus.trim(), size: bodyHalfPt - 1, font, color: '4B5563' }),
              ],
            })
          );
        }
        const subParts = [
          proj.techStack.trim() ? `Tech Stack: ${proj.techStack.trim()}` : '',
          proj.role.trim() && proj.link.trim() ? formatDisplayUrl(proj.link) : '',
        ].filter(Boolean);
        if (subParts.length > 0) {
          children.push(
            new Paragraph({
              spacing: { after: 25 },
              children: [new TextRun({ text: subParts.join('  |  '), size: bodyHalfPt - 1, font, color: '4B5563' })],
            })
          );
        }
        for (const b of proj.bullets) {
          if (b.text.trim()) {
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 35 },
                children: [new TextRun({ text: b.text.trim(), size: bodyHalfPt, font })],
              })
            );
          }
        }
      }
    } else if (sec.id === 'certifications') {
      const valid = resume.certifications.filter((cert) => cert.name.trim());
      const hasScope = Boolean(resume.internshipScope?.trim());
      if (valid.length === 0 && !hasScope) continue;
      addSectionHeader(title);

      const isCompactCertList =
        valid.length > 0 &&
        valid.every((cert) => !cert.issuer.trim() && !cert.issueDate.trim() && !cert.credentialIdOrUrl.trim());

      if (isCompactCertList) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: 'Certifications: ', bold: true, size: bodyHalfPt, font }),
              new TextRun({ text: valid.map((cert) => cert.name.trim()).join(' | '), size: bodyHalfPt, font }),
            ],
          })
        );
      } else {
        for (const cert of valid) {
          const line = [
            cert.name.trim(),
            cert.issuer.trim() ? ` — ${cert.issuer.trim()}` : '',
            cert.credentialIdOrUrl.trim() ? ` (${cert.credentialIdOrUrl.trim()})` : '',
            cert.issueDate.trim() ? `  |  ${cert.issueDate.trim()}` : '',
          ].join('');
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [new TextRun({ text: line, size: bodyHalfPt, font })],
            })
          );
        }
      }

      if (hasScope) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: 'Internship Scope: ', bold: true, size: bodyHalfPt, font }),
              new TextRun({ text: resume.internshipScope?.trim() ?? '', size: bodyHalfPt, font }),
            ],
          })
        );
      }
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size:
              settings.paperSize === 'a4'
                ? { width: 11906, height: 16838 }
                : { width: 12240, height: 15840 },
            margin: {
              top: marginTwips,
              bottom: marginTwips,
              left: marginTwips,
              right: marginTwips,
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  triggerDownload(blob, `${getSafeFileBase(resume)}_ATS_Resume.docx`);
}

export function exportToJSON(resume: ResumeData, settings: ResumeSettings): void {
  const payload = JSON.stringify({ version: 1, resume, settings }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  triggerDownload(blob, `${getSafeFileBase(resume)}_Backup.json`);
}

export async function importFromJSON(
  file: File
): Promise<{ resume: ResumeData; settings?: ResumeSettings }> {
  const text = await file.text();
  const parsed = JSON.parse(text);
  if (parsed && parsed.resume && parsed.resume.contact && Array.isArray(parsed.resume.sections)) {
    return { resume: parsed.resume as ResumeData, settings: parsed.settings as ResumeSettings | undefined };
  }
  if (parsed && parsed.contact && Array.isArray(parsed.sections)) {
    return { resume: parsed as ResumeData };
  }
  throw new Error('Invalid ClearFolio JSON backup file.');
}
