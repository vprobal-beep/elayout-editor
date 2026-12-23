import {type CSSProperties, useEffect, useId, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  FileImage,
  FileText,
  HelpCircle,
  History,
  Info,
  Loader2,
  Plus,
  RotateCcw,
  X,
  Zap,
} from 'lucide-react';
import {
  COLOUR_STANDARDS,
  INITIAL_EDITIONS,
  estimateExportDurationSeconds,
  evaluateExportPreflight,
  formatQuickExportSummary,
  getEditionStatus,
  getExportFormatShortName,
  getExportModalTitle,
  getExportPrimaryLabel,
  getLatestFormatSubtitle,
  getQuickExportLabel,
  getSelectedPageCount,
  validateExportConfig,
  type ActiveExportJob,
  type ColourStandard,
  type EditionItem,
  type ExportConfig,
  type ExportDocumentSnapshot,
  type Format,
  type PreflightIssue,
} from './exportWorkflow';

export {INITIAL_EDITIONS, type ActiveExportJob, type EditionItem, type ExportConfig, type Format};

interface ExportInfoTooltipProps {
  label: string;
  text: string;
  dark?: boolean;
}

function ExportInfoTooltip({label, text, dark}: ExportInfoTooltipProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{top: number; left: number}>({top: 0, left: 0});
  const tooltipId = useId();

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const updatePosition = () => {
      const trigger = triggerRef.current;
      const popover = popoverRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const popW = popover?.offsetWidth || 248;
      const popH = popover?.offsetHeight || 64;
      const margin = 10;
      const gap = 8;
      const top =
        rect.top - margin >= popH + gap
          ? Math.max(margin, rect.top - popH - gap)
          : Math.min(window.innerHeight - popH - margin, rect.bottom + gap);
      const preferredLeft = rect.left + rect.width / 2 - popW / 2;
      const left = Math.max(margin, Math.min(window.innerWidth - popW - margin, preferredLeft));
      setCoords({top, left});
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, text]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <span
      className="export-info-anchor"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        ref={triggerRef}
        type="button"
        className="export-info-btn"
        aria-label={label}
        aria-describedby={open ? tooltipId : undefined}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setOpen((prev) => !prev);
        }}
      >
        <Info aria-hidden="true" />
      </button>
      {open &&
        createPortal(
          <div
            ref={popoverRef}
            id={tooltipId}
            role="tooltip"
            className={`export-info-popover${dark ? ' is-dark' : ''}`}
            style={{top: coords.top, left: coords.left}}
          >
            {text}
          </div>,
          document.body,
        )}
    </span>
  );
}

interface ExportMenuProps {
  lastExport: ExportConfig | null;
  editions: EditionItem[];
  pages: number;
  activeJob: ActiveExportJob | null;
  onQuickExport: () => void;
  onSelectFormat: (format: Format) => void;
  onOpenHistory: () => void;
  onRetryFailedJob?: () => void;
}

