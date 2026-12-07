import {Shapes} from 'lucide-react';

export function ShapesPopup({onAction}:{onAction:(message:string)=>void}){
  const shapesList = [
    { label: 'Rectangle', icon: '<rect x="3" y="5" width="18" height="14" rx="2"/>' },
    { label: 'Ellipse', icon: '<ellipse cx="12" cy="12" rx="9" ry="7"/>' },
    { label: 'Polygon', icon: '<polygon points="12 3 21 9 18 20 6 20 3 9"/>' },
    { label: 'Line', icon: '<path d="M4 20 20 4"/>' },
    { label: 'Arrow', icon: '<path d="M4 12h16M14 6l6 6-6 6"/>' },
    { label: 'Callout', icon: '<path d="M4 4h16v12H9l-5 4V4z"/>' },
  ];
  return (
    <div className="shapes-popup open" role="dialog" aria-label="Insert shapes">
      <div className="table-popup-title">
        <Shapes />
        <strong>Shapes</strong>
      </div>
      {shapesList.map(({label, icon}) => (
        <button key={label} type="button" onClick={() => onAction(`${label} shape selected`)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{__html: icon}} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
