import {useState} from 'react';
import {ChevronDown, ChevronRight, Clock3, FileText, Printer, X} from 'lucide-react';

type Entry={time:string;title:string;detail:string;by:string;id?:string;action?:string;current?:boolean};
type Group={label:string;date:string;entries:Entry[];children?:Group[]};

const changes:Group[]=[
  {label:'Today',date:'4 Dec 2026',entries:[
    {id:'1720',time:'03/12/2026, 18:33:54',title:'Layout changed',detail:'1 × frame changed',by:'superadmin',current:true},
    {id:'1719',time:'03/12/2026, 17:18:05',title:'Preflight warnings acknowledged',detail:'',by:'superadmin'},
    {id:'1718',time:'03/12/2026, 17:18:05',title:'Published edition',detail:'Print PDF · with print marks · PDF/X-4 · PSO Coated v3 (FOGRA51) · edition 3',by:'superadmin',action:'Download'},
    {id:'1717',time:'03/12/2026, 17:16:29',title:'Preflight warnings acknowledged',detail:'',by:'superadmin'},
    {id:'1716',time:'03/12/2026, 17:16:29',title:'Published edition',detail:'PNG · 300 dpi · for print · edition 2',by:'superadmin',action:'Download'},
    {id:'1715',time:'03/12/2026, 00:04:12',title:'Layout changed',detail:'1 × page setup changed',by:'uiux.designer',action:'Go back to this'}]},
  {label:'This Week',date:'30 Nov – 3 Dec 2026',entries:[
    {time:'3 Dec · 16:42',title:'Layout changed',detail:'1 frame was moved on the page.',by:'Editor'},
    {time:'2 Dec · 14:06',title:'Text edited',detail:'Text content was changed in a frame.',by:'Editor'},
    {time:'1 Dec · 09:24',title:'Layout changed',detail:'1 frame was removed from the layout.',by:'Editor'}]},
  {label:'Last Month · Nov 2026',date:'November 2026',entries:[
    {time:'28 Nov · 15:20',title:'Content edited',detail:'Story content was updated.',by:'Editor'},
    {time:'21 Nov · 11:05',title:'Page added',detail:'1 page was added to the story.',by:'Editor'}]},
  {label:'Oct 2026',date:'October 2026',entries:[
    {time:'18 Oct · 10:32',title:'Layout changed',detail:'The initial page layout was updated.',by:'Editor'}]}
];
const editions:Group[]=[
  {label:'Today',date:'4 Dec 2026',entries:[
    {time:'13:05',title:'Edition 3',detail:'Print output · 12 pages · preflight warnings allowed · PDF available to download.',by:'Download'}]},
  {label:'This Week',date:'30 Nov – 3 Dec 2026',entries:[
    {time:'2 Dec · 17:18',title:'Edition 2',detail:'Print output · 12 pages · preflight warnings allowed · PDF available to download.',by:'Download'}]},
  {label:'Last Month · Nov 2026',date:'November 2026',entries:[
    {time:'25 Nov · 12:44',title:'Edition 1',detail:'Print output · earlier edition · PDF available to download.',by:'Download'}]},
  {label:'Oct 2026',date:'October 2026',entries:[]}
];

function hierarchy(source:Group[]):Group[]{
  const today=source[0];
  const week=source[1];
  const days=[today,...['Thursday · 3 Dec','Wednesday · 2 Dec','Tuesday · 1 Dec','Monday · 30 Nov'].map((label,index)=>({label,date:label,entries:week.entries.filter(entry=>entry.time.startsWith(['3 Dec','2 Dec','1 Dec','30 Nov'][index]))}))];
  return [{label:'This Week',date:'30 Nov – 4 Dec 2026',entries:[],children:days},{label:'This Month',date:'December 2026',entries:[]},...source.slice(2).map(group=>({...group,label:group.label.replace('Last Month · ','')}))];
}

export function HistoryPanel({open,onClose}:{open:boolean;onClose:()=>void}){
  const [tab,setTab]=useState<'changes'|'editions'>('changes');
  const [expanded,setExpanded]=useState<Record<string,boolean>>({'Today':true,'This Week':true});
  const groups=hierarchy(tab==='changes'?changes:editions);
  const count=(group:Group):number=>group.entries.length+(group.children?.reduce((sum,child)=>sum+count(child),0)??0);
  const renderGroup=(group:Group)=><section className="history-group" key={group.label}>
    <button type="button" className="history-group-toggle" aria-expanded={!!expanded[group.label]} onClick={()=>setExpanded(current=>({...current,[group.label]:!current[group.label]}))}>
      {expanded[group.label]?<ChevronDown/>:<ChevronRight/>}<strong>{group.label}</strong><span>{count(group)}</span>
    </button>
    {expanded[group.label]&&(group.children?<div className="history-days">{group.children.map(renderGroup)}</div>:<div className="history-events">{group.entries.length?group.entries.map((entry,index)=>entry.id?<article className="history-reference-card" key={entry.id}>
      <div className="history-reference-heading"><span className="history-reference-id">#{entry.id}</span><strong>{entry.title}</strong><span>· {entry.by}</span></div><time>{entry.time}</time>
      {entry.detail&&<p>{entry.detail}</p>}
      {entry.current&&<span className="history-current"><i/>The story is here</span>}
      {entry.action&&<button type="button" className="history-reference-action" title="Requires the connected document engine" onClick={()=>window.alert(entry.action==='Download'?'The original edition file is needed to download this record.':'Restoring this version requires the original document history.')}>{entry.action}</button>}
    </article>:<details className="history-event" key={`${entry.time}-${index}`}>
      <summary><span className="history-marker">{tab==='changes'?<Clock3/>:<Printer/>}</span><span className="history-event-main"><strong>{entry.title}</strong><small>{entry.by}</small></span><time>{entry.time}</time><ChevronRight className="history-event-chevron"/></summary>
      <div className="history-event-detail"><FileText/><p>{entry.detail}</p></div>
    </details>):<p className="history-empty">{group.label==='This Month'?'Earlier activity this month will appear here.':'No activity in this period.'}</p>}</div>)}
  </section>;
  return <aside className={`history-panel ${open?'open':''}`} aria-label="History" aria-hidden={!open}>
    <div className="history-head"><div><h2>History</h2><p>Timeline of story activity</p></div><button type="button" aria-label="Close history" onClick={onClose}><X/></button></div>
    <div className="history-tabs" role="tablist" aria-label="History view">
      <button type="button" role="tab" aria-selected={tab==='changes'} className={tab==='changes'?'active':''} onClick={()=>setTab('changes')}>Change History</button>
      <button type="button" role="tab" aria-selected={tab==='editions'} className={tab==='editions'?'active':''} onClick={()=>setTab('editions')}>Print Editions</button>
    </div>
    <div className="history-scroll" role="tabpanel">
      {groups.map(renderGroup)}
    </div>
  </aside>;
}
