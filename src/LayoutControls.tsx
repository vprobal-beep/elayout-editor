import {useState} from 'react';
import {RotateCcw, RotateCw, Scissors, Scan} from 'lucide-react';

type Edges = {top: number; right: number; bottom: number; left: number};

export function LayoutControls() {
  const [width, setWidth] = useState(210);
  const [height, setHeight] = useState(210);
  const [sizePreset, setSizePreset] = useState('custom');
  const [margins, setMargins] = useState<Edges>({top: 15, right: 15, bottom: 15, left: 15});
  const [bleed, setBleed] = useState<Edges>({top: 3, right: 3, bottom: 3, left: 3});
  const edgeFields = (label: string, values: Edges, update: (values: Edges) => void) =>
    (['top', 'right', 'bottom', 'left'] as const).map(edge =>
      <label className="layout-number" key={edge}>
        <span>{edge[0].toUpperCase()}</span>
        <input type="number" min="0" aria-label={`${label} ${edge}`} value={values[edge]}
          onChange={event => update({...values, [edge]: Number(event.target.value)})}/>
      </label>
    );
  const rotate = () => { setWidth(height); setHeight(width); };

  return <section className="layout-controls" aria-label="Layout controls">
    <h2>Layout</h2>
    <div className="layout-control-row">
      <strong className="layout-row-title">Page size</strong>
      <select aria-label="Page size" value={sizePreset} onChange={event => {
        const preset = event.target.value;
        setSizePreset(preset);
        if (preset === 'a4') { setWidth(210); setHeight(297); }
        if (preset === 'square') { setWidth(210); setHeight(210); }
      }}>
        <option value="custom">Custom ({width}×{height})</option>
        <option value="square">Square (210×210)</option>
        <option value="a4">A4 (210×297)</option>
      </select>
      <label className="layout-number"><span>W</span><input type="number" min="1" aria-label="Page width" value={width} onChange={event => {setWidth(Number(event.target.value)); setSizePreset('custom');}}/></label>
      <label className="layout-number"><span>H</span><input type="number" min="1" aria-label="Page height" value={height} onChange={event => {setHeight(Number(event.target.value)); setSizePreset('custom');}}/></label>
      <span className="unit">mm</span>
    </div>
    <div className="layout-control-row">
      <strong className="layout-row-title"><Scan size={15}/> Margins <small>this page</small></strong>
      {edgeFields('Margin', margins, setMargins)}
      <span className="unit">mm</span>
    </div>
    <div className="layout-control-row">
      <strong className="layout-row-title"><Scissors size={15}/> Bleed <small>whole story</small></strong>
      {edgeFields('Bleed', bleed, setBleed)}
      <span className="unit">mm</span>
    </div>
    <div className="layout-control-row">
      <strong className="layout-row-title">Turn</strong>
      <button className="layout-action" onClick={rotate}>Swap orientation</button>
      <button className="layout-action icon" aria-label="Rotate clockwise" title="Rotate clockwise" onClick={rotate}><RotateCw size={16}/></button>
      <button className="layout-action icon" aria-label="Rotate counterclockwise" title="Rotate counterclockwise" onClick={rotate}><RotateCcw size={16}/></button>
    </div>
  </section>;
}
