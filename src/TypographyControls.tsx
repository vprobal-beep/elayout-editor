import {useState} from 'react';
import {AlignCenter, AlignJustify, AlignLeft, AlignRight, ChevronDown, List, ListOrdered, Link2, Link2Off, Outdent, Indent, MoveDown, MoveUp} from 'lucide-react';

export function TypographyControls() {
  const [font, setFont] = useState('unchanged');
  const [size, setSize] = useState('');
  const [colour, setColour] = useState('#8b8b8b');
  const [active, setActive] = useState<string[]>([]);
  const [align, setAlign] = useState('Left');
  const [lineSpacing, setLineSpacing] = useState('');
  const [letterSpacing, setLetterSpacing] = useState('');
  const toggle = (name: string) => setActive(current => current.includes(name) ? current.filter(item => item !== name) : [...current, name]);
  const control = (name: string, label: string, content: React.ReactNode) =>
    <button type="button" title={label} aria-label={label} aria-pressed={active.includes(name)} className={active.includes(name) ? 'chosen' : ''} onClick={() => toggle(name)}>{content}</button>;

  return <div className="typography-controls">
    <div className="type-field"><label htmlFor="typeface">Typeface</label><select id="typeface" value={font} onChange={event => setFont(event.target.value)}><option value="unchanged">(unchanged)</option><option>Arial</option><option>Helvetica</option><option>Georgia</option></select></div>
    <div className="type-field"><label htmlFor="font-size">Font size</label><input id="font-size" type="number" min="1" placeholder="—" value={size} onChange={event => setSize(event.target.value)}/></div>
    <div className="type-field colour-field"><label htmlFor="text-colour">Text colour</label><input id="text-colour" type="color" value={colour} onChange={event => setColour(event.target.value)}/></div>
    <h3 className="type-subheading">Decoration</h3>
    <div className="type-button-row">
      {control('Bold','Bold',<b>B</b>)}{control('Italic','Italic',<i>I</i>)}{control('Underline','Underline',<u>U</u>)}{control('Strikethrough','Strikethrough',<s>S</s>)}
      {control('Superscript','Superscript',<>x²</>)}{control('Subscript','Subscript',<>x₂</>)}
    </div>
    <div className="type-button-row">
      {control('Bullets','Bulleted list',<List/>)}{control('Numbering','Numbered list',<ListOrdered/>)}{control('Indent','Increase indent',<Indent/>)}{control('Outdent','Decrease indent',<Outdent/>)}
    </div>
    <h3 className="type-subheading">Alignment</h3>
    <div className="type-button-row">
      {(['Left','Center','Right','Justify'] as const).map((name,index) => {
        const Icon = [AlignLeft,AlignCenter,AlignRight,AlignJustify][index];
        return <button key={name} type="button" aria-label={`Align ${name.toLowerCase()}`} aria-pressed={align===name} className={align===name?'chosen':''} onClick={()=>setAlign(name)}><Icon/></button>;
      })}
      {control('Vertical','Vertical alignment',<AlignCenter/>)}
    </div>
    <div className="spacing-row"><div className="type-field"><label htmlFor="line-spacing">Line spacing</label><select id="line-spacing" value={lineSpacing} onChange={event=>setLineSpacing(event.target.value)}><option value="">Default</option><option>1</option><option>1.15</option><option>1.5</option><option>2</option></select></div><div className="type-field"><label htmlFor="letter-spacing">Letter spacing</label><select id="letter-spacing" value={letterSpacing} onChange={event=>setLetterSpacing(event.target.value)}><option value="">Default</option><option>0</option><option>0.5</option><option>1</option><option>2</option></select></div></div>
    <div className="type-button-row">{control('Link','Link',<Link2/>)}{control('Unlink','Unlink',<Link2Off/>)}{control('Move up','Move up',<MoveUp/>)}{control('Move down','Move down',<MoveDown/>)}</div>
  </div>;
}
