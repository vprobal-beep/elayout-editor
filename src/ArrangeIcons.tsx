import type {ReactNode} from 'react';
import {AlignStartVertical, AlignCenterVertical, AlignStartHorizontal, AlignCenterHorizontal, AlignEndHorizontal, AlignHorizontalDistributeCenter, AlignVerticalDistributeCenter} from 'lucide-react';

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
export function ArrangeIcons({index}: {index: number}) { const extra=[AlignStartHorizontal,AlignCenterHorizontal,AlignEndHorizontal,AlignHorizontalDistributeCenter,AlignVerticalDistributeCenter]; if(index>=3&&index<=7){const Icon=extra[index-3];return <Icon className="arrange-icon" aria-hidden="true"/>} if(index===0||index===2)return <AlignStartVertical className="arrange-icon" aria-hidden="true"/>; if(index===1)return <AlignCenterVertical className="arrange-icon" aria-hidden="true"/>; return <svg className="arrange-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[index]}</svg>; }