export function ExportMenu({
  lastExport,
  editions,
  pages,
  activeJob,
  onQuickExport,
  onSelectFormat,
  onOpenHistory,
  onRetryFailedJob,
}: ExportMenuProps) {
  const isRunning = activeJob?.status === 'running';
  const isFailed = activeJob?.status === 'failed';

  return (
    <div className="export-menu" role="menu" aria-label="Export options">
      {isRunning && activeJob && (
        <>
          <div className="export-menu-progress" role="status" aria-live="polite">
            <div className="export-menu-progress-top">
              <span className="export-menu-progress-title">
                <Loader2 className="export-spin" aria-hidden="true" />
                <strong>Exporting {getExportFormatShortName(activeJob.format)}…</strong>
              </span>
              <span className="export-menu-progress-pct">{activeJob.progress}%</span>
            </div>
            <small>{activeJob.stageLabel}</small>
            <div
              className="export-progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={activeJob.progress}
            >
              <div
                className="export-progress-fill"
                style={{width: `${activeJob.progress}%`}}
              />
            </div>
          </div>
          <div className="export-menu-divider" role="separator" />
        </>
      )}

      {isFailed && activeJob && (
        <>
          <div className="export-menu-failed" role="alert">
            <div className="export-menu-failed-head">
              <AlertCircle aria-hidden="true" />
              <span>{getExportFormatShortName(activeJob.format)} export failed</span>
            </div>
            {onRetryFailedJob && (
              <button
                type="button"
                role="menuitem"
                className="export-menu-retry-btn"
                onClick={onRetryFailedJob}
              >
                <RotateCcw aria-hidden="true" />
                <span>{activeJob.generatedEdition ? 'Retry download' : 'Retry export'}</span>
              </button>
            )}
          </div>
          <div className="export-menu-divider" role="separator" />
        </>
      )}

      {lastExport && (
        <>
          <div className="export-menu-group" role="group" aria-label="Quick Export">
            <div className="export-menu-label">Quick Export</div>
            <button
              type="button"
              role="menuitem"
              className="export-menu-quick"
              disabled={isRunning}
              onClick={onQuickExport}
            >
              <Zap className="export-menu-quick-icon" aria-hidden="true" />
              <span className="export-menu-quick-copy">
                <strong>{getQuickExportLabel(lastExport.format)}</strong>
                <small>{formatQuickExportSummary(lastExport, pages)}</small>
              </span>
            </button>
          </div>
          <div className="export-menu-divider" role="separator" />
        </>
      )}

      <div className="export-menu-group" role="group" aria-label="Export as">
        <div className="export-menu-label">Export as</div>
        {(['Print PDF', 'PNG', 'JPG'] as Format[]).map((fmt) => (
          <button
            key={fmt}
            type="button"
            role="menuitem"
            className="export-menu-format-item"
            disabled={isRunning}
            onClick={() => onSelectFormat(fmt)}
          >
            {fmt === 'Print PDF' ? (
              <FileText aria-hidden="true" />
            ) : (
              <FileImage aria-hidden="true" />
            )}
            <span className="export-menu-format-copy">
              <span>{fmt}</span>
              <small>{getLatestFormatSubtitle(editions, fmt)}</small>
            </span>
          </button>
        ))}
      </div>

      <div className="export-menu-divider" role="separator" />

      <div className="export-menu-group" role="group" aria-label="History">
        <div className="export-menu-label">History</div>
        <button type="button" role="menuitem" onClick={onOpenHistory}>
          <History aria-hidden="true" />
          <span>All editions ({editions.length})</span>
        </button>
      </div>
    </div>
  );
}

interface ExportDialogProps {
  config: ExportConfig;
  onConfigChange: (next: ExportConfig) => void;
  doc: ExportDocumentSnapshot;
  activeJob: ActiveExportJob | null;
  observedDurations?: Partial<Record<Format, number>>;
  initialNotice?: string | null;
  dark?: boolean;
  onStartExport: (
    config: ExportConfig,
    options?: {simulateFailure?: boolean; simulateDownloadFailure?: boolean},
  ) => void;
  onRetryFailedJob: () => void;
  onNavigateToIssue: (issue: PreflightIssue) => void;
  onClose: () => void;
}

