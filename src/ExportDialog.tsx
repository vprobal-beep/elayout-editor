import {useEffect, useMemo, useState} from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileArchive,
  FileImage,
  FileText,
  HelpCircle,
  Info,
  Loader2,
  Minimize2,
  Plus,
  Settings2,
  Sparkles,
  X,
} from 'lucide-react';

export type Format = 'Print PDF' | 'PNG' | 'JPG';

export interface EditionItem {
  number: number;
  type: Format;
  detail: string;
  meta: string;
  changes: number;
  isCurrent?: boolean;
  size?: string;
}

export const INITIAL_EDITIONS: EditionItem[] = [
  {
    number: 3,
    type: 'Print PDF',
    detail: 'with print marks · PDF/X-4 · PSO Coated v3 (FOGRA51)',
    meta: '03/12/2026, 17:18 · superadmin · 6.8 MB',
    changes: 6,
  },
  {
    number: 2,
    type: 'PNG',
    detail: '300 dpi · for print',
    meta: '03/12/2026, 17:16 · superadmin · 42.0 MB',
    changes: 6,
    isCurrent: true,
  },
  {
    number: 1,
    type: 'Print PDF',
    detail: 'with print marks · PDF/X-4 · PSO Coated v3 (FOGRA51)',
    meta: '30/11/2026, 16:39 · superadmin · 6.7 MB',
    changes: 92,
  },
];

interface ExportStage {
  id: string;
  label: string;
  description: string;
  durationMs: number;
}

