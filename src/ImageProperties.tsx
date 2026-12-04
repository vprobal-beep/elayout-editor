import {useState,useRef} from 'react';
export function ImageProperties({background,onChange}:{background:boolean;onChange:()=>void}){
 const [focal,setFocal]=useState(8);
 const file=useRef<HTMLInputElement>(null);
 const [filename,setFilename]=useState('');
 return <div className="image-properties">
  <h3>IMAGE · {background?'BACKGROUND IMAGE':'IMAGE 32'}</h3>
  {['X','Y','Width','Height','Rot°'].map((label,index)=><label className="image-property-field" key={label}>{label}<input aria-label={`Image ${label}`} type="number" defaultValue={(background?[-5,-25,220,265,0]:[110,20,85,120,0])[index]} onChange={onChange}/></label>)}
  <label className="image-property-field">Follows above<input type="checkbox" onChange={onChange}/></label>
  <p>Nothing above this frame to follow.</p>
  <h4>Focal point</h4><div className="image-focal-grid">{['Top left','Top centre','Top right','Middle left','Centre','Middle right','Bottom left','Bottom centre','Bottom right'].map((name,index)=><button type="button" key={name} title={name} aria-label={`Focal point: ${name}`} aria-pressed={focal===index} onClick={()=>{setFocal(index);onChange()}}/>)}</div>
  <button className="image-replace" onClick={()=>file.current?.click()}>Replace picture…</button><input ref={file} type="file" accept="image/*" hidden onChange={event=>{setFilename(event.target.files?.[0]?.name??'');onChange()}}/>{filename&&<p>{filename}</p>}
 </div>;
}
