import {useEffect, useRef, useState} from 'react';
import {Check, ChevronDown, X} from 'lucide-react';
import type {FrameItem} from './FramesLayersTree';
import {DealerHintTooltip, getActiveHint, hintKeyForFrame, type DealerHints} from './DealerHint';

type ElementKind = 'text' | 'image' | 'table';

type RightKey =
  | 'content'
  | 'font'
  | 'size'
  | 'colour'
  | 'alignment'
  | 'replace'
  | 'crop'
  | 'editCells'
  | 'editRowsCols'
  | 'tableStyle'
  | 'cellAlignment'
  | 'move'
  | 'resize'
  | 'delete';

type RightDefinition = {key: RightKey; title: string; description: string};

const textRights: RightDefinition[] = [
  {key: 'content', title: 'Edit text', description: 'Change the text content.'},
  {key: 'font', title: 'Change font', description: 'Choose a different typeface.'},
  {key: 'size', title: 'Change text size', description: 'Adjust the font size.'},
  {key: 'colour', title: 'Change text colour', description: 'Choose a different text colour.'},
  {key: 'alignment', title: 'Change text alignment', description: 'Adjust paragraph alignment.'},
];

const imageRights: RightDefinition[] = [
  {key: 'replace', title: 'Replace image', description: 'Choose a different image.'},
  {key: 'crop', title: 'Adjust crop and focal point', description: 'Change how the image is positioned.'},
];

const tableRights: RightDefinition[] = [
  {key: 'editCells', title: 'Edit cell content', description: 'Edit text inside table cells.'},
  {key: 'editRowsCols', title: 'Add or remove rows & columns', description: 'Insert or delete table rows and columns.'},
  {key: 'tableStyle', title: 'Change grid lines & padding', description: 'Modify borders, dashed rules, and spacing.'},
  {key: 'cellAlignment', title: 'Change cell text alignment', description: 'Adjust horizontal and vertical cell alignment.'},
];

const layoutRights: RightDefinition[] = [
  {key: 'move', title: 'Move element', description: 'Change its position on the page.'},
  {key: 'resize', title: 'Resize element', description: 'Change its width and height.'},
  {key: 'delete', title: 'Delete element', description: 'Remove it from the page.'},
];

export const TABLE_ELEMENT_INDEX = 99;

