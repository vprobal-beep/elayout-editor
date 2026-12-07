import {useRef} from 'react';
export function ImageProperties({background,onChange,focal,onFocalChange,image,onImageChange}:{background:boolean;onChange:()=>void;focal:number;onFocalChange:(value:number)=>void;image:string;onImageChange:(value:string)=>void}){
 const file=useRef<HTMLInputElement>(null);
 return <div className="image-properties">
  <h3>IMAGE · {background?'BACKGROUND IMAGE':'IMAGE 32'}</h3>
  {['X','Y','Width','Height','Rot°'].map((label,index)=><label className="image-property-field" key={label}>{label}<input aria-label={`Image ${label}`} type="number" defaultValue={(background?[-5,-25,220,265,0]:[110,20,85,120,0])[index]} onChange={onChange}/></label>)}
  <label className="image-property-field">Follows above<input type="checkbox" onChange={onChange}/></label>
  <p>Nothing above this frame to follow.</p>
  <h4>Focal point</h4><div className="image-focal-grid" role="group" aria-label="Focal point" style={image?{backgroundImage:`url(${image})`}:undefined}>{['Top left','Top centre','Top right','Middle left','Centre','Middle right','Bottom left','Bottom centre','Bottom right'].map((name,index)=><button type="button" key={name} title={name} aria-label={`Focal point: ${name}`} aria-pressed={focal===index} onClick={()=>{onFocalChange(index);onChange()}}/>)}</div>
  <button className="image-replace" onClick={()=>file.current?.click()}>Replace picture…</button><input ref={file} type="file" accept="image/*" hidden onChange={event=>{const selectedFile=event.target.files?.[0];if(!selectedFile)return;const reader=new FileReader();reader.onload=()=>{if(typeof reader.result==='string'){onImageChange(reader.result);onChange()}};reader.readAsDataURL(selectedFile);event.currentTarget.value=''}}/>
 </div>;
}
