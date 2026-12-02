import {useState} from 'react';

const shapeItems = ['Rectangle', 'Ellipse', 'Polygon', 'Line', 'Arrow', 'Callout'];

export function InsertControls({mode}: {mode: string}) {
  const [selected, setSelected] = useState('Text');
  const [rows, setRows] = useState(2);
  const [columns, setColumns] = useState(2);
  const [message, setMessage] = useState('Drag onto the page, or double-click an empty spot for a text frame');

  const choose = (item: string) => {
    setSelected(item);
    setMessage(item === 'Text'
      ? 'Drag onto the page, or double-click an empty spot for a text frame'
      : item === 'From library…' ? 'Choose an item from your library to place on the page'
      : `Drag onto the page to insert ${item.toLowerCase()}`);
  };

  const items = mode === 'Shapes' ? shapeItems : mode === 'Library' ? ['From library…'] : [mode];
  return <section className="insert-controls" aria-label={`${mode} controls`}>
    <div className="insert-row">
      <h2>{mode}</h2>
      <div className="insert-actions">
        {items.map(item => <button key={item} className={selected === item ? 'active' : ''}
          aria-pressed={selected === item} onClick={() => choose(item)}>{item}</button>)}
      </div>
    </div>
    <div className="insert-row insert-secondary">
      <p>{selected === mode || (mode === 'Shapes' && shapeItems.includes(selected)) ? message : mode === 'Library' ? 'Choose an item from your library to place on the page' : `Select ${mode.toLowerCase()} to insert it on the page`}</p>
      {mode === 'Table' && <div className="table-insert">
        <label>Table rows <input type="number" min="1" max="99" value={rows} onChange={event => setRows(Number(event.target.value))}/></label>
        <label>Table columns <input type="number" min="1" max="99" value={columns} onChange={event => setColumns(Number(event.target.value))}/></label>
        <button onClick={() => {setSelected('Table'); setMessage(`Table ready: ${rows} rows × ${columns} columns. Drag onto the page to place it.`);}}>Insert table</button>
      </div>}
    </div>
  </section>;
}
