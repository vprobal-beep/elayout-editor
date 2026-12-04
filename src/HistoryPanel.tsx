import {useState} from 'react';
import {ChevronDown, ChevronRight, Clock3, FileText, Printer, X} from 'lucide-react';

type Entry={time:string;title:string;detail:string;by:string};
type Group={label:string;date:string;entries:Entry[]};

const changes:Group[]=[
  {label:'Today',date:'4 Dec 2026',entries:[]},
  {label:'This Week',date:'30 Nov – 4 Dec 2026',entries:[
    {time:'03/12/2026 · 18:33:54',title:'#1720 Layout changed',detail:'1 × frame changed · The story is here',by:'superadmin'},
    {time:'03/12/2026 · 17:18:05',title:'#1719 Preflight warnings acknowledged',detail:'Preflight warnings acknowledged.',by:'superadmin'},
    {time:'03/12/2026 · 17:18:05',title:'#1718 Published edition',detail:'Print PDF · with print marks · PDF/X-4 · PSO Coated v3 (FOGRA51) · edition 3',by:'superadmin'},
    {time:'03/12/2026 · 17:16:29',title:'#1717 Preflight warnings acknowledged',detail:'Preflight warnings acknowledged.',by:'superadmin'},
    {time:'03/12/2026 · 17:16:29',title:'#1716 Published edition',detail:'PNG · 300 dpi · for print · edition 2',by:'superadmin'},
    {time:'03/12/2026 · 00:04:12',title:'#1715 Layout changed',detail:'1 × page setup changed · Go back to this',by:'uiux.designer'},
    {time:'02/12/2026 · 19:13:45',title:'#1714 Layout changed',detail:'1 × frame added · Go back to this',by:'uiux.designer'}]}
];
const editions:Group[]=[
  {label:'Today',date:'4 Dec 2026',entries:[]},
  {label:'This Week',date:'30 Nov – 4 Dec 2026',entries:[
    {time:'03/12/2026 · 17:18:05',title:'Edition 3 · Print PDF',detail:'With print marks · PDF/X-4 · PSO Coated v3 (FOGRA51) · Published in event #1718',by:'superadmin'},
    {time:'03/12/2026 · 17:16:29',title:'Edition 2 · PNG',detail:'300 dpi · for print · Published in event #1716',by:'superadmin'}]}
];

export function HistoryPanel({open,onClose}:{open:boolean;onClose:()=>void}){
  const [tab,setTab]=useState<'changes'|'editions'>('changes');
  const [expanded,setExpanded]=useState<Record<string,boolean>>({'Today':true,'This Week':true});
  const groups=tab==='changes'?changes:editions;
  return <aside className={`history-panel ${open?'open':''}`} aria-label="History" aria-hidden={!open}>
    <div className="history-head"><div><h2>History</h2><p>Timeline of story activity</p></div><button type="button" aria-label="Close history" onClick={onClose}><X/></button></div>
    <div className="history-tabs" role="tablist" aria-label="History view">
      <button type="button" role="tab" aria-selected={tab==='changes'} className={tab==='changes'?'active':''} onClick={()=>setTab('changes')}>Change History</button>
      <button type="button" role="tab" aria-selected={tab==='editions'} className={tab==='editions'?'active':''} onClick={()=>setTab('editions')}>Print Editions</button>
    </div>
    <div className="history-scroll" role="tabpanel">
      {groups.map(group=><section className="history-group" key={group.label}>
        <button type="button" className="history-group-toggle" aria-expanded={!!expanded[group.label]} onClick={()=>setExpanded(current=>({...current,[group.label]:!current[group.label]}))}>
          {expanded[group.label]?<ChevronDown/>:<ChevronRight/>}<strong>{group.label}</strong><span>{group.entries.length}</span>
        </button>
        {expanded[group.label]&&<div className="history-events">{group.entries.length?group.entries.map((entry,index)=><details className="history-event" key={`${entry.time}-${index}`}>
          <summary><span className="history-marker">{tab==='changes'?<Clock3/>:<Printer/>}</span><span className="history-event-main"><strong>{entry.title}</strong><small>{entry.by}</small></span><time>{entry.time}</time><ChevronRight className="history-event-chevron"/></summary>
          <div className="history-event-detail"><FileText/><p>{entry.detail}</p></div>
        </details>):<p className="history-empty">No records in the supplied history for this period.</p>}</div>}
      </section>)}
    </div>
  </aside>;
}
