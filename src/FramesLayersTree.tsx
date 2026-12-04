import {useState, type Dispatch, type SetStateAction} from 'react';
import {ChevronDown, ChevronRight, Eye, EyeOff, Image, Lock, Minus, Plus, Scan, Search, Square, Type, Unlock} from 'lucide-react';

export type FrameItem = {name:string;visible:boolean;locked:boolean;opacity:number};

type Props = {
  frames:FrameItem[];
  setFrames:Dispatch<SetStateAction<FrameItem[]>>;
  selected:number;
  setSelected:Dispatch<SetStateAction<number>>;
  setSaved:Dispatch<SetStateAction<boolean>>;
};

const groupFor=(name:string)=>{
  if(/Title Text|Subtitle Text|Dealer Name|Dealer Logo/.test(name))return 'Header';
  if(name.startsWith('Footer'))return 'Footer';
  return 'Content';
};

export function FramesLayersTree({frames,setFrames,selected,setSelected,setSaved}:Props){
  const [query,setQuery]=useState('');
  const [expanded,setExpanded]=useState<Record<string,boolean>>({Page:true,Header:false,Content:true,Footer:false});
  const [activeGroup,setActiveGroup]=useState('Content');
  const search=query.trim().toLowerCase();
  const frameEntries=frames.map((frame,index)=>({frame,index}));
  const groupEntries=(group:string)=>{
    const entries=frameEntries.filter(({frame})=>groupFor(frame.name)===group);
    if(group!=='Content')return entries;
    const order=['Background image','Rectangle 16','Image 32','Line 7'];
    return entries.sort((a,b)=>{
      const aOrder=order.indexOf(a.frame.name);
      const bOrder=order.indexOf(b.frame.name);
      return (aOrder<0?order.length:aOrder)-(bOrder<0?order.length:bOrder);
    });
  };
  const patchEntries=(indices:number[],patch:Partial<FrameItem>)=>{
    setFrames(current=>current.map((item,index)=>indices.includes(index)?{...item,...patch}:item));
    setSaved(false);
  };
  const toggle=(name:string)=>setExpanded(current=>({...current,[name]:!current[name]}));
  const addFrame=()=>{
    const next=frames.length;
    setFrames(current=>[...current,{name:`New frame ${current.length+1}`,visible:true,locked:false,opacity:100}]);
    setExpanded(current=>({...current,Page:true,Content:true}));
    setActiveGroup('Content');
    setSelected(next);
    setSaved(false);
  };
  const controls=(indices:number[],label:string)=>{
    const items=indices.map(index=>frames[index]);
    const visible=items.every(item=>item.visible);
    const locked=items.length>0&&items.every(item=>item.locked);
    return <span className="tree-actions">
      <button type="button" title={`${visible?'Hide':'Show'} ${label}`} aria-label={`${visible?'Hide':'Show'} ${label}`} onClick={event=>{event.stopPropagation();patchEntries(indices,{visible:!visible})}}>{visible?<Eye/>:<EyeOff/>}</button>
      <button type="button" title={`${locked?'Unlock':'Lock'} ${label}`} aria-label={`${locked?'Unlock':'Lock'} ${label}`} onClick={event=>{event.stopPropagation();patchEntries(indices,{locked:!locked})}}>{locked?<Lock/>:<Unlock/>}</button>
    </span>;
  };
  const groups=['Header','Content','Footer'];
  const visibleGroups=groups.filter(group=>!search||group.toLowerCase().includes(search)||groupEntries(group).some(({frame})=>frame.name.toLowerCase().includes(search)));
  return <div className="frames-tree">
    <div className="frames-tree-title"><strong>Frames &amp; Layers</strong><button type="button" aria-label="Add frame" title="Add frame" onClick={addFrame}><Plus/></button></div>
    <label className="frames-tree-search"><Search aria-hidden="true"/><input aria-label="Search frames and layers" placeholder="Search frames & layers..." value={query} onChange={event=>setQuery(event.target.value)}/></label>
    {visibleGroups.length>0?<div className="frames-tree-list">
      <div className="tree-row tree-page">
        <button type="button" className="tree-disclosure" aria-label={`${expanded.Page?'Collapse':'Expand'} Page`} onClick={()=>toggle('Page')}>{expanded.Page?<ChevronDown/>:<ChevronRight/>}</button>
        <Scan aria-hidden="true"/><button type="button" className="tree-name" onClick={()=>{setActiveGroup('Page');setSelected(-1)}}>Page</button>
        {controls(frameEntries.map(({index})=>index),'Page')}
      </div>
      {(expanded.Page||search)&&visibleGroups.map(group=>{
        const entries=groupEntries(group);
        const matches=entries.filter(({frame})=>!search||group.toLowerCase().includes(search)||frame.name.toLowerCase().includes(search));
        return <div className="tree-group" key={group}>
          <div className={`tree-row tree-section ${activeGroup===group&&selected===-1?'active':''}`}>
            <button type="button" className="tree-disclosure" aria-label={`${expanded[group]?'Collapse':'Expand'} ${group}`} onClick={()=>toggle(group)}>{expanded[group]?<ChevronDown/>:<ChevronRight/>}</button>
            <Scan aria-hidden="true"/><button type="button" className="tree-name" onClick={()=>{setActiveGroup(group);setSelected(-1);toggle(group)}}>{group}</button>
            {controls(entries.map(({index})=>index),group)}
          </div>
          {(expanded[group]||search)&&matches.map(({frame,index})=>{
            const Icon=/image/i.test(frame.name)?Image:/rectangle/i.test(frame.name)?Square:/line/i.test(frame.name)?Minus:Type;
            return <div className={`tree-row tree-frame ${selected===index?'active':''}`} key={`${frame.name}-${index}`}>
              <Icon aria-hidden="true"/><button type="button" className="tree-name" onClick={()=>{setSelected(index);setActiveGroup(group);(document.querySelector('.properties-box') as HTMLElement|null)?.scrollTo({top:0})}}>{frame.name}</button>
              {controls([index],frame.name)}
            </div>;
          })}
        </div>;
      })}
    </div>:<p className="tree-empty">No matching frames or layers</p>}
  </div>;
}
