import {useState} from 'react';
import {X} from 'lucide-react';

export function MetadataPanel({open,onClose}:{open:boolean;onClose:()=>void}){
  const [rate,setRate]=useState('0');
  const [columns,setColumns]=useState('1');
  const total=2730*(Number(rate.replace(',','.'))||0)*(Number(columns)||0);
  return <aside className={`history-panel metadata-panel ${open?'open':''}`} aria-label="Metadata" aria-hidden={!open}>
    <div className="history-head"><h2>Metadata</h2><button type="button" aria-label="Close metadata" onClick={onClose}><X/></button></div>
    <div className="history-scroll">
      <section className="metadata-slide-card">
        <div className="metadata-slide-heading"><strong>Story metadata</strong><span>Checked out to you</span></div>
        <div className="metadata-slide-body"><dl><dt>Valid from</dt><dd>no bound</dd><dt>Valid until</dt><dd>no bound</dd></dl>
          <p>From the template — changed on the Templates screen.</p>
          <div className="metadata-slide-actions"><button>Check in</button><button>Release without saving</button><button className="metadata-archive">Archive</button></div>
        </div>
      </section>
      <section className="metadata-slide-card">
        <div className="metadata-slide-heading"><strong>Price estimate (€)</strong></div>
        <div className="metadata-slide-body"><div className="metadata-estimate-fields"><label>€/mm<input inputMode="decimal" value={rate} onChange={event=>setRate(event.target.value)}/></label><label>Columns<input type="number" min="1" value={columns} onChange={event=>setColumns(event.target.value)}/></label><div><span>Total</span><strong>{total.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></div></div>
          <p>Estimate only — 2730 mm × €/mm × columns. Not saved, not in the PDF or order.</p>
        </div>
      </section>
    </div>
  </aside>;
}
