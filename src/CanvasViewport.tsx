import {useLayoutEffect, useRef, useState, type ReactNode} from 'react';

const ARTBOARD_SIZE = 560;
const RULER_MARKS = Array.from({length: 11}, (_, index) => index * 20);

interface CanvasViewportProps {
  children: ReactNode;
  overlay?: ReactNode;
  zoom: number;
  fit: boolean;
  onFitZoom: (zoom: number) => void;
}

export function CanvasViewport({children, overlay, zoom, fit, onFitZoom}: CanvasViewportProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({width: 0, height: 0});

  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      setSize({width: element.clientWidth, height: element.clientHeight});
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const fitScale = Math.max(0.1, Math.min(size.width - 104, size.height - 96) / ARTBOARD_SIZE);
  const scale = fit ? Math.min(fitScale, 1) : zoom / 78;
  const boardSize = ARTBOARD_SIZE * scale;
  const surfaceWidth = Math.max(size.width, boardSize + 104);
  const surfaceHeight = Math.max(size.height, boardSize + 96);

  useLayoutEffect(() => {
    if (fit && size.width && size.height) onFitZoom(scale * 78);
  }, [fit, scale, size.width, size.height, onFitZoom]);

  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    element.scrollLeft = (surfaceWidth - element.clientWidth) / 2;
    element.scrollTop = (surfaceHeight - element.clientHeight) / 2;
  }, [surfaceWidth, surfaceHeight, size.width, size.height, scale]);

  return (
    <div className="workspace" ref={viewport} aria-label="Document canvas">
      <div className="canvas-surface" style={{width: surfaceWidth, height: surfaceHeight}}>
        <div className="artboard-position" style={{width: boardSize, height: boardSize}}>
          <div className="ruler" aria-hidden="true">
            {RULER_MARKS.map(mark => <span key={mark}>{mark}</span>)}
          </div>
          <div className="vertical-ruler" aria-hidden="true">
            {RULER_MARKS.map(mark => <span key={mark}>{mark}</span>)}
          </div>
          <div className="artboard-scale" style={{transform: `scale(${scale})`}}>
            {children}
          </div>
          {overlay}
        </div>
      </div>
    </div>
  );
}