export function EditRightsPanel({
  open,
  onClose,
  frames,
  selected,
  setSelected,
  imageSources,
  headline,
  dealerHints,
  onUpdateDealerHint,
  dark,
}: {
  open: boolean;
  onClose: () => void;
  frames: FrameItem[];
  selected: number;
  setSelected: (index: number) => void;
  imageSources: Record<number, string>;
  headline: string;
  dealerHints?: DealerHints;
  onUpdateDealerHint?: (key: string, value: string) => void;
  dark?: boolean;
}) {
  const eligible: Array<{frame: FrameItem; index: number; kind: ElementKind}> = [
    ...frames
      .map((frame, index) => ({
        frame,
        index,
        kind: (/image/i.test(frame.name) ? 'image' : 'text') as ElementKind,
      }))
      .filter(({frame}) => /text|image/i.test(frame.name)),
    {
      frame: {name: 'Sample table', visible: true, locked: false, opacity: 100},
      index: TABLE_ELEMENT_INDEX,
      kind: 'table',
    },
  ];

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [menuOpen]);

  const [chosen, setChosen] = useState<number | null>(null);
  const [rights, setRights] = useState<Record<number, Partial<Record<RightKey, boolean>>>>({});

  useEffect(() => {
    if (eligible.some(entry => entry.index === selected)) {
      setChosen(selected);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const active =
    chosen !== null && eligible.some(item => item.index === chosen)
      ? chosen
      : eligible.some(item => item.index === selected)
        ? selected
        : eligible[0]?.index;

  const item = eligible.find(entry => entry.index === active);
  const kind: ElementKind = item?.kind ?? 'text';
  const groups = kind === 'image' ? imageRights : kind === 'table' ? tableRights : textRights;
  const sectionTitle =
    kind === 'image' ? 'Image Permissions' : kind === 'table' ? 'Table Permissions' : 'Text Permissions';
  const elementSubtitle =
    kind === 'image' ? 'Image element' : kind === 'table' ? 'Table element' : 'Text element';

  const enabled = (key: RightKey) =>
    rights[active]?.[key] ?? (key === 'content' || key === 'replace' || key === 'editCells');

  const change = (key: RightKey, value: boolean) =>
    setRights(current => ({...current, [active]: {...current[active], [key]: value}}));

  const rows = (items: RightDefinition[]) =>
    items.map(({key, title}) => (
      <label className="rights-row" key={key}>
        <span>
          <strong>{title}</strong>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={enabled(key)}
          onChange={event => change(key, event.target.checked)}
        />
      </label>
    ));

  const thumb = (index: number, name: string, entryKind: ElementKind) => {
    if (entryKind === 'image') {
      return (
        <span
          className="rights-thumb image-thumb"
          style={imageSources[index] ? {backgroundImage: `url(${imageSources[index]})`} : undefined}
        />
      );
    }
    if (entryKind === 'table') {
      return (
        <span className="rights-thumb table-thumb" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </span>
      );
    }
    return (
      <span className="rights-thumb text-thumb">
        {name.includes('Title') ? headline : name.includes('Subtitle') ? 'Electric driving, redefined.' : name}
      </span>
    );
  };

  return (
    <aside
      className={`history-panel rights-panel ${open ? 'open' : ''}`}
      aria-label="Edit Rights"
      aria-hidden={!open}
    >
      <div className="history-head rights-head">
        <div>
          <h2>Edit Rights</h2>
          <p>Choose what can be changed for each element in this story.</p>
        </div>
        <button type="button" aria-label="Close edit rights" onClick={onClose}>
          <X />
        </button>
      </div>
      <div className="history-scroll">
        <div className="rights-picker" ref={menuRef}>
          <span className="rights-select-label" id="rights-picker-label">
            Select an element
          </span>
          <div className="rights-picker-trigger-shell">
            <button
              type="button"
              className="rights-picker-trigger"
              aria-labelledby="rights-picker-label rights-current-name"
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(value => !value)}
            >
              {item && (
                <>
                  {thumb(item.index, item.frame.name, item.kind)}
                  <span className="rights-picker-copy">
                    <strong id="rights-current-name">{item.frame.name}</strong>
                    <small>{elementSubtitle}</small>
                  </span>
                </>
              )}
              <ChevronDown className={menuOpen ? 'rights-chevron open' : 'rights-chevron'} />
            </button>
            {item && dealerHints && getActiveHint(dealerHints, hintKeyForFrame(item.index)) && (
              <span className="rights-trigger-hint">
                <DealerHintTooltip
                  label={item.frame.name}
                  hint={getActiveHint(dealerHints, hintKeyForFrame(item.index))}
                  dark={dark}
                  onSave={
                    onUpdateDealerHint
                      ? next => onUpdateDealerHint(hintKeyForFrame(item.index), next)
                      : undefined
                  }
                  onDelete={
                    onUpdateDealerHint
                      ? () => onUpdateDealerHint(hintKeyForFrame(item.index), '')
                      : undefined
                  }
                />
              </span>
            )}
          </div>
          {menuOpen && (
            <div className="rights-picker-menu" role="listbox" aria-label="Select an element">
              {eligible.map(({frame, index, kind: entryKind}) => {
                const key = hintKeyForFrame(index);
                const hint = dealerHints ? getActiveHint(dealerHints, key) : '';
                const subtitle =
                  entryKind === 'image'
                    ? 'Image element'
                    : entryKind === 'table'
                      ? 'Table element'
                      : 'Text element';
                return (
                  <div
                    className={`rights-picker-option-row${index === active ? ' selected' : ''}`}
                    key={index}
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={index === active}
                      onClick={() => {
                        setChosen(index);
                        setSelected(index);
                        setMenuOpen(false);
                      }}
                    >
                      {thumb(index, frame.name, entryKind)}
                      <span className="rights-picker-copy">
                        <strong>{frame.name}</strong>
                        <small>{subtitle}</small>
                      </span>
                      {index === active && <Check className="rights-check" />}
                    </button>
                    {hint && (
                      <span className="rights-option-hint">
                        <DealerHintTooltip
                          label={frame.name}
                          hint={hint}
                          dark={dark}
                          onSave={onUpdateDealerHint ? next => onUpdateDealerHint(key, next) : undefined}
                          onDelete={onUpdateDealerHint ? () => onUpdateDealerHint(key, '') : undefined}
                        />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {item && (
          <>
            <section className="rights-accordion">
              <h3>{sectionTitle}</h3>
              <div className="rights-list">{rows(groups)}</div>
            </section>
            <section className="rights-accordion">
              <h3>Layout Permissions</h3>
              <div className="rights-list">{rows(layoutRights)}</div>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
