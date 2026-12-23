import type {FrameItem} from './FramesLayersTree';

export type Format = 'Print PDF' | 'PNG' | 'JPG';

export type ColourStandard =
  | 'CMYK (no standard)'
  | 'PDF/X-4 · PSO Coated v3 (FOGRA51)';

export const COLOUR_STANDARDS: ColourStandard[] = [
  'CMYK (no standard)',
  'PDF/X-4 · PSO Coated v3 (FOGRA51)',
];

export const INITIAL_DOC_REVISION = 100;

export interface ExportConfig {
  format: Format;
  marks: boolean;
  standard: ColourStandard;
  scope: 'all' | 'range';
  first: number;
  last: number;
  quality: number;
}

export interface EditionItem {
  number: number;
  type: Format;
  detail: string;
  meta: string;
  exportedAt: string;
  exportedBy: string;
  size: string;
  revision: number;
  changes: number;
  isCurrent?: boolean;
  config?: ExportConfig;
}

export interface ActiveExportJob {
  id: string;
  format: Format;
  config: ExportConfig;
  editionNumber: number;
  docRevision: number;
  pageCount: number;
  estimatedSize: string;
  status: 'running' | 'failed';
  progress: number;
  stageLabel: string;
  errorMessage?: string;
  generatedEdition?: EditionItem;
  startedAt: number;
  durationMs: number;
}

export interface PreflightIssue {
  id: string;
  severity: 'warning' | 'error' | 'info' | 'unchecked';
  mandatory?: boolean;
  title: string;
  detail: string;
  findingsCount: number;
  pageIndex: number;
  frameIndex?: number;
}

export interface ExportPreflightResult {
  errors: PreflightIssue[];
  uncheckedMandatory: PreflightIssue[];
  warnings: PreflightIssue[];
  infos: PreflightIssue[];
  uncheckedOptional: PreflightIssue[];
  totalWarningFindings: number;
  scopeSummary: string;
  excludedNote: string | null;
}

export interface ExportDocumentSnapshot {
  pages: number;
  headline: string;
  dealerName: string;
  imageSources: Record<number, string>;
  frames: FrameItem[];
  preflightFindingsVisible: boolean;
  online?: boolean;
}

export const INITIAL_EDITIONS: EditionItem[] = [
  {
    number: 3,
    type: 'Print PDF',
    detail: 'with print marks · PDF/X-4 · PSO Coated v3 (FOGRA51)',
    meta: '03 Dec 2026, 17:18 · superadmin · 6.8 MB',
    exportedAt: '03 Dec 2026, 17:18',
    exportedBy: 'superadmin',
    size: '6.8 MB',
    revision: INITIAL_DOC_REVISION - 6,
    changes: 6,
    config: {
      format: 'Print PDF',
      marks: true,
      standard: 'PDF/X-4 · PSO Coated v3 (FOGRA51)',
      scope: 'all',
      first: 1,
      last: 12,
      quality: 85,
    },
  },
  {
    number: 2,
    type: 'PNG',
    detail: '300 dpi · for print',
    meta: '03 Dec 2026, 17:16 · superadmin · 42.0 MB',
    exportedAt: '03 Dec 2026, 17:16',
    exportedBy: 'superadmin',
    size: '42.0 MB',
    revision: INITIAL_DOC_REVISION,
    changes: 0,
    isCurrent: true,
    config: {
      format: 'PNG',
      marks: true,
      standard: 'CMYK (no standard)',
      scope: 'all',
      first: 1,
      last: 12,
      quality: 85,
    },
  },
  {
    number: 1,
    type: 'Print PDF',
    detail: 'with print marks · PDF/X-4 · PSO Coated v3 (FOGRA51)',
    meta: '30 Nov 2026, 16:39 · superadmin · 6.7 MB',
    exportedAt: '30 Nov 2026, 16:39',
    exportedBy: 'superadmin',
    size: '6.7 MB',
    revision: INITIAL_DOC_REVISION - 92,
    changes: 92,
    config: {
      format: 'Print PDF',
      marks: true,
      standard: 'PDF/X-4 · PSO Coated v3 (FOGRA51)',
      scope: 'all',
      first: 1,
      last: 12,
      quality: 85,
    },
  },
];

export function normalizeStandard(value?: string): ColourStandard {
  if (
    value === 'PDF/X-4 · PSO Coated v3 (FOGRA51)' ||
    value === 'PSO Coated v3 (FOGRA51)'
  ) {
    return 'PDF/X-4 · PSO Coated v3 (FOGRA51)';
  }
  return 'CMYK (no standard)';
}

