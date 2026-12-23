import {useEffect, useRef, useState} from 'react';
import {HintCard} from './DealerHint';

type ImagePropertiesProps = {
  background?: boolean;
  image: string;
  hint: string;
  onUpdate: (nextImage: string) => void;
};

export function ImageProperties({background = false, image, hint, onUpdate}: ImagePropertiesProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [draftImage, setDraftImage] = useState(image);

  useEffect(() => {
    setDraftImage(image);
  }, [image]);

  return (
    <div className="customer-text-panel">
      <div className="customer-text-block">
        <span className="customer-text-overline">Preview</span>
        <div className="customer-image-preview">
          {draftImage ? (
            <img src={draftImage} alt="Selected image preview" className="customer-image-preview-img" />
          ) : (
            <div className="customer-text-preview-empty">No image selected</div>
          )}
        </div>
      </div>

      {!background && (
        <>
          <button type="button" className="image-replace customer-image-replace-btn" onClick={() => fileRef.current?.click()}>
            Replace picture…
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={event => {
              const selectedFile = event.target.files?.[0];
              if (!selectedFile) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  setDraftImage(reader.result);
                }
              };
              reader.readAsDataURL(selectedFile);
              event.currentTarget.value = '';
            }}
          />
        </>
      )}

      <HintCard hint={hint} />

      {!background && (
        <button type="button" className="customer-text-update-btn" onClick={() => onUpdate(draftImage)}>
          Update
        </button>
      )}
    </div>
  );
}
