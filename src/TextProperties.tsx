import {useEffect, useId, useState} from 'react';
import {HintCard} from './DealerHint';

export type TextVariant = 'headline' | 'subtitle' | 'dealer';

type TextPropertiesProps = {
  variant: TextVariant;
  value: string;
  hint: string;
  onUpdate: (next: string) => void;
};

export function TextProperties({variant, value, hint, onUpdate}: TextPropertiesProps) {
  const inputId = useId();
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const commitUpdate = () => {
    onUpdate(draft);
  };

  return (
    <div className="customer-text-panel">
      <div className="customer-text-block">
        <span className="customer-text-overline">Preview</span>
        <div className="customer-text-preview" aria-live="polite">
          {draft.trim() ? (
            <div className={`customer-text-preview-content is-${variant}`}>{draft}</div>
          ) : (
            <div className="customer-text-preview-empty">Empty text</div>
          )}
        </div>
      </div>

      <div className="customer-text-block">
        <label htmlFor={inputId} className="customer-text-field-label">
          Update text
        </label>
        <textarea
          id={inputId}
          className="customer-text-input"
          rows={variant === 'headline' ? 3 : 2}
          value={draft}
          placeholder="Enter text…"
          onChange={event => setDraft(event.target.value)}
          onKeyDown={event => {
            if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
              event.preventDefault();
              commitUpdate();
            }
          }}
        />
      </div>

      <HintCard hint={hint} />

      <button type="button" className="customer-text-update-btn" onClick={commitUpdate}>
        Update
      </button>
    </div>
  );
}
