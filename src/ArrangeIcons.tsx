import type {ReactNode} from 'react';

const paths: ReactNode[] = [
  <><path d="M4 5h7M4 12h7M4 19h7"/><path d="M15 5h5v14h-5"/></>,
  <><path d="M12 3v18M5 7h14M5 17h14"/><path d="M8 4v16M16 4v16"/></>,
  <><path d="M4 5h7M4 12h7M4 19h7"/><path d="M15 5h5v14h-5"/></>,
  <><path d="M5 4v16M12 4v16M19 4v16"/><path d="M3 8h18M3 16h18"/></>,
  <><path d="M4 5h16M4 12h16M4 19h16"/><path d="M8 3v18"/></>,
  <><path d="M5 4v16M12 4v16M19 4v16"/><path d="M3 18h18"/></>,
  <><path d="M7 4v16M17 4v16"/><path d="M3 8h18M3 16h18"/></>,
  <><path d="M4 7h16M4 17h16"/><path d="M8 4v16M16 4v16"/></>,
];
export function ArrangeIcons({index}: {index: number}) { return <svg className="arrange-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[index]}</svg>; }