export function createDefaultConfig(format: Format, pages: number): ExportConfig {
  return {
    format,
    marks: true,
    standard:
      format === 'Print PDF'
        ? 'PDF/X-4 · PSO Coated v3 (FOGRA51)'
        : 'CMYK (no standard)',
    scope: 'all',
    first: 1,
    last: Math.max(1, pages),
    quality: 85,
  };
}

export function deriveLatestExportConfig(editions: EditionItem[]): ExportConfig | null {
  const sorted = [...editions].sort((a, b) => b.number - a.number);
  for (const edition of sorted) {
    if (edition.config) {
      return {
        ...edition.config,
        standard: normalizeStandard(edition.config.standard),
      };
    }
  }
  return null;
}

export function getLatestFormatSubtitle(editions: EditionItem[], format: Format): string {
  const match = [...editions]
    .filter((item) => item.type === format)
    .sort((a, b) => b.number - a.number)[0];
  if (!match) return 'Not exported yet';
  return `Edition ${match.number} · ${match.exportedAt}`;
}

export function getEditionStatus(
  edition: EditionItem,
  currentRevision: number,
): {isCurrent: boolean; changes: number} {
  const delta = Math.max(0, currentRevision - edition.revision);
  return {isCurrent: delta === 0, changes: delta};
}

export function getExportFormatShortName(format: Format): 'PDF' | 'PNG' | 'JPG' {
  return format === 'Print PDF' ? 'PDF' : format;
}

export function getExportModalTitle(format: Format): string {
  return `Export ${format}`;
}

export function getExportPrimaryLabel(format: Format): string {
  return `Export ${getExportFormatShortName(format)}`;
}

export function getQuickExportLabel(format: Format): string {
  return `Quick Export ${getExportFormatShortName(format)}`;
}

export function formatQuickExportSummary(config: ExportConfig, totalPages: number): string {
  if (config.format === 'Print PDF') {
    const marksLabel = config.marks ? 'Print marks on' : 'Print marks off';
    return `All ${totalPages} pages · ${normalizeStandard(config.standard)} · ${marksLabel}`;
  }
  const pagesLabel =
    config.scope === 'all'
      ? `All ${totalPages} pages`
      : config.first === config.last
        ? `Page ${config.first}`
        : `Pages ${config.first}–${config.last}`;
  if (config.format === 'JPG') {
    return `${pagesLabel} · 300 dpi · Quality ${config.quality}`;
  }
  return `${pagesLabel} · 300 dpi · For print`;
}

export function getSelectedPageCount(config: ExportConfig, totalPages: number): number {
  if (config.format === 'Print PDF' || config.scope === 'all') return totalPages;
  if (
    !Number.isInteger(config.first) ||
    !Number.isInteger(config.last) ||
    config.first < 1 ||
    config.last > totalPages ||
    config.first > config.last
  ) {
    return totalPages;
  }
  return config.last - config.first + 1;
}

export function validateExportConfig(config: ExportConfig, totalPages: number): string | null {
  if (config.format === 'Print PDF') {
    if (!COLOUR_STANDARDS.includes(config.standard)) {
      return 'The previously selected colour standard is no longer available. Choose a supported standard to continue.';
    }
    return null;
  }
  if (config.scope === 'range') {
    if (!Number.isInteger(config.first) || !Number.isInteger(config.last)) {
      return 'Enter whole page numbers for both From and To.';
    }
    if (config.first < 1) {
      return 'First page cannot be less than 1.';
    }
    if (config.last > totalPages) {
      return `Last page cannot exceed ${totalPages}.`;
    }
    if (config.first > config.last) {
      return 'First page cannot exceed the last page.';
    }
  }
  if (
    config.format === 'JPG' &&
    (!Number.isFinite(config.quality) || config.quality < 1 || config.quality > 100)
  ) {
    return 'JPG quality must be between 1 and 100.';
  }
  return null;
}

export function estimateExportDurationSeconds(
  config: ExportConfig,
  totalPages: number,
  observedSecondsByFormat?: Partial<Record<Format, number>>,
): number {
  const baseDefault =
    config.format === 'Print PDF' ? 12 : config.format === 'PNG' ? 7 : 21;
  const base = observedSecondsByFormat?.[config.format] ?? baseDefault;
  if (config.format === 'Print PDF' || config.scope === 'all' || totalPages <= 0) {
    return Math.max(1, Math.round(base));
  }
  const count = getSelectedPageCount(config, totalPages);
  if (count >= totalPages) return Math.max(1, Math.round(base));
  const scaled = Math.max(2, Math.round((base * count) / totalPages));
  return scaled;
}

