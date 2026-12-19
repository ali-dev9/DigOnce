import type { ReactNode } from 'react';
import { type Status, statusLabels } from './domain';

const icons: Record<string, ReactNode> = {
  brand: <><path d="M4 18.5 11 5h4l5 13.5M7.6 12h9.8M9.5 15.5h6.6" /><circle cx="12" cy="5" r="1.3" fill="currentColor" stroke="none" /></>,
  board: <><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 9.5h17M10 9.5V20"/></>,
  doc: <><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20V4.5a1 1 0 0 1 1-1Z"/><path d="M14 3.5V8h4M9 12h6m-6 4h6"/></>,
  conflict: <><path d="m10.2 4.8-7 12.1a1.7 1.7 0 0 0 1.5 2.6h14.6a1.7 1.7 0 0 0 1.5-2.6l-7-12.1a2.1 2.1 0 0 0-3.6 0Z"/><path d="M12 9v4m0 3h.01"/></>,
  clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3 1.7"/></>,
  check: <path d="m5.5 12 4.2 4L19 7.5"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  right: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  chevron: <path d="m9 6 6 6-6 6"/>,
  pin: <><path d="M18.5 10c0 4.2-6.5 10-6.5 10S5.5 14.2 5.5 10a6.5 6.5 0 1 1 13 0Z"/><circle cx="12" cy="10" r="2"/></>,
  calendar: <><rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M8 3.5v4m8-4v4M4 10h16"/></>,
  water: <path d="M12 3.5C10 6.5 6 10.4 6 14a6 6 0 0 0 12 0c0-3.6-4-7.5-6-10.5Z"/>,
  road: <><path d="M8 3.5 4 20.5m12-17 4 17m-8-17v4m0 3.5v3m0 3.5v3"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/></>,
  spark: <><path d="M12 3c.6 5.1 2.9 7.4 8 8-5.1.6-7.4 2.9-8 8-.6-5.1-2.9-7.4-8-8 5.1-.6 7.4-2.9 8-8Z"/><path d="M19 2v4m-2-2h4"/></>,
};

export function Icon({ name }: { name: string }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

export function StatusBadge({ status }: { status: Status }) {
  return <span className={'status ' + status}>
    <Icon name={status === 'ready' ? 'check' : status === 'needs' ? 'clock' : 'conflict'} />
    {statusLabels[status]}
  </span>;
}

export function Heading({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading">
    <div><h1 tabIndex={-1}>{title}</h1><p>{description}</p></div>
    {action}
  </div>;
}

