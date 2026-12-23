import {useState, useEffect, type Dispatch, type SetStateAction} from 'react';
import {ChevronDown, ChevronRight, Eye, EyeOff, Image, Lock, Minus, MoreHorizontal, Plus, Scan, Square, Type, Unlock} from 'lucide-react';
import {DealerHintTooltip, getActiveHint, hintKeyForFrame, type DealerHints} from './DealerHint';

export type FrameItem = {name:string;visible:boolean;locked:boolean;opacity:number};

type Props = {
  frames:FrameItem[];
  setFrames:Dispatch<SetStateAction<FrameItem[]>>;
  selected:number;
  setSelected:Dispatch<SetStateAction<number>>;
  setSaved:Dispatch<SetStateAction<boolean>>;
  dealerHints?:DealerHints;
  onUpdateDealerHint?:(key:string,value:string)=>void;
  dark?:boolean;
};

const groupFor=(name:string)=>{
  if(/Title Text|Subtitle Text|Dealer Name|Dealer Logo/.test(name))return 'Header';
  if(name.startsWith('Footer'))return 'Footer';
  return 'Content';
};

export function FramesLayersTree({frames,setFrames,selected,setSelected,setSaved,dealerHints,onUpdateDealerHint,dark}:Props){
  const [expanded,setExpanded]=useState<Record<string,boolean>>({Page:true,Header:true,Content:true,Footer:false});
  const [activeGroup,setActiveGroup]=useState('Content');
  const [groups,setGroups]=useState<string[]>(['Header','Content','Footer']);
  const [groupNames,setGroupNames]=useState<Record<string,string>>({Header:'Header',Content:'Content',Footer:'Footer'});
  const [openMenu,setOpenMenu]=useState<string|null>(null);
  const [editingId,setEditingId]=useState<string|null>(null);
  const [editingName,setEditingName]=useState('');
  const [opacityInputs,setOpacityInputs]=useState<Record<string,string>>({});

  // Close popup menu on outside click or escape
  useEffect(()=>{
    if(!openMenu)return;
    const handlePointerDown=(event:PointerEvent)=>{
      if(event.target instanceof Element&&!event.target.closest('.tree-menu-popup, .tree-more-btn')){
        setOpenMenu(null);
      }
    };
    const handleKeyDown=(event:KeyboardEvent)=>{
      if(event.key==='Escape')setOpenMenu(null);
    };
    document.addEventListener('pointerdown',handlePointerDown);
    document.addEventListener('keydown',handleKeyDown);
    return()=>{
      document.removeEventListener('pointerdown',handlePointerDown);
      document.removeEventListener('keydown',handleKeyDown);
    };
  },[openMenu]);

  const frameEntries=frames.map((frame,index)=>({frame,index}));
  
  const [contentOrder,setContentOrder]=useState<string[]>([
    'Background image','Rectangle 16','Image 32','Line 7','Rectangle 15'
  ]);

  const groupEntries=(group:string)=>{
    const entries=frameEntries.filter(({frame})=>groupFor(frame.name)===group);
    if(group!=='Content')return entries;
    return [...entries].sort((a,b)=>{
      const aOrder=contentOrder.indexOf(a.frame.name);
      const bOrder=contentOrder.indexOf(b.frame.name);
      const posA=aOrder<0?contentOrder.length:aOrder;
      const posB=bOrder<0?contentOrder.length:bOrder;
      return posA-posB;
    });
  };

  const patchEntries=(indices:number[],patch:Partial<FrameItem>)=>{
    setFrames(current=>current.map((item,index)=>indices.includes(index)?{...item,...patch}:item));
    setSaved(false);
  };

  const toggle=(name:string)=>setExpanded(current=>({...current,[name]:!current[name]}));

  const addFrame=()=>{
    const next=frames.length;
    const newName=`New frame ${currentCount()+1}`;
    setFrames(current=>[...current,{name:newName,visible:true,locked:false,opacity:100}]);
    setContentOrder(prev=>[...prev,newName]);
    setExpanded(current=>({...current,Page:true,Content:true}));
    setActiveGroup('Content');
    setSelected(next);
    setSaved(false);
  };

  const currentCount=()=>frames.length;

  const startRename=(menuId:string,currentName:string)=>{
    setEditingId(menuId);
    setEditingName(currentName);
    setOpenMenu(null);
  };

  const commitRename=(menuId:string,isGroup?:boolean,frameIndex?:number)=>{
    const trimmed=editingName.trim();
    if(trimmed){
      if(isGroup){
        setGroupNames(prev=>({...prev,[menuId.replace('group-','')]:trimmed}));
      }else if(typeof frameIndex==='number'&&frames[frameIndex]){
        const oldName=frames[frameIndex].name;
        setFrames(current=>current.map((f,i)=>i===frameIndex?{...f,name:trimmed}:f));
        setContentOrder(prev=>prev.map(n=>n===oldName?trimmed:n));
      }
      setSaved(false);
    }
    setEditingId(null);
  };

  const bringFrameForward=(frameIndex:number,group:string)=>{
    if(group==='Content'){
      const name=frames[frameIndex]?.name;
      const currIdx=contentOrder.indexOf(name);
      if(currIdx>0){
        const nextOrder=[...contentOrder];
        const temp=nextOrder[currIdx];
        nextOrder[currIdx]=nextOrder[currIdx-1];
        nextOrder[currIdx-1]=temp;
        setContentOrder(nextOrder);
        setSaved(false);
      }
    }else{
      const entries=groupEntries(group);
      const currIdx=entries.findIndex(e=>e.index===frameIndex);
      if(currIdx>0){
        const targetIndex=entries[currIdx-1].index;
        setFrames(current=>{
          const next=[...current];
          const temp=next[frameIndex];
          next[frameIndex]=next[targetIndex];
          next[targetIndex]=temp;
          return next;
        });
        setSaved(false);
      }
    }
    setOpenMenu(null);
  };

  const sendFrameBackward=(frameIndex:number,group:string)=>{
    if(group==='Content'){
      const name=frames[frameIndex]?.name;
      const currIdx=contentOrder.indexOf(name);
      if(currIdx>=0&&currIdx<contentOrder.length-1){
        const nextOrder=[...contentOrder];
        const temp=nextOrder[currIdx];
        nextOrder[currIdx]=nextOrder[currIdx+1];
        nextOrder[currIdx+1]=temp;
        setContentOrder(nextOrder);
        setSaved(false);
      }
    }else{
      const entries=groupEntries(group);
      const currIdx=entries.findIndex(e=>e.index===frameIndex);
      if(currIdx>=0&&currIdx<entries.length-1){
        const targetIndex=entries[currIdx+1].index;
        setFrames(current=>{
          const next=[...current];
          const temp=next[frameIndex];
          next[frameIndex]=next[targetIndex];
          next[targetIndex]=temp;
          return next;
        });
        setSaved(false);
      }
    }
    setOpenMenu(null);
  };

  const bringGroupForward=(group:string)=>{
    const idx=groups.indexOf(group);
    if(idx>0){
      const next=[...groups];
      const temp=next[idx];
      next[idx]=next[idx-1];
      next[idx-1]=temp;
      setGroups(next);
      setSaved(false);
    }
    setOpenMenu(null);
  };

  const sendGroupBackward=(group:string)=>{
    const idx=groups.indexOf(group);
    if(idx>=0&&idx<groups.length-1){
      const next=[...groups];
      const temp=next[idx];
      next[idx]=next[idx+1];
      next[idx+1]=temp;
      setGroups(next);
      setSaved(false);
    }
    setOpenMenu(null);
  };

  const renderMenuPopup=(
    menuId:string,
    indices:number[],
    label:string,
    isGroup:boolean,
    canBringForward:boolean,
    canSendBackward:boolean,
    groupName?:string,
    frameIndex?:number,
    openUpward:boolean=false
  )=>{
    const currentOpacity=indices.length>0?(frames[indices[0]]?.opacity??100):100;
    const inputValue=opacityInputs[menuId]??`${currentOpacity}%`;

    const handleOpacityChange=(val:string)=>{
      setOpacityInputs(prev=>({...prev,[menuId]:val}));
      const num=parseInt(val.replace('%',''),10);
      if(!isNaN(num)){
        const clamped=Math.max(0,Math.min(100,num));
        patchEntries(indices,{opacity:clamped});
      }
    };

    const handleOpacityBlur=()=>{
      const raw=opacityInputs[menuId]??`${currentOpacity}%`;
      const num=parseInt(raw.replace('%',''),10);
      const clamped=isNaN(num)?currentOpacity:Math.max(0,Math.min(100,num));
      setOpacityInputs(prev=>({...prev,[menuId]:`${clamped}%`}));
      patchEntries(indices,{opacity:clamped});
    };

    return(
      <div className={`tree-menu-popup ${openUpward?'popup-upward':''}`} role="menu" aria-label={`Options for ${label}`} onClick={e=>e.stopPropagation()}>
        <button
          type="button"
          className="tree-menu-item"
          role="menuitem"
          onClick={()=>startRename(menuId,label)}
        >
          {isGroup?'Rename group':'Rename frame'}
        </button>
        <button
          type="button"
          className={`tree-menu-item ${!canBringForward?'disabled':''}`}
          role="menuitem"
          disabled={!canBringForward}
          onClick={()=>{
            if(!canBringForward)return;
            if(isGroup&&groupName)bringGroupForward(groupName);
            else if(typeof frameIndex==='number'&&groupName)bringFrameForward(frameIndex,groupName);
          }}
        >
          Bring forward
        </button>
        <button
          type="button"
          className={`tree-menu-item ${!canSendBackward?'disabled':''}`}
          role="menuitem"
          disabled={!canSendBackward}
          onClick={()=>{
            if(!canSendBackward)return;
            if(isGroup&&groupName)sendGroupBackward(groupName);
            else if(typeof frameIndex==='number'&&groupName)sendFrameBackward(frameIndex,groupName);
          }}
        >
          Send backward
        </button>
        <div className="tree-menu-divider"/>
        <div className="tree-menu-opacity">
          <label htmlFor={`opacity-input-${menuId}`} title="opacity">Opacity</label>
          <input
            id={`opacity-input-${menuId}`}
            type="text"
            className="tree-menu-opacity-input"
            title="Set opacity"
            aria-label="opacity"
            value={inputValue}
            onChange={e=>handleOpacityChange(e.target.value)}
            onBlur={handleOpacityBlur}
            onKeyDown={e=>{if(e.key==='Enter')(e.target as HTMLInputElement).blur()}}
            onClick={e=>e.stopPropagation()}
          />
        </div>
      </div>
    );
  };

  const controls=(
    indices:number[],
    label:string,
    menuId:string,
    isGroup:boolean=false,
    canBringForward:boolean=false,
    canSendBackward:boolean=false,
    groupName?:string,
    frameIndex?:number,
    openUpward:boolean=false
  )=>{
    const items=indices.map(index=>frames[index]);
    const visible=items.every(item=>item.visible);
    const locked=items.length>0&&items.every(item=>item.locked);
    return <span className="tree-actions">
      <button type="button" title={`${visible?'Hide':'Show'} ${label}`} aria-label={`${visible?'Hide':'Show'} ${label}`} onClick={event=>{event.stopPropagation();patchEntries(indices,{visible:!visible})}}>{visible?<Eye/>:<EyeOff/>}</button>
      <button type="button" title={`${locked?'Unlock':'Lock'} ${label}`} aria-label={`${locked?'Unlock':'Lock'} ${label}`} onClick={event=>{event.stopPropagation();patchEntries(indices,{locked:!locked})}}>{locked?<Lock/>:<Unlock/>}</button>
      <button
        type="button"
        className={`tree-more-btn ${openMenu===menuId?'active':''}`}
        title={`Options for ${label}`}
        aria-label={`Options for ${label}`}
        onClick={event=>{
          event.stopPropagation();
          setOpenMenu(openMenu===menuId?null:menuId);
        }}
      >
        <MoreHorizontal size={14}/>
      </button>
      {openMenu===menuId&&renderMenuPopup(menuId,indices,label,isGroup,canBringForward,canSendBackward,groupName,frameIndex,openUpward)}
    </span>;
  };

  return <div className="frames-tree">
    <div className="frames-tree-title"><strong>Frames &amp; Layers</strong><button type="button" aria-label="Add frame" title="Add frame" onClick={addFrame}><Plus/></button></div>
    <div className="frames-tree-list">
      <div className="tree-row tree-page">
        <button type="button" className="tree-disclosure" aria-label={`${expanded.Page?'Collapse':'Expand'} Page`} onClick={()=>toggle('Page')}>{expanded.Page?<ChevronDown/>:<ChevronRight/>}</button>
        <Scan aria-hidden="true"/>
        {editingId==='page'?(
          <input
            type="text"
            className="tree-name-edit-input"
            autoFocus
            value={editingName}
            onChange={e=>setEditingName(e.target.value)}
            onBlur={()=>commitRename('page',true)}
            onKeyDown={e=>{
              if(e.key==='Enter')commitRename('page',true);
              if(e.key==='Escape')setEditingId(null);
            }}
            onClick={e=>e.stopPropagation()}
          />
        ):(
          <button type="button" className="tree-name" onClick={()=>{setActiveGroup('Page');setSelected(-1)}}>Page</button>
        )}
        {controls(frameEntries.map(({index})=>index),'Page','page',true,false,false,undefined,undefined,false)}
      </div>
      {expanded.Page&&groups.map((group,gIdx)=>{
        const entries=groupEntries(group);
        const displayName=groupNames[group]||group;
        const groupMenuId=`group-${group}`;
        const canGroupForward=gIdx>0;
        const canGroupBackward=gIdx<groups.length-1;
        const isGroupUpward=gIdx===groups.length-1;

        return <div className="tree-group" key={group}>
          <div className={`tree-row tree-section ${activeGroup===group&&selected===-1?'active':''}`}>
            <button type="button" className="tree-disclosure" aria-label={`${expanded[group]?'Collapse':'Expand'} ${displayName}`} onClick={()=>toggle(group)}>{expanded[group]?<ChevronDown/>:<ChevronRight/>}</button>
            <Scan aria-hidden="true"/>
            {editingId===groupMenuId?(
              <input
                type="text"
                className="tree-name-edit-input"
                autoFocus
                value={editingName}
                onChange={e=>setEditingName(e.target.value)}
                onBlur={()=>commitRename(groupMenuId,true)}
                onKeyDown={e=>{
                  if(e.key==='Enter')commitRename(groupMenuId,true);
                  if(e.key==='Escape')setEditingId(null);
                }}
                onClick={e=>e.stopPropagation()}
              />
            ):(
              <span className="tree-name-wrap">
                <button type="button" className="tree-name" onClick={()=>{setActiveGroup(group);setSelected(-1);toggle(group)}}>{displayName}</button>
                {dealerHints && !expanded[group] && (() => {
                  const count = entries.filter(({index}) => getActiveHint(dealerHints, hintKeyForFrame(index)).length > 0).length;
                  return count > 0 ? (
                    <DealerHintTooltip
                      label={displayName}
                      hint={`${count} ${count === 1 ? 'layer has' : 'layers have'} a dealer hint.`}
                      dark={dark}
                    />
                  ) : null;
                })()}
              </span>
            )}
            {controls(entries.map(({index})=>index),displayName,groupMenuId,true,canGroupForward,canGroupBackward,group,undefined,isGroupUpward)}
          </div>
          {expanded[group]&&entries.map(({frame,index},eIdx)=>{
            const Icon=/image/i.test(frame.name)?Image:/rectangle/i.test(frame.name)?Square:/line/i.test(frame.name)?Minus:Type;
            const frameMenuId=`frame-${index}`;
            const canFrameForward=eIdx>0;
            const canFrameBackward=eIdx<entries.length-1;
            const isFrameUpward=eIdx>=Math.max(1,entries.length-2);

            return <div className={`tree-row tree-frame ${selected===index?'active':''}`} key={`${frame.name}-${index}`}>
              <Icon aria-hidden="true"/>
              {editingId===frameMenuId?(
                <input
                  type="text"
                  className="tree-name-edit-input"
                  autoFocus
                  value={editingName}
                  onChange={e=>setEditingName(e.target.value)}
                  onBlur={()=>commitRename(frameMenuId,false,index)}
                  onKeyDown={e=>{
                    if(e.key==='Enter')commitRename(frameMenuId,false,index);
                    if(e.key==='Escape')setEditingId(null);
                  }}
                  onClick={e=>e.stopPropagation()}
                />
              ):(
                <span className="tree-name-wrap">
                  <button type="button" className="tree-name" onClick={()=>{setSelected(index);setActiveGroup(group);(document.querySelector('.properties-box') as HTMLElement|null)?.scrollTo({top:0})}}>{frame.name}</button>
                  {dealerHints && (() => {
                    const key = hintKeyForFrame(index);
                    return (
                      <DealerHintTooltip
                        label={frame.name}
                        hint={getActiveHint(dealerHints, key)}
                        dark={dark}
                        onSave={onUpdateDealerHint ? next => onUpdateDealerHint(key, next) : undefined}
                        onDelete={onUpdateDealerHint ? () => onUpdateDealerHint(key, '') : undefined}
                      />
                    );
                  })()}
                </span>
              )}
              {controls([index],frame.name,frameMenuId,false,canFrameForward,canFrameBackward,group,index,isFrameUpward)}
            </div>;
          })}
        </div>;
      })}
    </div>
  </div>;
}
