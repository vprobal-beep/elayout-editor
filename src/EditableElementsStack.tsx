import {useEffect, useRef, useState} from 'react';
import {Minus, Plus} from 'lucide-react';
import {TextProperties, type TextVariant} from './TextProperties';
import {ImageProperties} from './ImageProperties';
import {DealerHintTooltip, getActiveHint, hintKeyForFrame, type DealerHints} from './DealerHint';

type EditableCardDef =
  | {
      index: number;
      kind: 'text';
      variant: TextVariant;
      title: string;
      value: string;
    }
  | {
      index: number;
      kind: 'image';
      title: string;
      value: string;
    };

type EditableElementsStackProps = {
  expandedIndex: number;
  headline: string;
  subtitle: string;
  dealerName: string;
  insetImage: string;
  dealerHints: DealerHints;
  dark?: boolean;
  onToggle: (index: number) => void;
  onUpdateText: (index: number, next: string) => void;
  onUpdateImage: (index: number, next: string) => void;
};

export function EditableElementsStack({
  expandedIndex,
  headline,
  subtitle,
  dealerName,
  insetImage,
  dealerHints,
  dark = false,
  onToggle,
  onUpdateText,
  onUpdateImage,
}: EditableElementsStackProps) {
  const cardRefs = useRef<Record<number, HTMLElement | null>>({});
  const [imageFileName, setImageFileName] = useState('dashboard.jpg');

  useEffect(() => {
    const el = cardRefs.current[expandedIndex];
    if (el) {
      el.scrollIntoView({block: 'nearest', behavior: 'smooth'});
    }
  }, [expandedIndex]);

  const items: EditableCardDef[] = [
    {index: 5, kind: 'text', variant: 'headline', title: 'Headline', value: headline},
    {index: 4, kind: 'text', variant: 'subtitle', title: 'Subtitle', value: subtitle},
    {index: 0, kind: 'image', title: 'Image', value: insetImage},
    {index: 2, kind: 'text', variant: 'dealer', title: 'Text', value: dealerName},
  ];

  return (
    <div className="editable-stack" role="list" aria-label="Edit your design">
      {items.map(item => {
        const isOpen = expandedIndex === item.index;
        const hint = getActiveHint(dealerHints, hintKeyForFrame(item.index));
        const compactText =
          item.kind === 'text' ? item.value.replace(/\s+/g, ' ').trim() || 'Empty text' : imageFileName;

        return (
          <div
            key={item.index}
            ref={node => {
              cardRefs.current[item.index] = node;
            }}
            role="listitem"
            className={`editable-card${isOpen ? ' is-open' : ''}`}
          >
            <div className="editable-card-header">
              <button
                type="button"
                className="editable-card-trigger"
                aria-expanded={isOpen}
                onClick={() => onToggle(isOpen ? -1 : item.index)}
              >
                <span className="editable-card-header-main">
                  {item.kind === 'image' && !isOpen && item.value && (
                    <img
                      src={item.value}
                      alt=""
                      aria-hidden="true"
                      className="editable-card-thumb"
                    />
                  )}
                  <span className="editable-card-heading-group">
                    <span className="editable-card-title">{item.title}</span>
                    {!isOpen && (
                      <span className="editable-card-snippet">{compactText}</span>
                    )}
                  </span>
                </span>
              </button>
              <span className="editable-card-actions">
                {!isOpen && hint && (
                  <span className="editable-card-hint">
                    <DealerHintTooltip label={item.title} hint={hint} dark={dark} />
                  </span>
                )}
                <button
                  type="button"
                  className="editable-card-toggle"
                  aria-expanded={isOpen}
                  aria-label={isOpen ? `Collapse ${item.title}` : `Expand ${item.title}`}
                  onClick={() => onToggle(isOpen ? -1 : item.index)}
                >
                  {isOpen ? <Minus aria-hidden="true" /> : <Plus aria-hidden="true" />}
                </button>
              </span>
            </div>

            {isOpen && (
              <div className="editable-card-body">
                {item.kind === 'text' ? (
                  <TextProperties
                    variant={item.variant}
                    value={item.value}
                    hint={hint}
                    onUpdate={next => onUpdateText(item.index, next)}
                  />
                ) : (
                  <ImageProperties
                    image={item.value}
                    hint={hint}
                    onUpdate={(next, fileName) => {
                      if (fileName) setImageFileName(fileName);
                      onUpdateImage(item.index, next);
                    }}
                  />
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
