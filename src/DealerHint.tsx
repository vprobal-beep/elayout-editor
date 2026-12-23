import {useEffect, useId, useLayoutEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {Lightbulb, Lock, Pencil} from 'lucide-react';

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
 * Read-only Hint tooltip popover.
 * Renders nothing if hint is empty/whitespace.
 */
export function DealerHintTooltip({
  label,
  hint,
  dark,
  variant = 'inline',
  clickOnly = false,
}: TooltipProps) {
  const cleanHint = hint.trim();
  const [hoverOpen, setHoverOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [coords, setCoords] = useState<{top: number; left: number; placement: 'top' | 'bottom'}>({
    top: 0,
    left: 0,
    placement: 'top',
  });
  const tooltipId = useId();
  const open = clickOnly ? pinnedOpen : hoverOpen || pinnedOpen;

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => () => clearCloseTimer(), []);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (triggerRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      setPinnedOpen(false);
      setHoverOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPinnedOpen(false);
        setHoverOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const updatePosition = () => {
      const trigger = triggerRef.current;
      const popover = popoverRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const popW = popover?.offsetWidth || 248;
      const popH = popover?.offsetHeight || 84;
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
  }, [open, cleanHint]);

  if (!cleanHint) return null;

  return (
    <span
      className={`dealer-hint-anchor${variant === 'art' ? ' is-art' : ''}`}
      onMouseEnter={
        clickOnly
          ? undefined
          : () => {
              clearCloseTimer();
              setHoverOpen(true);
            }
      }
      onMouseLeave={
        clickOnly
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
        aria-label={`Hint for ${label}`}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={event => {
          event.stopPropagation();
          setPinnedOpen(prev => {
            const next = !prev;
            if (!next) setHoverOpen(false);
            return next;
          });
        }}
        onFocus={clickOnly ? undefined : () => setHoverOpen(true)}
        onBlur={
          clickOnly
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
            className={`dealer-hint-popover placement-${coords.placement}${dark ? ' is-dark' : ''}`}
            style={{top: coords.top, left: coords.left}}
            onMouseEnter={
              clickOnly
                ? undefined
                : () => {
                    clearCloseTimer();
                    setHoverOpen(true);
                  }
            }
            onMouseLeave={
              clickOnly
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
                Hint
              </span>
            </div>
            <p className="dealer-hint-popover-text">{cleanHint}</p>
          </div>,
          document.body,
        )}
    </span>
  );
}

type ArtworkPinItem = {
  index: number;
  label: string;
  topPx: number;
  leftPx: number;
};

export type LockedClickFeedback = {
  index: number;
  nonce: number;
  xRatio?: number;
  yRatio?: number;
};

type ArtworkOverlayProps = {
  frames: {name: string; visible: boolean}[];
  editableIndices?: ReadonlyArray<number>;
  dealerHints?: DealerHints;
  dark?: boolean;
  selectedIndex?: number;
  lockedClick?: LockedClickFeedback | null;
  measureDeps: ReadonlyArray<unknown>;
  onSelectFrame?: (index: number) => void;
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
 * Renders fixed-size corner indicators on the artwork canvas:
 * - Small green edit icon on editable elements
 * - Small red lock icon when the user attempts to click a locked element
 */
export function ArtworkHintOverlay({
  frames,
  editableIndices = [],
  selectedIndex,
  lockedClick = null,
  measureDeps,
  onSelectFrame,
}: ArtworkOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<ArtworkPinItem[]>([]);
  const [lockPin, setLockPin] = useState<{topPx: number; leftPx: number; nonce: number} | null>(null);

  useLayoutEffect(() => {
    const editableSet = new Set(editableIndices);
    const measure = () => {
      const overlay = overlayRef.current;
      const container = overlay?.closest('.artboard-position');
      const art = container?.querySelector('.art') ?? overlay?.closest('.art');
      if (!overlay || !art) return;
      const overlayRect = overlay.getBoundingClientRect();
      if (!overlayRect.width || !overlayRect.height) return;

      const edgePad = 14;
      const next: ArtworkPinItem[] = [];
      frames.forEach((frame, index) => {
        if (!frame.visible) return;
        if (!editableSet.has(index)) return;
        const selector = ART_FRAME_SELECTORS[index];
        const target = selector ? art.querySelector(selector) : null;
        let topPx = 18;
        let leftPx = overlayRect.width - 18;
        if (target) {
          const rect = target.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const rawLeft = rect.right - overlayRect.left;
            const rawTop = rect.top - overlayRect.top;
            if (index === 8) {
              leftPx = overlayRect.width - 18;
              topPx = 18;
            } else {
              leftPx = Math.max(edgePad, Math.min(overlayRect.width - edgePad, rawLeft));
              topPx = Math.max(edgePad, Math.min(overlayRect.height - edgePad, rawTop));
            }
          }
        }
        next.push({
          index,
          label: frame.name,
          topPx,
          leftPx,
        });
      });
      setItems(next);

      if (lockedClick !== null) {
        const selector = ART_FRAME_SELECTORS[lockedClick.index];
        const target = selector ? art.querySelector(selector) : null;
        if (
          lockedClick.index === 8 &&
          typeof lockedClick.xRatio === 'number' &&
          typeof lockedClick.yRatio === 'number'
        ) {
          const leftPx = Math.max(
            edgePad,
            Math.min(overlayRect.width - edgePad, lockedClick.xRatio * overlayRect.width),
          );
          const topPx = Math.max(
            edgePad,
            Math.min(overlayRect.height - edgePad, lockedClick.yRatio * overlayRect.height),
          );
          setLockPin({topPx, leftPx, nonce: lockedClick.nonce});
        } else if (lockedClick.index === 8) {
          setLockPin({topPx: 18, leftPx: overlayRect.width - 18, nonce: lockedClick.nonce});
        } else if (target) {
          const rect = target.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const leftPx = Math.max(
              edgePad,
              Math.min(overlayRect.width - edgePad, rect.right - overlayRect.left),
            );
            const topPx = Math.max(
              edgePad,
              Math.min(overlayRect.height - edgePad, rect.top - overlayRect.top),
            );
            setLockPin({topPx, leftPx, nonce: lockedClick.nonce});
          } else {
            setLockPin(null);
          }
        } else {
          setLockPin(null);
        }
      } else {
        setLockPin(null);
      }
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
  }, [frames, lockedClick, ...measureDeps]);

  return (
    <div ref={overlayRef} className="art-hint-overlay" aria-label="Artwork indicators">
      {items.map(item => (
        <div
          key={item.index}
          className="art-hint-pin"
          style={{top: `${item.topPx}px`, left: `${item.leftPx}px`}}
          onClick={event => event.stopPropagation()}
        >
          <button
            type="button"
            className={`art-editable-badge${selectedIndex === item.index ? ' is-selected' : ''}`}
            title={`Editable: ${item.label}`}
            aria-label={`Edit ${item.label}`}
            onClick={event => {
              event.stopPropagation();
              onSelectFrame?.(item.index);
            }}
          >
            <Pencil aria-hidden="true" />
          </button>
        </div>
      ))}
      {lockPin && (
        <div
          key={lockPin.nonce}
          className="art-lock-pin"
          style={{top: `${lockPin.topPx}px`, left: `${lockPin.leftPx}px`}}
          aria-hidden="true"
        >
          <span className="art-lock-badge is-red">
            <Lock />
          </span>
        </div>
      )}
    </div>
  );
}

type HintCardProps = {
  hint: string;
  showEmpty?: boolean;
};

/**
 * Read-only Hint card rendered in the right-hand inspector.
 */
export function HintCard({hint, showEmpty = false}: HintCardProps) {
  const cleanHint = hint.trim();
  const hasHint = cleanHint.length > 0;
  if (!hasHint && !showEmpty) return null;

  return (
    <div className={`customer-dealer-hint${hasHint ? ' is-active' : ''}`} role="note" aria-label="Hint">
      <div className="customer-dealer-hint-head">
        <Lightbulb aria-hidden="true" />
        <span>Hint</span>
      </div>
      <p className={hasHint ? 'customer-dealer-hint-body' : 'customer-dealer-hint-empty'}>
        {hasHint ? cleanHint : 'No hint for this field.'}
      </p>
    </div>
  );
}