export function estimateExportSize(config: ExportConfig, totalPages: number): string {
  const pageCount = getSelectedPageCount(config, totalPages);
  if (config.format === 'Print PDF') return `${(5.4 + pageCount * 0.14).toFixed(1)} MB`;
  if (config.format === 'PNG') return `${(pageCount * 3.5).toFixed(1)} MB`;
  return `${(pageCount * (0.35 + (config.quality / 100) * 0.2)).toFixed(1)} MB`;
}

export function formatEditionTimestamp(date: Date): string {
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const day = String(date.getDate()).padStart(2, '0');
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const mins = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year}, ${hours}:${mins}`;
}

export function buildEditionItem(
  config: ExportConfig,
  editionNumber: number,
  totalPages: number,
  revision: number,
): EditionItem {
  const size = estimateExportSize(config, totalPages);
  const pageRangeSuffix =
    config.format !== 'Print PDF' && config.scope === 'range'
      ? ` · ${
          config.first === config.last
            ? `page ${config.first}`
            : `pages ${config.first}–${config.last}`
        }`
      : '';
  const standard = normalizeStandard(config.standard);
  const detail =
    config.format === 'Print PDF'
      ? `${config.marks ? 'with print marks' : 'no print marks'} · ${standard}`
      : config.format === 'JPG'
        ? `300 dpi · quality ${config.quality} · for print${pageRangeSuffix}`
        : `300 dpi · for print${pageRangeSuffix}`;

  const exportedAt = formatEditionTimestamp(new Date());
  const exportedBy = 'superadmin';

  return {
    number: editionNumber,
    type: config.format,
    detail,
    meta: `${exportedAt} · ${exportedBy} · ${size}`,
    exportedAt,
    exportedBy,
    size,
    revision,
    changes: 0,
    isCurrent: true,
    config: {...config, standard},
  };
}

function pageRangeIntersects(
  config: ExportConfig,
  totalPages: number,
  affectedPages: number[],
): number[] {
  if (config.format === 'Print PDF' || config.scope === 'all') {
    return affectedPages.filter((p) => p >= 1 && p <= totalPages);
  }
  if (!Number.isInteger(config.first) || !Number.isInteger(config.last)) {
    return affectedPages.filter((p) => p >= 1 && p <= totalPages);
  }
  return affectedPages.filter((p) => p >= config.first && p <= config.last);
}

export function evaluateExportPreflight(
  doc: ExportDocumentSnapshot,
  config: ExportConfig,
): ExportPreflightResult {
  const errors: PreflightIssue[] = [];
  const uncheckedMandatory: PreflightIssue[] = [];
  const warnings: PreflightIssue[] = [];
  const uncheckedOptional: PreflightIssue[] = [];

  const allPages = Array.from({length: doc.pages}, (_, idx) => idx + 1);
  const includesPageOne = pageRangeIntersects(config, doc.pages, [1]).length > 0;

  const scopeLabel =
    config.format === 'Print PDF' || config.scope === 'all'
      ? `${config.format} · All ${doc.pages} pages`
      : config.first === config.last
        ? `${config.format} · Page ${config.first}`
        : `${config.format} · Pages ${config.first}–${config.last}`;

  // Mandatory unchecked check when offline prevents server-side PDF/X-4 colour standard verification
  const isOnline =
    typeof doc.online === 'boolean'
      ? doc.online
      : typeof navigator !== 'undefined'
        ? navigator.onLine
        : true;
  if (
    !isOnline &&
    config.format === 'Print PDF' &&
    config.standard === 'PDF/X-4 · PSO Coated v3 (FOGRA51)'
  ) {
    uncheckedMandatory.push({
      id: 'unchecked-colour-standard',
      severity: 'unchecked',
      mandatory: true,
      title: 'Colour standard verification pending',
      detail: 'Mandatory PDF/X-4 profile check could not run while offline.',
      findingsCount: 1,
      pageIndex: 0,
    });
  }

  // Blocking errors on live document state
  if (includesPageOne) {
    if (!doc.headline.trim()) {
      errors.push({
        id: 'empty-headline',
        severity: 'error',
        title: 'Empty headline frame',
        detail: 'Page 1 · Title Text Frame has no text content.',
        findingsCount: 1,
        pageIndex: 0,
        frameIndex: 5,
      });
    }
    if (!doc.dealerName.trim()) {
      errors.push({
        id: 'empty-dealer',
        severity: 'error',
        title: 'Missing dealer name',
        detail: 'Page 1 · Dealer Name Frame is required before export.',
        findingsCount: 1,
        pageIndex: 0,
        frameIndex: 2,
      });
    }
    if (!doc.imageSources[0]) {
      errors.push({
        id: 'missing-image-32',
        severity: 'error',
        title: 'Missing linked image',
        detail: 'Page 1 · Image 32 has no assigned image source.',
        findingsCount: 1,
        pageIndex: 0,
        frameIndex: 0,
      });
    }
    if (!doc.imageSources[8]) {
      errors.push({
        id: 'missing-bg-image',
        severity: 'error',
        title: 'Missing background image',
        detail: 'Page 1 · Background image has no assigned source.',
        findingsCount: 1,
        pageIndex: 0,
        frameIndex: 8,
      });
    }
  }

  // Shared preflight warning categories aligned with the editor's Preflight panel
  let excludedBleedCount = 0;
  let excludedRangeCount = 0;

  if (doc.preflightFindingsVisible) {
    // 1. Stand-in typeface (2 findings, page 1)
    if (includesPageOne) {
      warnings.push({
        id: 'stand-in-typeface',
        severity: 'warning',
        title: 'Stand-in typeface',
        detail: '2 findings · Page 1 · Title Text Frame',
        findingsCount: 2,
        pageIndex: 0,
        frameIndex: 5,
      });
    } else {
      excludedRangeCount += 1;
    }

    // 2. Frame past the bleed (18 findings, pages 1-12) — print PDF only
    if (config.format === 'Print PDF') {
      warnings.push({
        id: 'frame-past-bleed',
        severity: 'warning',
        title: 'Frame past the bleed',
        detail: `18 findings · Pages 1–${doc.pages} · Background image`,
        findingsCount: 18,
        pageIndex: 0,
        frameIndex: 8,
      });
    } else {
      excludedBleedCount += 1;
    }

    // 3. Bleed not covered (3 findings, pages 1, 11-12) — print PDF only
    if (config.format === 'Print PDF') {
      warnings.push({
        id: 'bleed-not-covered',
        severity: 'warning',
        title: 'Bleed not covered',
        detail: '3 findings · Pages 1, 11–12 · Background image',
        findingsCount: 3,
        pageIndex: 0,
        frameIndex: 8,
      });
    } else {
      excludedBleedCount += 1;
    }

    // 4. Image resolution (11 findings, pages 1-7, 12)
    const imageResPages = pageRangeIntersects(config, doc.pages, [1, 2, 3, 4, 5, 6, 7, 12]);
    if (imageResPages.length > 0) {
      const scaledFindings =
        config.format === 'Print PDF' || config.scope === 'all'
          ? 11
          : Math.max(1, Math.round((11 * imageResPages.length) / 8));
      warnings.push({
        id: 'image-resolution',
        severity: 'warning',
        title: 'Image resolution',
        detail: `${scaledFindings} ${scaledFindings === 1 ? 'finding' : 'findings'} · ${
          config.scope === 'all' || config.format === 'Print PDF'
            ? 'Pages 1–7, 12'
            : imageResPages.length === 1
              ? `Page ${imageResPages[0]}`
              : `Pages ${imageResPages[0]}–${imageResPages[imageResPages.length - 1]}`
        } · Image 32`,
        findingsCount: scaledFindings,
        pageIndex: imageResPages[0] - 1,
        frameIndex: 0,
      });
    } else {
      excludedRangeCount += 1;
    }

    // 5. Text overflow (2 findings, page 1)
    if (includesPageOne) {
      warnings.push({
        id: 'text-overflow',
        severity: 'warning',
        title: 'Text overflow',
        detail: '2 findings · Page 1 · Title Text Frame',
        findingsCount: 2,
        pageIndex: 0,
        frameIndex: 5,
      });
    } else {
      excludedRangeCount += 1;
    }
  } else if (includesPageOne && doc.headline.trim().length > 42) {
    warnings.push({
      id: 'headline-overflow',
      severity: 'warning',
      title: 'Text overflow',
      detail: '1 finding · Page 1 · Title Text Frame exceeds 2-line length',
      findingsCount: 1,
      pageIndex: 0,
      frameIndex: 5,
    });
  }

  if (includesPageOne) {
    const hiddenPrimary = [0, 2, 5]
      .map((index) => ({index, frame: doc.frames[index]}))
      .filter(({frame}) => frame && !frame.visible);
    hiddenPrimary.forEach(({index, frame}) => {
      warnings.push({
        id: `hidden-frame-${index}`,
        severity: 'warning',
        title: 'Hidden content frame',
        detail: `1 finding · Page 1 · ${frame.name} is hidden`,
        findingsCount: 1,
        pageIndex: 0,
        frameIndex: index,
      });
    });
  }

  const infos: PreflightIssue[] = [
    {
      id: 'info-page-size',
      severity: 'info',
      title: 'Page size',
      detail: `210 × 210 mm · ${
        allPages.length === 1 ? 'Page 1' : `Pages 1–${doc.pages}`
      }`,
      findingsCount: 1,
      pageIndex: 0,
    },
    {
      id: 'info-output',
      severity: 'info',
      title: 'Output',
      detail: config.format === 'Print PDF' ? 'Print (CMYK)' : 'Checked for Print (RGB 300 dpi)',
      findingsCount: 1,
      pageIndex: 0,
    },
  ];

  const totalWarningFindings = warnings.reduce((sum, item) => sum + item.findingsCount, 0);

  let excludedNote: string | null = null;
  if (excludedBleedCount > 0 && excludedRangeCount > 0) {
    excludedNote = `Scoped to ${scopeLabel}. Print-only bleed checks and out-of-range page warnings are excluded.`;
  } else if (excludedBleedCount > 0) {
    excludedNote = `Scoped to ${scopeLabel}. Print-only bleed warnings (${excludedBleedCount} types) are excluded for image exports.`;
  } else if (excludedRangeCount > 0) {
    excludedNote = `Scoped to ${scopeLabel}. Warnings outside the selected page range are excluded.`;
  }

  return {
    errors,
    uncheckedMandatory,
    warnings,
    infos,
    uncheckedOptional,
    totalWarningFindings,
    scopeSummary: scopeLabel,
    excludedNote,
  };
}

function storageKey(storyId: string, userId: string): string {
  return `elayout:last-export:${storyId}:${userId}`;
}

export function loadLastSuccessfulExport(storyId: string, userId: string): ExportConfig | null {
  try {
    const raw = window.localStorage.getItem(storageKey(storyId, userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ExportConfig>;
    if (
      parsed.format !== 'Print PDF' &&
      parsed.format !== 'PNG' &&
      parsed.format !== 'JPG'
    ) {
      return null;
    }
    return {
      format: parsed.format,
      marks: typeof parsed.marks === 'boolean' ? parsed.marks : true,
      standard: normalizeStandard(parsed.standard),
      scope: parsed.scope === 'range' ? 'range' : 'all',
      first: typeof parsed.first === 'number' && Number.isFinite(parsed.first) ? parsed.first : 1,
      last: typeof parsed.last === 'number' && Number.isFinite(parsed.last) ? parsed.last : 12,
      quality:
        typeof parsed.quality === 'number' && Number.isFinite(parsed.quality)
          ? parsed.quality
          : 85,
    };
  } catch {
    return null;
  }
}

export function saveLastSuccessfulExport(
  storyId: string,
  userId: string,
  config: ExportConfig,
): void {
  try {
    window.localStorage.setItem(
      storageKey(storyId, userId),
      JSON.stringify({...config, standard: normalizeStandard(config.standard)}),
    );
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function buildMinimalPdfBlob(edition: EditionItem): Blob {
  const safeText = `eLayout Editor - Story Test - Edition ${edition.number} (${edition.detail})`.replace(
    /[()\\]/g,
    '',
  );
  const stream = `BT /F1 14 Tf 54 740 Td (${safeText}) Tj ET`;
  const pdf = [
    '%PDF-1.4',
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    `5 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`,
    'xref',
    '0 6',
    '0000000000 65535 f ',
    '0000000009 00000 n ',
    '0000000058 00000 n ',
    '0000000115 00000 n ',
    '0000000241 00000 n ',
    '0000000311 00000 n ',
    'trailer << /Size 6 /Root 1 0 R >>',
    'startxref',
    String(362 + stream.length),
    '%%EOF',
  ].join('\n');
  return new Blob([pdf], {type: 'application/pdf'});
}

export function getEditionFilename(edition: EditionItem): string {
  const base = `Test-Edition-${edition.number}`;
  if (edition.type === 'Print PDF') return `${base}.pdf`;
  const isSinglePage =
    edition.config?.scope === 'range' && edition.config.first === edition.config.last;
  if (isSinglePage) {
    return `${base}-page-${edition.config!.first}.${edition.type.toLowerCase()}`;
  }
  return `${base}-${edition.type.toLowerCase()}.zip`;
}

export function triggerEditionDownload(edition: EditionItem): void {
  const filename = getEditionFilename(edition);
  const blob =
    edition.type === 'Print PDF'
      ? buildMinimalPdfBlob(edition)
      : new Blob(
          [
            `eLayout Editor Export\nStory: Test\nEdition: ${edition.number}\nFormat: ${edition.type}\nSettings: ${edition.detail}\nMeta: ${edition.meta}\n`,
          ],
          {type: 'application/octet-stream'},
        );

  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
}