export function ExportDialog({
  config,
  onConfigChange,
  doc,
  activeJob,
  observedDurations,
  initialNotice,
  dark,
  onStartExport,
  onRetryFailedJob,
  onNavigateToIssue,
  onClose,
}: ExportDialogProps) {
  const [preflightChecking, setPreflightChecking] = useState(true);
  const [recheckNonce, setRecheckNonce] = useState(0);
  const [warningsExpanded, setWarningsExpanded] = useState(false);
  const [warningsAccepted, setWarningsAccepted] = useState(false);

  // Raw string inputs for range fields so non-integers or empty inputs validate cleanly
  const [firstRaw, setFirstRaw] = useState(String(config.first));
  const [lastRaw, setLastRaw] = useState(String(config.last));

  const format = config.format;

  useEffect(() => {
    setFirstRaw(Number.isFinite(config.first) ? String(config.first) : '');
    setLastRaw(Number.isFinite(config.last) ? String(config.last) : '');
  }, [format, config.scope]);

  const isJobRunning = activeJob?.status === 'running';
  const isThisFormatFailed =
    activeJob?.status === 'failed' && activeJob.format === format;

  const parseRangeInput = (raw: string): number => {
    const trimmed = raw.trim();
    if (!trimmed) return Number.NaN;
    return Number(trimmed);
  };

  const validationError = validateExportConfig(config, doc.pages);
  const pageCount = getSelectedPageCount(config, doc.pages);
  const estimatedSeconds = estimateExportDurationSeconds(
    config,
    doc.pages,
    observedDurations,
  );

  // Automatic preflight check whenever the modal opens or relevant settings/document change
  const preflightResult = useMemo(
    () => evaluateExportPreflight(doc, config),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [doc, config, recheckNonce],
  );

  useEffect(() => {
    setPreflightChecking(true);
    const timer = window.setTimeout(() => {
      setPreflightChecking(false);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [
    format,
    config.standard,
    config.scope,
    config.first,
    config.last,
    doc.pages,
    doc.headline,
    doc.dealerName,
    doc.imageSources,
    doc.frames,
    doc.preflightFindingsVisible,
    recheckNonce,
  ]);

  // Escape always closes the modal cleanly — even during background processing (without cancelling)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const hasErrors = preflightResult.errors.length > 0;
  const hasUncheckedMandatory = preflightResult.uncheckedMandatory.length > 0;
  const isBlocked = hasErrors || hasUncheckedMandatory;
  const hasWarnings = !isBlocked && preflightResult.warnings.length > 0;
  const warningsSignature = preflightResult.warnings
    .map((issue) => `${issue.id}:${issue.findingsCount}`)
    .join('|');

  useEffect(() => {
    setWarningsAccepted(false);
  }, [format, warningsSignature]);

  const needsWarningAcceptance = hasWarnings && !warningsAccepted;

  const handlePrimaryAction = (event?: React.MouseEvent<HTMLButtonElement>) => {
    if (isJobRunning || preflightChecking) return;

    if (isThisFormatFailed && activeJob?.generatedEdition) {
      onRetryFailedJob();
      return;
    }

    if (hasErrors) {
      onNavigateToIssue(preflightResult.errors[0]);
      return;
    }

    if (hasUncheckedMandatory) {
      setRecheckNonce((n) => n + 1);
      return;
    }

    if (validationError || needsWarningAcceptance) return;

    const latestCheck = evaluateExportPreflight(doc, config);
    if (latestCheck.errors.length > 0) {
      onNavigateToIssue(latestCheck.errors[0]);
      return;
    }
    if (latestCheck.uncheckedMandatory.length > 0) {
      setRecheckNonce((n) => n + 1);
      return;
    }
    const latestSignature = latestCheck.warnings
      .map((issue) => `${issue.id}:${issue.findingsCount}`)
      .join('|');
    if (latestCheck.warnings.length > 0 && latestSignature !== warningsSignature) {
      setWarningsAccepted(false);
      return;
    }

    onStartExport(config, {
      simulateFailure: Boolean(event?.altKey && !event?.shiftKey),
      simulateDownloadFailure: Boolean(event?.altKey && event?.shiftKey),
    });
  };

  const primaryLabel = isJobRunning
    ? 'Exporting…'
    : isThisFormatFailed && activeJob?.generatedEdition
      ? 'Retry download'
      : isThisFormatFailed
        ? 'Retry'
        : hasErrors
          ? 'Review issues'
          : hasUncheckedMandatory
            ? 'Recheck'
            : hasWarnings
              ? 'Export anyway'
              : getExportPrimaryLabel(format);

  const primaryDisabled =
    isJobRunning ||
    preflightChecking ||
    (!isBlocked && !isThisFormatFailed && (Boolean(validationError) || needsWarningAcceptance));

  const deliveryHint = useMemo(() => {
    if (format === 'Print PDF') {
      return 'Exporting will create a new edition of this story.';
    }
    if (!validationError && config.scope === 'range' && config.first === config.last) {
      return `Exporting will create a new edition · Single ${format} file (Page ${config.first}).`;
    }
    return `Exporting will create a new edition · ZIP archive (${pageCount} ${format} files, 1 per page).`;
  }, [format, validationError, config.scope, config.first, config.last, pageCount]);

  return (
    <div
      className="export-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="export-dialog export-dialog-compact"
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-modal-title"
      >
        <div className="export-compact-head">
          <div className="export-compact-title">
            <span className="export-compact-icon" aria-hidden="true">
              {format === 'Print PDF' ? <FileText /> : <FileImage />}
            </span>
            <h2 id="export-modal-title">{getExportModalTitle(format)}</h2>
          </div>
          <button
            type="button"
            className="export-close"
            aria-label="Close export modal"
            onClick={onClose}
          >
            <X />
          </button>
        </div>

        <div className="export-compact-body">
          {initialNotice && (
            <div className="export-inline-banner is-warning" role="status">
              <AlertTriangle aria-hidden="true" />
              <span>{initialNotice}</span>
            </div>
          )}

          {isJobRunning && activeJob && (
            <div className="export-inline-progress" role="status" aria-live="polite">
              <div className="export-inline-progress-head">
                <span className="export-inline-progress-title">
                  <Loader2 className="export-spin" aria-hidden="true" />
                  <strong>Exporting {getExportFormatShortName(activeJob.format)}…</strong>
                </span>
                <span className="export-inline-progress-pct">{activeJob.progress}%</span>
              </div>
              <span className="export-inline-progress-sub">
                {activeJob.stageLabel} · You can close this dialog and continue working.
              </span>
              <div
                className="export-progress-track"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={activeJob.progress}
              >
                <div
                  className="export-progress-fill"
                  style={{width: `${activeJob.progress}%`}}
                />
              </div>
            </div>
          )}

          <div className="export-settings-grid">
            {format === 'Print PDF' ? (
              <>
                <div className="export-setting-row">
                  <span className="export-setting-label">Pages</span>
                  <span className="export-setting-value">All {doc.pages} pages</span>
                </div>
                <div className="export-setting-row">
                  <span className="export-setting-label">Colour</span>
                  <span className="export-setting-value">CMYK</span>
                </div>
                <div className="export-setting-row">
                  <span className="export-setting-label">Checked for</span>
                  <span className="export-setting-value">Print</span>
                </div>
                <label className="export-setting-row export-setting-control">
                  <span className="export-setting-label">Colour standard</span>
                  <select
                    aria-label="Colour standard"
                    disabled={isJobRunning}
                    value={config.standard}
                    onChange={(event) =>
                      onConfigChange({
                        ...config,
                        standard: event.target.value as ColourStandard,
                      })
                    }
                  >
                    {COLOUR_STANDARDS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="export-setting-checkbox">
                  <input
                    id="export-print-marks"
                    type="checkbox"
                    disabled={isJobRunning}
                    checked={config.marks}
                    onChange={(event) =>
                      onConfigChange({...config, marks: event.target.checked})
                    }
                  />
                  <div className="export-setting-checkbox-copy">
                    <div className="export-label-with-info">
                      <label htmlFor="export-print-marks">Include print marks</label>
                      <ExportInfoTooltip
                        label="Print marks specification"
                        text="Crop, bleed and registration marks and a colour bar, on 15.3 mm of paper around the trim. The trim is stated in the file as its TrimBox."
                        dark={dark}
                      />
                    </div>
                    <small>Include crop, bleed and registration marks and a colour bar.</small>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="export-setting-row">
                  <span className="export-setting-label">Resolution</span>
                  <span className="export-setting-value">300 dpi · For print</span>
                </div>
                <div className="export-setting-row">
                  <span className="export-setting-label">Colour</span>
                  <span className="export-setting-value">RGB</span>
                </div>
                <label className="export-setting-row export-setting-control">
                  <span className="export-setting-label">Pages</span>
                  <select
                    aria-label="Pages"
                    disabled={isJobRunning}
                    value={config.scope}
                    onChange={(event) => {
                      const nextScope = event.target.value === 'range' ? 'range' : 'all';
                      const nextFirst = 1;
                      const nextLast = Math.min(Math.max(1, config.last || doc.pages), doc.pages);
                      setFirstRaw(String(nextFirst));
                      setLastRaw(String(nextLast));
                      onConfigChange({
                        ...config,
                        scope: nextScope,
                        first: nextFirst,
                        last: nextLast,
                      });
                    }}
                  >
                    <option value="all">All {doc.pages} pages</option>
                    <option value="range">Page range</option>
                  </select>
                </label>

                {config.scope === 'range' && (
                  <div className="export-range-inline">
                    <span className="export-setting-label">Range</span>
                    <div className="export-range-inputs">
                      <label>
                        <span>From</span>
                        <input
                          type="number"
                          inputMode="numeric"
                          step={1}
                          min={1}
                          max={doc.pages}
                          disabled={isJobRunning}
                          value={firstRaw}
                          onChange={(event) => {
                            const raw = event.target.value;
                            setFirstRaw(raw);
                            onConfigChange({...config, first: parseRangeInput(raw)});
                          }}
                        />
                      </label>
                      <span className="export-range-sep" aria-hidden="true">
                        –
                      </span>
                      <label>
                        <span>To</span>
                        <input
                          type="number"
                          inputMode="numeric"
                          step={1}
                          min={1}
                          max={doc.pages}
                          disabled={isJobRunning}
                          value={lastRaw}
                          onChange={(event) => {
                            const raw = event.target.value;
                            setLastRaw(raw);
                            onConfigChange({...config, last: parseRangeInput(raw)});
                          }}
                        />
                      </label>
                    </div>
                  </div>
                )}

                {validationError && (
                  <p className="export-field-error" role="alert">
                    {validationError}
                  </p>
                )}

                {format === 'JPG' && (
                  <div className="export-setting-row export-setting-quality">
                    <span className="export-label-with-info">
                      <label htmlFor="export-jpg-quality" className="export-setting-label">
                        Quality
                      </label>
                      <ExportInfoTooltip
                        label="JPG quality guidance"
                        text="85 provides a good balance between file size and image sharpness."
                        dark={dark}
                      />
                    </span>
                    <div className="export-quality-control">
                      <input
                        id="export-jpg-quality"
                        type="range"
                        aria-label="JPG quality"
                        min={1}
                        max={100}
                        disabled={isJobRunning}
                        value={config.quality}
                        style={
                          {
                            '--range-progress': `${((config.quality - 1) / 99) * 100}%`,
                          } as CSSProperties
                        }
                        onChange={(event) =>
                          onConfigChange({...config, quality: Number(event.target.value)})
                        }
                      />
                      <span className="export-quality-value">{config.quality}</span>
                    </div>
                  </div>
                )}

                <p className="export-suitability-note">
                  <Info aria-hidden="true" />
                  <span>{format} files are not intended for professional print production.</span>
                </p>
              </>
            )}
          </div>

          <div
            className={`export-preflight-inline ${
              preflightChecking
                ? 'is-checking'
                : isBlocked
                  ? 'is-error'
                  : hasWarnings
                    ? 'is-warning'
                    : 'is-clear'
            }`}
            role="status"
            aria-live="polite"
          >
            <div className="export-preflight-row">
              <span className="export-preflight-icon" aria-hidden="true">
                {preflightChecking ? (
                  <Loader2 className="export-spin" />
                ) : hasErrors ? (
                  <AlertCircle />
                ) : hasUncheckedMandatory ? (
                  <HelpCircle />
                ) : hasWarnings ? (
                  <AlertTriangle />
                ) : (
                  <CheckCircle2 />
                )}
              </span>
              <span className="export-preflight-summary">
                {preflightChecking
                  ? 'Checking for issues…'
                  : hasErrors
                    ? `${preflightResult.errors.length} blocking ${
                        preflightResult.errors.length === 1 ? 'error' : 'errors'
                      } detected. Resolve before exporting.`
                    : hasUncheckedMandatory
                      ? `${preflightResult.uncheckedMandatory.length} mandatory ${
                          preflightResult.uncheckedMandatory.length === 1
                            ? 'validation'
                            : 'validations'
                        } could not complete. Verify before exporting.`
                      : hasWarnings
                        ? `${preflightResult.warnings.length} warning ${
                            preflightResult.warnings.length === 1 ? 'type' : 'types'
                          } · ${preflightResult.totalWarningFindings} ${
                            preflightResult.totalWarningFindings === 1 ? 'finding' : 'findings'
                          }`
                        : 'No preflight issues detected.'}
              </span>
              {!preflightChecking && preflightResult.excludedNote && (
                <ExportInfoTooltip
                  label="Preflight scope details"
                  text={preflightResult.excludedNote}
                  dark={dark}
                />
              )}
              {!preflightChecking && hasWarnings && (
                <button
                  type="button"
                  className="export-preflight-toggle"
                  aria-expanded={warningsExpanded}
                  onClick={() => setWarningsExpanded((open) => !open)}
                >
                  {warningsExpanded ? 'Hide' : 'Review'}
                  <ChevronDown className={warningsExpanded ? 'is-open' : ''} aria-hidden="true" />
                </button>
              )}
            </div>

            {!preflightChecking && isBlocked && (
              <ul className="export-preflight-issues">
                {preflightResult.errors.map((issue) => (
                  <li key={issue.id}>
                    <button
                      type="button"
                      className="export-preflight-issue-btn"
                      onClick={() => onNavigateToIssue(issue)}
                    >
                      <span>
                        <strong>{issue.title}</strong>
                        <small>{issue.detail}</small>
                      </span>
                      <ChevronRight aria-hidden="true" />
                    </button>
                  </li>
                ))}
                {preflightResult.uncheckedMandatory.map((issue) => (
                  <li key={issue.id} className="export-preflight-static-row">
                    <span>
                      <strong>{issue.title}</strong>
                      <small>{issue.detail}</small>
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {!preflightChecking && hasWarnings && !warningsExpanded && (
              <p className="export-preflight-warning-brief">
                {preflightResult.warnings
                  .map((issue) =>
                    issue.findingsCount > 1
                      ? `${issue.title} · ${issue.findingsCount}`
                      : issue.title,
                  )
                  .join(', ')}
              </p>
            )}

            {!preflightChecking && hasWarnings && warningsExpanded && (
              <div className="export-preflight-expanded">
                <ul className="export-preflight-issues">
                  {preflightResult.warnings.map((issue) => (
                    <li key={issue.id}>
                      <button
                        type="button"
                        className="export-preflight-issue-btn"
                        onClick={() => onNavigateToIssue(issue)}
                      >
                        <span>
                          <strong>{issue.title}</strong>
                          <small>{issue.detail}</small>
                        </span>
                        <ChevronRight aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
                {preflightResult.infos.length > 0 && (
                  <div className="export-preflight-infos">
                    {preflightResult.infos.map((info) => (
                      <span key={info.id}>
                        <b>{info.title}:</b> {info.detail}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {!preflightChecking && hasWarnings && (
              <label className="export-preflight-accept">
                <input
                  type="checkbox"
                  disabled={isJobRunning}
                  checked={warningsAccepted}
                  onChange={(event) => setWarningsAccepted(event.target.checked)}
                />
                <span>I have seen these warnings and accept them</span>
              </label>
            )}
          </div>

          {isThisFormatFailed && activeJob?.errorMessage && (
            <div className="export-inline-banner is-error" role="alert">
              <AlertCircle aria-hidden="true" />
              <span>{activeJob.errorMessage}</span>
            </div>
          )}

          <p className="export-edition-hint">{deliveryHint}</p>
        </div>

        <div className="export-compact-footer">
          <div className="export-estimate">
            <Clock aria-hidden="true" />
            <span>Estimated time · ~{estimatedSeconds} sec</span>
            <ExportInfoTooltip
              label="Estimated processing time details"
              text="Estimated processing time based on previous exports. Queue waiting time is excluded."
              dark={dark}
            />
          </div>
          <div className="export-compact-actions">
            <button type="button" className="export-secondary" onClick={onClose}>
              {isJobRunning ? 'Close' : 'Cancel'}
            </button>
            <button
              type="button"
              className={`export-next${
                isBlocked && !isThisFormatFailed ? ' is-review' : ''
              }`}
              disabled={primaryDisabled}
              onClick={handlePrimaryAction}
            >
              {isJobRunning && <Loader2 className="export-spin" aria-hidden="true" />}
              {!isJobRunning &&
                (isThisFormatFailed || (hasUncheckedMandatory && !hasErrors)) && (
                  <RotateCcw aria-hidden="true" />
                )}
              <span>{primaryLabel}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

interface EditionsModalProps {
  editions: EditionItem[];
  currentRevision: number;
  dark?: boolean;
  onDownloadEdition: (edition: EditionItem) => void;
  onStartNewExport: (format: Format) => void;
  onClose: () => void;
}

export function EditionsModal({
  editions,
  currentRevision,
  dark,
  onDownloadEdition,
  onStartNewExport,
  onClose,
}: EditionsModalProps) {
  const [filter, setFilter] = useState<'All' | Format>('All');
  const [onlyCurrent, setOnlyCurrent] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState('');
  const [formatMenuOpen, setFormatMenuOpen] = useState(false);
  const formatMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (formatMenuOpen) {
          setFormatMenuOpen(false);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [formatMenuOpen, onClose]);

  useEffect(() => {
    if (!formatMenuOpen) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !formatMenuRef.current?.contains(event.target)) {
        setFormatMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [formatMenuOpen]);

  const resolvedEditions = useMemo(
    () =>
      editions.map((item) => {
        const status = getEditionStatus(item, currentRevision);
        return {...item, isCurrent: status.isCurrent, changes: status.changes};
      }),
    [editions, currentRevision],
  );

  const getCountForFilter = (name: 'All' | Format) => {
    if (name === 'All') return resolvedEditions.length;
    return resolvedEditions.filter((item) => item.type === name).length;
  };

  const filteredEditions = resolvedEditions.filter(
    (item) => (filter === 'All' || item.type === filter) && (!onlyCurrent || item.isCurrent),
  );

  const handleNewExportClick = () => {
    if (filter !== 'All') {
      onStartNewExport(filter);
      return;
    }
    setFormatMenuOpen((open) => !open);
  };

  return (
    <div
      className="export-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="export-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="editions-modal-title"
      >
        <div className="export-heading">
          <div>
            <div className="export-heading-title-row">
              <h2 id="editions-modal-title">Editions</h2>
              <ExportInfoTooltip
                label="About edition statuses"
                text="Current editions match the latest version of the story. Outdated editions were exported before subsequent changes were made."
                dark={dark}
              />
            </div>
            <p>Review and download previously exported editions of this story.</p>
          </div>
          <button
            type="button"
            className="export-close"
            aria-label="Close editions"
            onClick={onClose}
          >
            <X />
          </button>
        </div>

        <div className="export-body">
          <div className="export-filter-bar">
            <div className="export-filters" role="group" aria-label="Filter editions">
              {(['All', 'Print PDF', 'PNG', 'JPG'] as const).map((name) => (
                <button
                  type="button"
                  key={name}
                  aria-pressed={filter === name}
                  onClick={() => {
                    setFilter(name);
                    setFormatMenuOpen(false);
                  }}
                >
                  {name} <span>{getCountForFilter(name)}</span>
                </button>
              ))}
            </div>

            <div className="export-history-actions">
              <label className="export-current-toggle">
                <span>Current only</span>
                <input
                  type="checkbox"
                  role="switch"
                  checked={onlyCurrent}
                  onChange={(event) => setOnlyCurrent(event.target.checked)}
                />
              </label>

              <div className="export-new-wrap" ref={formatMenuRef}>
                <button
                  type="button"
                  className="export-next export-new"
                  aria-haspopup={filter === 'All' ? 'menu' : undefined}
                  aria-expanded={filter === 'All' ? formatMenuOpen : undefined}
                  onClick={handleNewExportClick}
                >
                  <Plus aria-hidden="true" />
                  <span>New export</span>
                  {filter === 'All' && (
                    <ChevronDown
                      className={`export-new-chevron${formatMenuOpen ? ' is-open' : ''}`}
                      aria-hidden="true"
                    />
                  )}
                </button>
                {filter === 'All' && formatMenuOpen && (
                  <div className="export-new-menu" role="menu" aria-label="Choose export format">
                    {(['Print PDF', 'PNG', 'JPG'] as Format[]).map((fmt) => (
                      <button
                        type="button"
                        key={fmt}
                        role="menuitem"
                        onClick={() => {
                          setFormatMenuOpen(false);
                          onStartNewExport(fmt);
                        }}
                      >
                        {fmt === 'Print PDF' ? (
                          <FileText aria-hidden="true" />
                        ) : (
                          <FileImage aria-hidden="true" />
                        )}
                        <span>{fmt}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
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
                      className={'export-edition-status ' + (item.isCurrent ? 'is-current' : '')}
                    >
                      <i />
                      {item.isCurrent
                        ? 'Current · No changes since'
                        : `Outdated · ${item.changes} ${
                            item.changes === 1 ? 'change' : 'changes'
                          } since`}
                    </span>
                  </div>
                  <div>{item.detail}</div>
                  <small>{item.meta}</small>
                </div>
                <div className="export-edition-side">
                  <span>{item.type}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onDownloadEdition(item);
                      setDownloadMessage(
                        `Downloading Edition ${item.number} (${item.type}) — no new edition was created.`,
                      );
                    }}
                  >
                    <Download aria-hidden="true" /> Download
                  </button>
                </div>
              </div>
            ))}
            {filteredEditions.length === 0 && (
              <div className="export-empty">No matching editions.</div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export const PastExportsModal = EditionsModal;
