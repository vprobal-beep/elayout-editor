import {useEffect, useId, useLayoutEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {Lightbulb, Pencil, Trash2, X} from 'lucide-react';

export type DealerHints = Record<string, string>;

export const INITIAL_DEALER_HINTS: DealerHints = {
  title:
    'Keep the headline short and punchy (max. 2 lines). Use uppercase for best balance inside the layout frame.',
  dealer:
    'Enter your official dealership name and city only (e.g., Auto Munich Central). Do not include street addresses or phone numbers.',
  'frame-0':
    'Upload a high-resolution vehicle photo (min. 300 dpi, landscape framing). Avoid embedded logos or text overlays.',
};

export function hintKeyForFrame(index: number): string {
  if (index === 5) return 'title';
  if (index === 4) return 'subtitle';
  if (index === 2) return 'dealer';
  if (index === 99) return 'table';
  return `frame-${index}`;
}

export function getActiveHint(hints: DealerHints, key: string): string {
  return (hints[key] ?? '').trim();
}

type TooltipProps = {
  label: string;
  hint: string;
  dark?: boolean;
  variant?: 'inline' | 'art';
  clickOnly?: boolean;
  onSave?: (next: string) => void;
  onDelete?: () => void;
};

/**
 * Field-specific Dealer Hint tooltip popover.
 * Displays guidance text with inline Edit / Delete actions when callbacks are provided.
 * Renders nothing if hint is empty/whitespace.
 */
export function DealerHintTooltip({
  label,
  hint,
  dark,
  variant = 'inline',
  clickOnly = false,
  onSave,
  onDelete,
}: TooltipProps) {
  const cleanHint = hint.trim();
  const [hoverOpen, setHoverOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const editInputRef = useRef<HTMLTextAreaElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [coords, setCoords] = useState<{top: number; left: number; placement: 'top' | 'bottom'}>({
    top: 0,
    left: 0,
    placement: 'top',
  });
  const tooltipId = useId();
  const open = editing || (clickOnly ? pinnedOpen : hoverOpen || pinnedOpen);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => () => clearCloseTimer(), []);

  useEffect(() => {
    if (editing) {
      editInputRef.current?.focus();
      const len = editInputRef.current?.value.length ?? 0;
      editInputRef.current?.setSelectionRange(len, len);
    }
  }, [editing]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (triggerRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      setEditing(false);
      setPinnedOpen(false);
      setHoverOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (editing) {
          event.stopPropagation();
          setEditing(false);
        } else {
          setPinnedOpen(false);
          setHoverOpen(false);
        }
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, editing]);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const updatePosition = () => {
      const trigger = triggerRef.current;
      const popover = popoverRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const popW = popover?.offsetWidth || (editing ? 276 : 248);
      const popH = popover?.offsetHeight || (editing ? 148 : 84);
      const margin = 10;
      const gap = 8;

      const spaceAbove = rect.top - margin;
      const placement: 'top' | 'bottom' = spaceAbove >= popH + gap ? 'top' : 'bottom';
      const top =
        placement === 'top'
          ? Math.max(margin, rect.top - popH - gap)
          : Math.min(window.innerHeight - popH - margin, rect.bottom + gap);

      const preferredLeft = rect.left + rect.width / 2 - popW / 2;
      const left = Math.max(margin, Math.min(window.innerWidth - popW - margin, preferredLeft));
      setCoords({top, left, placement});
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, cleanHint, editing]);

  if (!cleanHint) return null;

  const commitEdit = () => {
    const trimmed = draft.trim();
    if (!trimmed || !onSave) return;
    onSave(trimmed);
    setEditing(false);
  };

  return (
    <span
      className={`dealer-hint-anchor${variant === 'art' ? ' is-art' : ''}`}
      onMouseEnter={
        clickOnly || editing
          ? undefined
          : () => {
              clearCloseTimer();
              setHoverOpen(true);
            }
      }
      onMouseLeave={
        clickOnly || editing
          ? undefined
          : () => {
              clearCloseTimer();
              closeTimerRef.current = window.setTimeout(() => setHoverOpen(false), 120);
            }
      }
    >
      <button
        ref={triggerRef}
        type="button"
        className={`dealer-hint-trigger${variant === 'art' ? ' is-art' : ''}${open ? ' is-open' : ''}`}
        aria-label={`Dealer hint for ${label}`}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={event => {
          event.stopPropagation();
          setPinnedOpen(prev => {
            const next = !prev;
            if (!next) {
              setEditing(false);
              setHoverOpen(false);
            }
            return next;
          });
        }}
        onFocus={clickOnly ? undefined : () => setHoverOpen(true)}
        onBlur={
          clickOnly || editing
            ? undefined
            : event => {
                if (popoverRef.current?.contains(event.relatedTarget as Node | null)) return;
                setHoverOpen(false);
              }
        }
      >
        <Lightbulb aria-hidden="true" />
      </button>
      {open &&
        createPortal(
          <div
            ref={popoverRef}
            id={tooltipId}
            role="tooltip"
            className={`dealer-hint-popover placement-${coords.placement}${dark ? ' is-dark' : ''}${editing ? ' is-editing' : ''}`}
            style={{top: coords.top, left: coords.left}}
            onMouseEnter={
              clickOnly || editing
                ? undefined
                : () => {
                    clearCloseTimer();
                    setHoverOpen(true);
                  }
            }
            onMouseLeave={
              clickOnly || editing
                ? undefined
                : () => {
                    clearCloseTimer();
                    closeTimerRef.current = window.setTimeout(() => setHoverOpen(false), 120);
                  }
            }
            onClick={event => event.stopPropagation()}
          >
            <div className="dealer-hint-popover-head">
              <span className="dealer-hint-popover-eyebrow">
                <Lightbulb aria-hidden="true" />
                Dealer hint
              </span>
              {!editing && (onSave || onDelete) && (
                <div className="dealer-hint-popover-actions">
                  {onSave && (
                    <button
                      type="button"
                      className="dealer-hint-popover-icon-btn"
                      aria-label={`Edit dealer hint for ${label}`}
                      title="Edit hint"
                      onClick={() => {
                        setDraft(cleanHint);
                        setPinnedOpen(true);
                        setEditing(true);
                      }}
                    >
                      <Pencil aria-hidden="true" />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      className="dealer-hint-popover-icon-btn is-danger"
                      aria-label={`Delete dealer hint for ${label}`}
                      title="Delete hint"
                      onClick={() => {
                        setEditing(false);
                        setPinnedOpen(false);
                        setHoverOpen(false);
                        onDelete();
                      }}
                    >
                      <Trash2 aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
            </div>
            {editing ? (
              <div className="dealer-hint-popover-edit">
                <textarea
                  ref={editInputRef}
                  className="dealer-hint-popover-textarea"
                  aria-label={`Edit dealer hint for ${label}`}
                  rows={3}
                  value={draft}
                  placeholder="Add guidance for this field…"
                  onChange={event => setDraft(event.target.value)}
                  onKeyDown={event => {
                    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                      event.preventDefault();
                      commitEdit();
                    }
                  }}
                />
                <div className="dealer-hint-popover-edit-actions">
                  <button
                    type="button"
                    className="dealer-hint-btn"
                    onClick={() => setEditing(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="dealer-hint-btn is-primary"
                    disabled={!draft.trim()}
                    onClick={commitEdit}
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <p className="dealer-hint-popover-text">{cleanHint}</p>
            )}
          </div>,
          document.body,
        )}
    </span>
  );
}

type ArtworkHintItem = {
  index: number;
  label: string;
  hint: string;
  topPx: number;
  leftPx: number;
};

type ArtworkOverlayProps = {
  frames: {name: string; visible: boolean}[];
  dealerHints: DealerHints;
  dark?: boolean;
  measureDeps: ReadonlyArray<unknown>;
  onUpdateHint?: (key: string, value: string) => void;
};

const ART_FRAME_SELECTORS: Record<number, string> = {
  0: '.image-placeholder',
  1: '.title-block hr',
  2: '.dealer p',
  3: '.dealer .logo',
  4: '.title-block p',
  5: '.title-block h1',
  6: '.title-block',
  7: '.dealer',
  8: '.background',
  99: '.art-sample-table',
};

/**
 * Renders fixed-size logo blue lightbulb hint buttons at the top-right corner
 * of each visible artwork frame that has an active dealer hint.
 * Rendered in the unscaled .artboard-position overlay so badge size never scales with zoom.
 */
export function ArtworkHintOverlay({frames, dealerHints, dark, measureDeps, onUpdateHint}: ArtworkOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<ArtworkHintItem[]>([]);

  useLayoutEffect(() => {
    const measure = () => {
      const overlay = overlayRef.current;
      const container = overlay?.closest('.artboard-position');
      const art = container?.querySelector('.art') ?? overlay?.closest('.art');
      if (!overlay || !art) return;
      const overlayRect = overlay.getBoundingClientRect();
      if (!overlayRect.width || !overlayRect.height) return;

      const edgePad = 11;
      const next: ArtworkHintItem[] = [];
      const entries: Array<{index: number; name: string; visible: boolean}> = [
        ...frames.map((frame, index) => ({index, name: frame.name, visible: frame.visible})),
        {index: 99, name: 'Sample table', visible: true},
      ];
      entries.forEach(({index, name, visible}) => {
        if (!visible) return;
        const hint = getActiveHint(dealerHints, hintKeyForFrame(index));
        if (!hint) return;
        const selector = ART_FRAME_SELECTORS[index];
        const target = selector ? art.querySelector(selector) : null;
        let topPx = 14;
        let leftPx = overlayRect.width - 14;
        if (target) {
          const rect = target.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const rawLeft = rect.right - overlayRect.left;
            const rawTop = rect.top - overlayRect.top;
            if (index === 8) {
              // Full-bleed background frame: tuck inside the top-right corner of the artboard.
              leftPx = overlayRect.width - 14;
              topPx = 14;
            } else {
              // Clamp gently inside the artboard bounds so edge-hugging frames remain unclipped.
              leftPx = Math.max(edgePad, Math.min(overlayRect.width - edgePad, rawLeft));
              topPx = Math.max(edgePad, Math.min(overlayRect.height - edgePad, rawTop));
            }
          }
        }
        next.push({
          index,
          label: name,
          hint,
          topPx,
          leftPx,
        });
      });
      setItems(next);
    };

    measure();
    const container = overlayRef.current?.closest('.artboard-position') ?? overlayRef.current;
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && container ? new ResizeObserver(measure) : null;
    if (resizeObserver && container) resizeObserver.observe(container);
    window.addEventListener('resize', measure);
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frames, dealerHints, ...measureDeps]);

  return (
    <div ref={overlayRef} className="art-hint-overlay" aria-label="Artwork dealer hints">
      {items.map(item => {
        const key = hintKeyForFrame(item.index);
        return (
          <div
            key={item.index}
            className="art-hint-pin"
            style={{top: `${item.topPx}px`, left: `${item.leftPx}px`}}
            onClick={event => event.stopPropagation()}
          >
            <DealerHintTooltip
              label={item.label}
              hint={item.hint}
              dark={dark}
              variant="art"
              clickOnly
              onSave={onUpdateHint ? next => onUpdateHint(key, next) : undefined}
              onDelete={onUpdateHint ? () => onUpdateHint(key, '') : undefined}
            />
          </div>
        );
      })}
    </div>
  );
}

type EditorProps = {
  fieldLabel: string;
  value: string;
  onChange: (next: string) => void;
};

/**
 * Hint authoring card rendered in the right-hand inspector whenever a layer is selected.
 * Shows neutral grey "Add Hint" when empty and logo blue highlighted "Dealer hint" when active.
 * Editing and deleting are also available directly inside the hint tooltip popover.
 */
export function DealerHintEditor({fieldLabel, value, onChange}: EditorProps) {
  const inputId = useId();
  const isActive = value.trim().length > 0;

  return (
    <div
      className={`dealer-hint-editor${isActive ? ' is-active' : ''}`}
      role="region"
      aria-label={`Dealer hint for ${fieldLabel}`}
    >
      <div className="dealer-hint-editor-head">
        <label htmlFor={inputId} className="dealer-hint-editor-label">
          <Lightbulb className="dealer-hint-title-icon" aria-hidden="true" />
          {isActive ? 'Dealer hint' : 'Add Hint'}
          {isActive && <span className="dealer-hint-status-dot" aria-label="Hint active" title="Hint active" />}
        </label>
        <div className="dealer-hint-editor-actions">
          {isActive && <span className="dealer-hint-active-text">Active</span>}
          {value.length > 0 && (
            <button
              type="button"
              className="dealer-hint-clear-btn"
              aria-label={`Clear dealer hint for ${fieldLabel}`}
              onClick={() => onChange('')}
            >
              <X aria-hidden="true" />
              Clear
            </button>
          )}
        </div>
      </div>
      <textarea
        id={inputId}
        className="dealer-hint-textarea"
        rows={3}
        value={value}
        placeholder="Add guidance for this field…"
        onChange={event => onChange(event.target.value)}
      />
    </div>
  );
}
