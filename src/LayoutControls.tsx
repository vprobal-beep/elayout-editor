import {useState} from 'react';
import {RotateCcw, RotateCw, Scissors, Scan, ArrowLeftRight} from 'lucide-react';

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
      <strong className="layout-row-title"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15v-3.014M16 15v-3.014M20 6H4m16 2V4M4 8V4m4 11v-3.014"/><rect width="18" height="7" x="3" y="12" rx="1"/></svg> Page size</strong>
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
      <strong className="layout-row-title layout-guide-title"><Scan size={15}/> Margins <small>this page</small></strong>
      {edgeFields('Margin', margins, setMargins)}
      <span className="unit">mm</span>
    </div>
    <div className="layout-control-row">
      <strong className="layout-row-title layout-guide-title"><Scissors size={15}/> Bleed <small>whole story</small></strong>
      {edgeFields('Bleed', bleed, setBleed)}
      <span className="unit">mm</span>
    </div>
    <div className="layout-control-row">
      <strong className="layout-row-title"><ArrowLeftRight size={15} aria-hidden="true"/> Turn</strong>
      <button className="layout-action" onClick={rotate}>Swap orientation</button>
      <button className="layout-action icon" aria-label="Rotate clockwise" title="Rotate clockwise" onClick={rotate}><RotateCw size={16}/></button>
      <button className="layout-action icon" aria-label="Rotate counterclockwise" title="Rotate counterclockwise" onClick={rotate}><RotateCcw size={16}/></button>
    </div>
  </section>;
}
