import {useEffect, useLayoutEffect, useRef, useState} from 'react';

export type PageOptionsAnchor = {
  index: number;
  top: number;
  bottom: number;
  left: number;
  right: number;
};

type Props = {
  anchor: PageOptionsAnchor;
  pageTitle: string;
  pageIndex: number;
  totalPages: number;
  frozen: boolean;
  checkedOut: boolean;
  onRename: () => void;
  onDuplicate: () => void;
  onMoveEarlier: () => void;
  onMoveLater: () => void;
  onToggleFreeze: () => void;
  onDelete: () => void;
  onClose: () => void;
};

export function PageOptionsMenu({
  anchor,
  pageTitle,
  pageIndex,
  totalPages,
  frozen,
  checkedOut,
  onRename,
  onDuplicate,
  onMoveEarlier,
  onMoveLater,
  onToggleFreeze,
  onDelete,
  onClose,
}: Props) {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<{top: number; left: number; ready: boolean}>({
    top: anchor.bottom + 4,
    left: Math.max(12, anchor.right - 220),
    ready: false,
  });

  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const margin = 12;
    const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
    const desiredLeft = anchor.right - rect.width;
    const left = Math.min(maxLeft, Math.max(margin, desiredLeft));

    let top = anchor.bottom + 4;
    if (top + rect.height > window.innerHeight - margin) {
      top = Math.max(margin, anchor.top - rect.height - 4);
    }

    setPosition({top, left, ready: true});
  }, [anchor, checkedOut, pageIndex, totalPages]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Element &&
        !event.target.closest('.page-options-popup, .page-more-btn')
      ) {
        onClose();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const handleResize = () => onClose();

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [onClose]);

  const canMoveEarlier = pageIndex > 0;
  const canMoveLater = pageIndex < totalPages - 1;
  const canDelete = checkedOut && totalPages > 1;
  const disabled = !checkedOut;

  return (
    <div
      ref={menuRef}
      className={`page-options-popup${disabled ? ' is-readonly' : ''}`}
      role="menu"
      aria-label={`Page options for ${pageTitle}`}
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`,
        visibility: position.ready ? 'visible' : 'hidden',
      }}
      onClick={event => event.stopPropagation()}
    >
      {disabled && (
        <div className="page-options-notice" role="presentation">
          CHECK OUT THE STORY TO MAKE CHANGES.
        </div>
      )}

      <button
        type="button"
        className="page-options-item"
        role="menuitem"
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          onRename();
          onClose();
        }}
      >
        Rename page
      </button>

      <button
        type="button"
        className="page-options-item"
        role="menuitem"
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          onDuplicate();
          onClose();
        }}
      >
        Duplicate page
      </button>

      {canMoveEarlier && (
        <button
          type="button"
          className="page-options-item"
          role="menuitem"
          disabled={disabled}
          onClick={() => {
            if (disabled) return;
            onMoveEarlier();
            onClose();
          }}
        >
          Move earlier
        </button>
      )}

      {canMoveLater && (
        <button
          type="button"
          className="page-options-item"
          role="menuitem"
          disabled={disabled}
          onClick={() => {
            if (disabled) return;
            onMoveLater();
            onClose();
          }}
        >
          Move later
        </button>
      )}

      <div className="page-options-divider" role="separator" />

      <button
        type="button"
        className="page-options-item"
        role="menuitem"
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          onToggleFreeze();
          onClose();
        }}
      >
        {frozen ? 'Unfreeze page' : 'Freeze page'}
      </button>

      <button
        type="button"
        className="page-options-item danger"
        role="menuitem"
        disabled={!canDelete}
        onClick={() => {
          if (!canDelete) return;
          onDelete();
          onClose();
        }}
      >
        Delete page
      </button>
    </div>
  );
}
