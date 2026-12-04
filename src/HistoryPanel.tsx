import {useState} from 'react';
import {ChevronDown, ChevronRight, Clock3, FileText, Printer, X} from 'lucide-react';

type Entry={time:string;title:string;detail:string;by:string};
type Group={label:string;date:string;entries:Entry[]};

const changes:Group[]=[
  {label:'Today',date:'4 Dec 2026',entries:[
    {time:'12:48',title:'Layout saved',detail:'Saved changes to the current layout.',by:'You'},
    {time:'11:32',title:'Frame updated',detail:'Image 32 moved and resized on page 1.',by:'You'},
    {time:'10:18',title:'Text updated',detail:'Title Text Frame edited on page 1.',by:'You'}]},
  {label:'This Week',date:'30 Nov – 3 Dec 2026',entries:[
    {time:'3 Dec · 16:42',title:'Page setup changed',detail:'Page dimensions and bleed settings updated.',by:'You'},
    {time:'2 Dec · 14:06',title:'Layout saved',detail:'Saved the story layout.',by:'You'},
    {time:'1 Dec · 09:24',title:'Frame added',detail:'A new image frame was added to page 2.',by:'You'}]},
  {label:'Last Month · Nov 2026',date:'November 2026',entries:[
    {time:'28 Nov · 15:20',title:'Layout saved',detail:'Saved changes across pages 1–3.',by:'You'},
    {time:'21 Nov · 11:05',title:'Page added',detail:'A new page was added to the story.',by:'You'}]},
  {label:'Oct 2026',date:'October 2026',entries:[
    {time:'18 Oct · 10:32',title:'Story created',detail:'The story and its initial layout were created.',by:'You'}]}
];
const editions:Group[]=[
  {label:'Today',date:'4 Dec 2026',entries:[
    {time:'13:05',title:'Print edition 3',detail:'12 pages · Print · 210 × 210 mm · 3 mm bleed.',by:'Ready to view'}]},
  {label:'This Week',date:'30 Nov – 3 Dec 2026',entries:[
    {time:'2 Dec · 17:18',title:'Print edition 2',detail:'12 pages · Print · 210 × 210 mm.',by:'Ready to view'}]},
  {label:'Last Month · Nov 2026',date:'November 2026',entries:[
    {time:'25 Nov · 12:44',title:'Print edition 1',detail:'10 pages · Print · 210 × 210 mm.',by:'Ready to view'}]},
  {label:'Oct 2026',date:'October 2026',entries:[]}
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
      <p className="history-sample">Sample timeline for this editor prototype</p>
      {groups.map(group=><section className="history-group" key={group.label}>
        <button type="button" className="history-group-toggle" aria-expanded={!!expanded[group.label]} onClick={()=>setExpanded(current=>({...current,[group.label]:!current[group.label]}))}>
          {expanded[group.label]?<ChevronDown/>:<ChevronRight/>}<strong>{group.label}</strong><span>{group.entries.length}</span>
        </button>
        {expanded[group.label]&&<div className="history-events">{group.entries.length?group.entries.map((entry,index)=><details className="history-event" key={`${entry.time}-${index}`}>
          <summary><span className="history-marker">{tab==='changes'?<Clock3/>:<Printer/>}</span><span className="history-event-main"><strong>{entry.title}</strong><small>{entry.by}</small></span><time>{entry.time}</time><ChevronRight className="history-event-chevron"/></summary>
          <div className="history-event-detail"><FileText/><p>{entry.detail}</p></div>
        </details>):<p className="history-empty">No print editions in this period.</p>}</div>}
      </section>)}
    </div>
  </aside>;
}