export function ExportDialog({
  onClose,
  pages,
  initialFormat,
  editions: externalEditions,
  onAddEdition,
  onRunInBackground,
  onNotify,
}: {
  onClose: () => void;
  pages: number;
  initialFormat: Format;
  editions?: EditionItem[];
  onAddEdition?: (edition: EditionItem) => void;
  onRunInBackground?: (edition: EditionItem, remainingMs: number) => void;
  onNotify?: (text: string) => void;
}) {
  const [localEditions, setLocalEditions] = useState<EditionItem[]>(INITIAL_EDITIONS);
  const editions = externalEditions ?? localEditions;

  const [filter, setFilter] = useState<string>(initialFormat);
  const [onlyCurrent, setOnlyCurrent] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState('');
  const [step, setStep] = useState(-1);
  const [format, setFormat] = useState<Format>(initialFormat);
  const [marks, setMarks] = useState(true);
  const [standard, setStandard] = useState('CMYK (no standard)');
  const [scope, setScope] = useState('all');
  const [first, setFirst] = useState(1);
  const [last, setLast] = useState(pages);
  const [quality, setQuality] = useState(85);

  const [acceptTypeface, setAcceptTypeface] = useState(false);
  const [acceptResolution, setAcceptResolution] = useState(false);

  // Step 4 = running/ready export job flow
  const [elapsedMs, setElapsedMs] = useState(0);
  const [activeEditionNumber, setActiveEditionNumber] = useState(() =>
    Math.max(0, ...editions.map((e) => e.number)) + 1
  );
  const [editionRecorded, setEditionRecorded] = useState(false);
  const [downloadedNow, setDownloadedNow] = useState(false);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [onClose]);

  const invalid = scope === 'range' && (first < 1 || last > pages || first > last);
  const pageCount = format === 'Print PDF' || scope === 'all' ? pages : Math.max(1, last - first + 1);
  const pageScopeLabel =
    format === 'Print PDF' || scope === 'all'
      ? `All ${pages} pages`
      : first === last
      ? `Page ${first}`
      : `Pages ${first}–${last}`;

  const stages: ExportStage[] = useMemo(
    () => [
      {
        id: 'sent',
        label: 'Sent',
        description: 'Job payload verified and handed to export worker',
        durationMs: 600,
      },
      {
        id: 'queued',
        label: 'In the queue',
        description: 'Worker slot allocated for print-grade output',
        durationMs: 800,
      },
      {
        id: 'rendering',
        label: 'Rendering',
        description:
          format === 'Print PDF'
            ? `Generating print-ready PDF pages (${pageCount} total)`
            : `Drawing 300 dpi ${format} page images`,
        durationMs: 3200,
      },
      {
        id: 'packaging',
        label: 'Packaging',
        description:
          format === 'Print PDF'
            ? 'Embedding colour profile and print marks'
            : `Compressing ${pageCount} ${format} files into ZIP archive`,
        durationMs: 1000,
      },
      {
        id: 'ready',
        label: 'Ready',
        description: 'Edition verified and ready to download',
        durationMs: 0,
      },
    ],
    [format, pageCount]
  );

  const totalDurationMs = useMemo(
    () => stages.reduce((sum, item) => sum + item.durationMs, 0),
    [stages]
  );

  const isExportJob = step === 4;
  const isReady = isExportJob && elapsedMs >= totalDurationMs;

  useEffect(() => {
    if (!isExportJob || isReady) return;
    const interval = window.setInterval(() => {
      setElapsedMs((prev) => Math.min(totalDurationMs, prev + 100));
    }, 100);
    return () => window.clearInterval(interval);
  }, [isExportJob, isReady, totalDurationMs]);

  const estimatedSize = useMemo(() => {
    if (format === 'Print PDF') return `${(5.4 + pageCount * 0.14).toFixed(1)} MB`;
    if (format === 'PNG') return `${(pageCount * 3.5).toFixed(1)} MB`;
    return `${(pageCount * (0.35 + (quality / 100) * 0.2)).toFixed(1)} MB`;
  }, [format, pageCount, quality]);

  const buildNewEdition = (): EditionItem => {
    const detail =
      format === 'Print PDF'
        ? `${marks ? 'with print marks' : 'no print marks'} · PDF/X-4 · ${standard}`
        : format === 'JPG'
        ? `300 dpi · quality ${quality} · for print`
        : '300 dpi · for print';
    return {
      number: activeEditionNumber,
      type: format,
      detail,
      meta: `Just now · superadmin · ${estimatedSize}`,
      changes: 0,
      isCurrent: true,
      size: estimatedSize,
    };
  };

  useEffect(() => {
    if (isReady && !editionRecorded) {
      const created = buildNewEdition();
      if (onAddEdition) {
        onAddEdition(created);
      } else {
        setLocalEditions((prev) => [
          created,
          ...prev.map((e) => ({...e, isCurrent: false})),
        ]);
      }
      setEditionRecorded(true);
    }
  }, [isReady, editionRecorded]);

  // Compute current stage index and stage timings
  let cumulative = 0;
  let currentStageIndex = 4;
  const stageStates = stages.map((stage, idx) => {
    const start = cumulative;
    const end = cumulative + stage.durationMs;
    cumulative = end;
    if (isReady) {
      return {status: 'done' as const, durationText: stage.durationMs > 0 ? `${(stage.durationMs / 1000).toFixed(1)} s` : 'Done'};
    }
    if (elapsedMs >= end && stage.durationMs > 0) {
      return {status: 'done' as const, durationText: `${(stage.durationMs / 1000).toFixed(1)} s`};
    }
    if (elapsedMs >= start && elapsedMs < end) {
      currentStageIndex = idx;
      const activeSecs = ((elapsedMs - start) / 1000).toFixed(1);
      return {status: 'active' as const, durationText: `${activeSecs} s`};
    }
    return {status: 'pending' as const, durationText: '—'};
  });

  const progressPct = isReady
    ? 100
    : Math.min(99, Math.max(4, Math.round((elapsedMs / totalDurationMs) * 100)));
  const remainingSecs = Math.max(1, Math.ceil((totalDurationMs - elapsedMs) / 1000));

  // Sub-progress for rendering step
  const renderingStart = stages[0].durationMs + stages[1].durationMs;
  const renderingDuration = stages[2].durationMs;
  const renderingFraction = Math.min(
    1,
    Math.max(0, (elapsedMs - renderingStart) / renderingDuration)
  );
  const renderedPagesCount = Math.max(
    1,
    Math.min(pageCount, Math.ceil(renderingFraction * pageCount))
  );

  const startExportJob = () => {
    const nextNum = Math.max(0, ...editions.map((e) => e.number)) + 1;
    setActiveEditionNumber(nextNum);
    setElapsedMs(0);
    setEditionRecorded(false);
    setDownloadedNow(false);
    setStep(4);
  };

  const resetWizardForNewExport = () => {
    setAcceptTypeface(false);
    setAcceptResolution(false);
    setElapsedMs(0);
    setEditionRecorded(false);
    setDownloadedNow(false);
    setStep(0);
  };

  const handleDownloadCreated = () => {
    setDownloadedNow(true);
    const filename =
      format === 'Print PDF'
        ? `Story-Edition-${activeEditionNumber}.pdf`
        : `Story-Edition-${activeEditionNumber}-${format.toLowerCase()}.zip`;
    setDownloadMessage(`Prepared ${filename} (${estimatedSize}) for download.`);
    onNotify?.(`Downloading Edition ${activeEditionNumber} (${format})`);
  };

  const handleCancelJob = () => {
    setElapsedMs(0);
    setStep(2);
    onNotify?.('Export cancelled');
  };

  const handleRunInBackground = () => {
    const remaining = Math.max(600, totalDurationMs - elapsedMs);
    const created = buildNewEdition();
    if (onRunInBackground) {
      onRunInBackground(created, remaining);
    } else {
      onNotify?.(`Exporting Edition ${activeEditionNumber} in background`);
    }
    onClose();
  };

  const formats: {name: Format; description: string; last: string; date?: string}[] = [
    {
      name: 'Print PDF',
      description: 'For professional print production',
      last: 'Last: edition 3',
      date: '03/12/2026, 17:18',
    },
    {
      name: 'PNG',
      description: 'Image file at 300 dpi, checked for print',
      last: 'Last: edition 2 · for print',
      date: '03/12/2026, 17:16',
    },
    {
      name: 'JPG',
      description: 'Image file at 300 dpi, checked for print',
      last: 'Not exported yet',
    },
  ];

  const steps = [
    {label: 'Format', Icon: FileText},
    {label: 'Settings', Icon: Settings2},
    {label: 'Confirm', Icon: CheckCircle2},
    {label: 'Preflight', Icon: AlertTriangle},
  ];

  const getCountForFilter = (name: string) => {
    if (name === 'All') return editions.length;
    return editions.filter((e) => e.type === name).length;
  };

  const filteredEditions = editions.filter(
    (item) => (filter === 'All' || filter === item.type) && (!onlyCurrent || item.isCurrent)
  );

  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressPct / 100);

  return (
    <div
      className="export-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="export-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-title"
      >
        <div className="export-heading">
          <div>
            <h2 id="export-title">
              {isExportJob
                ? isReady
                  ? `${format} ready`
                  : `Exporting · ${format}`
                : step === 3
                ? 'Before this export goes out'
                : `Export${step > 0 ? ' · ' + format : ''}`}
            </h2>
            {isExportJob ? (
              <div className="export-job-chips">
                <span>Test</span>
                <span>Edition {activeEditionNumber}</span>
                <span>{format === 'Print PDF' ? standard : '300 dpi'}</span>
                {format === 'JPG' && <span>Quality {quality}</span>}
                <span>{pageScopeLabel}</span>
                <span>For print</span>
              </div>
            ) : (
              <p>
                {step === 3
                  ? 'Nothing has been queued yet. Accepting a warning is recorded against the Story with your name.'
                  : step === -1
                  ? 'Browse previous editions or create a new export.'
                  : 'Prepare your story for export'}
              </p>
            )}
          </div>
          <button
            type="button"
            className="export-close"
            aria-label="Close export"
            onClick={onClose}
          >
            <X />
          </button>
        </div>

        {step >= 0 && step < 4 && (
          <ol className="export-steps">
            {steps.map(({label, Icon}, index) => (
              <li
                key={label}
                className={index === step ? 'current' : index < step ? 'complete' : ''}
              >
                <span className="export-step-icon">
                  {index < step ? <Check /> : <Icon />}
                </span>
                <span>
                  <small>Step {index + 1}</small>
                  <strong>{label}</strong>
                </span>
              </li>
            ))}
          </ol>
        )}

        <div className="export-body">
          {step === -1 ? (
            <>
              <div className="export-edition-top">
                <div className="export-intro">
                  <h3>Past exports</h3>
                  <p>Review previously exported editions of this story.</p>
                </div>
                <button
                  type="button"
                  className="export-next export-new"
                  onClick={resetWizardForNewExport}
                >
                  <Plus /> New export
                </button>
              </div>
              <div className="export-filter-bar">
                <div className="export-filters" role="group" aria-label="Filter exports">
                  {['All', 'Print PDF', 'PNG', 'JPG'].map((name) => (
                    <button
                      type="button"
                      key={name}
                      aria-pressed={filter === name}
                      onClick={() => setFilter(name)}
                    >
                      {name} <span>{getCountForFilter(name)}</span>
                    </button>
                  ))}
                </div>
                <label className="export-current-toggle">
                  <span>Show only current editions</span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={onlyCurrent}
                    onChange={(e) => setOnlyCurrent(e.target.checked)}
                  />
                </label>
              </div>
              {downloadMessage && (
                <div className="export-download-message" role="status">
                  {downloadMessage}
                </div>
              )}
              <div className="export-edition-list">
                {filteredEditions.map((item) => (
                  <div className="export-edition" key={item.number}>
                    <div className="export-edition-main">
                      <div className="export-edition-title">
                        <strong>Edition {item.number}</strong>
                        <span
                          className={
                            'export-edition-status ' + (item.isCurrent ? 'is-current' : '')
                          }
                        >
                          <i />
                          {item.isCurrent
                            ? 'Current · No changes since'
                            : `Outdated · ${item.changes} changes since`}
                        </span>
                      </div>
                      <div>{item.detail}</div>
                      <small>{item.meta}</small>
                    </div>
                    <div className="export-edition-side">
                      <span>{item.type}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDownloadMessage(
                            item.number > 3
                              ? `Edition ${item.number} (${item.type}, ${item.size ?? 'ready'}) download started.`
                              : `Edition ${item.number} is sample data; no download file is connected.`
                          )
                        }
                      >
                        <Download /> Download
                      </button>
                    </div>
                  </div>
                ))}
                {filteredEditions.length === 0 && (
                  <div className="export-empty">No matching editions.</div>
                )}
              </div>
            </>
          ) : step === 0 ? (
            <>
              <div className="export-intro">
                <h3>Choose a format</h3>
                <p>Select how you would like to export your story.</p>
              </div>
              <div className="export-formats" role="radiogroup" aria-label="Export format">
                {formats.map((item) => (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={format === item.name}
                    className={'export-format ' + (format === item.name ? 'selected' : '')}
                    key={item.name}
                    onClick={() => setFormat(item.name)}
                  >
                    <span className="export-radio" />
                    <span className="export-format-icon">
                      {item.name === 'Print PDF' ? <FileText /> : <FileImage />}
                    </span>
                    <span className="export-format-copy">
                      <strong>{item.name}</strong>
                      <small>{item.description}</small>
                    </span>
                    <span className="export-format-last">
                      {item.last}
                      {item.date && <small>{item.date}</small>}
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : step === 1 ? (
            <>
              <div className="export-intro">
                <h3>{format} settings</h3>
                <p>
                  {format === 'Print PDF'
                    ? 'The print output uses the production settings defined for this material.'
                    : 'Choose which pages to export.'}
                </p>
              </div>
              {format === 'Print PDF' ? (
                <>
                  <label className="export-check">
                    <input
                      type="checkbox"
                      checked={marks}
                      onChange={(e) => setMarks(e.target.checked)}
                    />
                    <span>
                      <strong>With print marks</strong>
                      <small>
                        Include crop, bleed and registration marks and a colour bar.
                      </small>
                    </span>
                  </label>
                  <label className="export-field">
                    Colour standard
                    <select value={standard} onChange={(e) => setStandard(e.target.value)}>
                      <option>CMYK (no standard)</option>
                      <option>PSO Coated v3 (FOGRA51)</option>
                    </select>
                  </label>
                </>
              ) : (
                <>
                  <label className="export-field">
                    Resolution
                    <input type="text" value="300 dpi" disabled />
                    <small>For print, pictures are exported at 300 dpi.</small>
                  </label>
                  <label className="export-field">
                    Pages
                    <select value={scope} onChange={(e) => setScope(e.target.value)}>
                      <option value="all">All pages</option>
                      <option value="range">A range</option>
                    </select>
                  </label>
                  <div className="export-range">
                    <label>
                      First page
                      <input
                        type="number"
                        min="1"
                        max={pages}
                        disabled={scope === 'all'}
                        value={first}
                        onChange={(e) => setFirst(Number(e.target.value))}
                      />
                    </label>
                    <label>
                      Last page
                      <input
                        type="number"
                        min="1"
                        max={pages}
                        disabled={scope === 'all'}
                        value={last}
                        onChange={(e) => setLast(Number(e.target.value))}
                      />
                    </label>
                  </div>
                  <p className="export-helper">
                    {invalid
                      ? 'Choose a valid page range.'
                      : scope === 'all'
                      ? 'Every page is exported — choose “A range” to select pages.'
                      : 'Only the selected range will be exported.'}
                  </p>
                  {format === 'JPG' && (
                    <label className="export-field export-quality">
                      Quality: {quality}
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={quality}
                        onChange={(e) => setQuality(Number(e.target.value))}
                      />
                      <small>85 is a good balance of size and sharpness.</small>
                    </label>
                  )}
                </>
              )}
            </>
          ) : step === 2 ? (
            <>
              <div className="export-intro">
                <h3>Review your export</h3>
                <p>Check your settings before continuing.</p>
              </div>
              <dl className="export-summary">
                <div>
                  <dt>Format</dt>
                  <dd>{format}</dd>
                </div>
                <div>
                  <dt>Colour</dt>
                  <dd>{format === 'Print PDF' ? 'CMYK' : 'RGB'}</dd>
                </div>
                <div>
                  <dt>Checked for</dt>
                  <dd>Print</dd>
                </div>
                {format === 'Print PDF' ? (
                  <>
                    <div>
                      <dt>Colour standard</dt>
                      <dd>{standard}</dd>
                    </div>
                    <div>
                      <dt>Print marks</dt>
                      <dd>{marks ? 'On' : 'Off'}</dd>
                    </div>
                  </>
                ) : (
                  <div>
                    <dt>Resolution</dt>
                    <dd>300 dpi</dd>
                  </div>
                )}
                <div>
                  <dt>Pages</dt>
                  <dd>
                    {format === 'Print PDF' || scope === 'all'
                      ? `All ${pages}`
                      : `${first}–${last}`}
                  </dd>
                </div>
                {format === 'JPG' && (
                  <div>
                    <dt>Quality</dt>
                    <dd>{quality}</dd>
                  </div>
                )}
              </dl>
              <div className="export-notice">
                <Info />
                <div>
                  <p>The export becomes a new edition of this story.</p>
                  {format !== 'Print PDF' && (
                    <p>
                      One file per page, delivered together as a ZIP. This output is not
                      intended for professional print production.
                    </p>
                  )}
                </div>
              </div>
            </>
          ) : step === 3 ? (
            <>
              <div className="export-preflight-list">
                <div className="export-preflight-item warning">
                  <AlertTriangle />
                  <div className="export-preflight-content">
                    <small>Warning</small>
                    <strong>Stand-in typeface — 2 findings</strong>
                  </div>
                  <ChevronRight className="export-preflight-arrow" />
                </div>
                <div className="export-preflight-item warning">
                  <AlertTriangle />
                  <div className="export-preflight-content">
                    <small>Warning</small>
                    <strong>Image resolution — 11 findings, pages 1–7, 12</strong>
                  </div>
                  <ChevronRight className="export-preflight-arrow" />
                </div>
                <div className="export-preflight-item info">
                  <Info />
                  <div className="export-preflight-content">
                    <small>Information · Page 1</small>
                    <span>
                      A page grows with its text only when it is the story's one page; beside
                      other pages it prints at its stored height.
                    </span>
                  </div>
                </div>
                <div className="export-preflight-item not-checked">
                  <HelpCircle />
                  <div className="export-preflight-content">
                    <small>Not checked</small>
                    <span>
                      Text overflow is not checked: it needs the page flowed through the
                      renderer, which this installation does not do before output.
                    </span>
                  </div>
                </div>
              </div>
              <div className="export-accept-section">
                <div className="export-accept-title">I HAVE SEEN THESE AND ACCEPT THEM</div>
                <div className="export-accept-checks">
                  <label className="export-accept-checkbox-row">
                    <input
                      type="checkbox"
                      checked={acceptTypeface}
                      onChange={(e) => setAcceptTypeface(e.target.checked)}
                    />
                    <span>
                      Stand-in typeface <span>· 2</span>
                    </span>
                  </label>
                  <label className="export-accept-checkbox-row">
                    <input
                      type="checkbox"
                      checked={acceptResolution}
                      onChange={(e) => setAcceptResolution(e.target.checked)}
                    />
                    <span>
                      Image resolution <span>· 11</span>
                    </span>
                  </label>
                </div>
              </div>
            </>
          ) : (
            <div className="export-job">
              <div className={`export-job-hero ${isReady ? 'is-ready' : 'is-running'}`}>
                <div className="export-job-hero-top">
                  <div className="export-job-indicator" aria-hidden="true">
                    {isReady ? (
                      <span className="export-job-done-badge">
                        <Check />
                      </span>
                    ) : (
                      <div className="export-ring-wrap">
                        <svg viewBox="0 0 44 44" className="export-ring-svg">
                          <circle className="export-ring-track" cx="22" cy="22" r={ringRadius} />
                          <circle
                            className="export-ring-fill"
                            cx="22"
                            cy="22"
                            r={ringRadius}
                            strokeDasharray={ringCircumference}
                            strokeDashoffset={ringOffset}
                          />
                        </svg>
                        <span className="export-ring-pct">{progressPct}%</span>
                      </div>
                    )}
                  </div>
                  <div className="export-job-hero-copy">
                    <div className="export-job-headline">
                      <strong>
                        {isReady
                          ? `Edition ${activeEditionNumber} is ready`
                          : stages[currentStageIndex]?.id === 'rendering'
                          ? `Rendering page ${renderedPagesCount} of ${pageCount}…`
                          : `${stages[currentStageIndex]?.label}…`}
                      </strong>
                      {isReady ? (
                        <span className="export-job-saved-pill">
                          <Sparkles /> Saved to Past exports
                        </span>
                      ) : (
                        <span className="export-job-eta-pill">
                          <Clock /> ~{remainingSecs} s left
                        </span>
                      )}
                    </div>
                    <p>
                      {isReady
                        ? `${estimatedSize} · ${
                            format === 'Print PDF'
                              ? 'Print-ready PDF/X-4 file'
                              : `${pageCount} ${format} files packaged as ZIP`
                          } · Completed in ${(totalDurationMs / 1000).toFixed(1)} s`
                        : `Elapsed ${(elapsedMs / 1000).toFixed(1)} s · Typical export takes ~${(
                            totalDurationMs / 1000
                          ).toFixed(0)} s`}
                    </p>
                  </div>
                </div>
                <div
                  className="export-job-bar"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progressPct}
                >
                  <div className="export-job-bar-fill" style={{width: `${progressPct}%`}} />
                </div>
              </div>

              {downloadedNow && (
                <div className="export-download-banner" role="status">
                  <FileArchive />
                  <span>
                    <strong>Edition {activeEditionNumber}</strong> ({estimatedSize}) prepared —
                    check your browser downloads or revisit it anytime under <b>Export</b>.
                  </span>
                </div>
              )}

              <div className="export-pipeline" aria-label="Export progress stages">
                {stages.map((stage, index) => {
                  const state = stageStates[index];
                  const detailText =
                    state.status === 'active' && stage.id === 'rendering'
                      ? `Drawing page ${renderedPagesCount} of ${pageCount} at 300 dpi`
                      : stage.description;
                  return (
                    <div key={stage.id} className={`export-stage-row is-${state.status}`}>
                      <span className="export-stage-icon" aria-hidden="true">
                        {state.status === 'done' ? (
                          <Check />
                        ) : state.status === 'active' ? (
                          <Loader2 className="export-spin" />
                        ) : (
                          <span className="export-stage-dot" />
                        )}
                      </span>
                      <div className="export-stage-copy">
                        <strong>{stage.label}</strong>
                        <small>{detailText}</small>
                      </div>
                      <span className="export-stage-time">{state.durationText}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {step >= 0 && (
          <div className="export-footer">
            {isExportJob ? (
              isReady ? (
                <>
                  <button
                    type="button"
                    className="export-back"
                    onClick={resetWizardForNewExport}
                  >
                    <Plus /> New export
                  </button>
                  <div className="export-footer-actions">
                    <button
                      type="button"
                      className="export-secondary"
                      onClick={() => setStep(-1)}
                    >
                      View editions
                    </button>
                    <button type="button" className="export-secondary" onClick={onClose}>
                      Close
                    </button>
                    <button
                      type="button"
                      className="export-next"
                      onClick={handleDownloadCreated}
                    >
                      <ArrowDownToLine /> Download edition {activeEditionNumber}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="export-cancel-job"
                    onClick={handleCancelJob}
                  >
                    Cancel export
                  </button>
                  <button
                    type="button"
                    className="export-next"
                    onClick={handleRunInBackground}
                  >
                    <Minimize2 /> Close &amp; keep running
                  </button>
                </>
              )
            ) : (
              <>
                <button
                  type="button"
                  className="export-back"
                  onClick={() => (step === 0 ? setStep(-1) : setStep(step - 1))}
                >
                  {step === 0 ? (
                    'Back to exports'
                  ) : (
                    <>
                      <ChevronLeft /> Back
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="export-next"
                  disabled={
                    (step === 1 && invalid) ||
                    (step === 3 && (!acceptTypeface || !acceptResolution))
                  }
                  onClick={() => (step < 3 ? setStep(step + 1) : startExportJob())}
                >
                  {step === 3 ? 'Export anyway' : step === 2 ? 'Export' : 'Next'}
                </button>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
