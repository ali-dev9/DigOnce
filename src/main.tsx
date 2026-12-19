import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { type Order, paving, readState, type State, writeState } from './domain';
import { Workboard } from './Workboard';
import { WorkOrders } from './WorkOrders';
import { Conflicts } from './Conflicts';
import { Icon } from './ui';
import './styles.css';

const pages = {
  workboard: 'Workboard',
  'work-orders': 'Work Orders',
  conflicts: 'Conflicts',
} as const;

type Page = keyof typeof pages;

function getPage(): Page {
  const hash = location.hash.slice(1);
  return Object.hasOwn(pages, hash) ? hash as Page : 'workboard';
}

function App() {
  const [page, setPage] = useState(getPage);
  const [state, setState] = useState(readState);
  const [editing, setEditing] = useState<Order>();
  const [highlight, setHighlight] = useState({ segmentId: paving.segmentId, revision: 0 });
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const onHashChange = () => {
      setPage(getPage());
      window.scrollTo(0, 0);
      requestAnimationFrame(() => document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true }));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  function persist(next: State, message: string) {
    setState(next);
    setNotice(writeState(next) ? message : message + ' Browser storage is blocked, so this change will last only for this session.');
  }

  function openOrder(order?: Order) {
    setEditing(order);
    location.hash = 'work-orders';
  }

  function confirmOrder(order: Order) {
    const existing = state.orders.some((current) => current.id === order.id);
    const orders = existing
      ? state.orders.map((current) => current.id === order.id ? order : current)
      : [...state.orders, order];
    persist({ ...state, orders }, 'Work order recorded.');
    setHighlight((last) => ({ segmentId: order.segmentId, revision: last.revision + 1 }));
    setEditing(undefined);
    location.hash = 'conflicts';
  }

  return (
    <>
      <a className="skip" href="#main-content" onClick={(event) => {
        event.preventDefault();
        document.getElementById('main-content')?.focus();
      }}>Skip to main content</a>
      <header className="site-header">
        <div className="shell header-inner">
          <a href="#workboard" className="brand" aria-label="Dig Once home">
            <span className="brand-icon"><Icon name="brand" /></span>
            <span><strong>Dig Once</strong><small>Ward Works Coordination</small></span>
          </a>
          <nav aria-label="Main navigation" className="nav">
            {(Object.keys(pages) as Page[]).map((key) => (
              <a key={key} href={'#' + key} aria-current={page === key ? 'page' : undefined}
                onClick={() => { if (key === 'work-orders' && page !== key) setEditing(undefined); }}>
                <Icon name={key === 'workboard' ? 'board' : key === 'work-orders' ? 'doc' : 'conflict'} />
                {pages[key]}
              </a>
            ))}
          </nav>
          <span className="demo-label"><span /> Demo workspace</span>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="shell main">
        {notice && <div className="page-notice" role="status">
          <span><Icon name="check" /> {notice}</span>
          <button type="button" className="icon-button" aria-label="Dismiss message" onClick={() => setNotice('')}><Icon name="close" /></button>
        </div>}
        {page === 'workboard' && <Workboard state={state} highlight={highlight} onOpenOrder={openOrder} />}
        {page === 'work-orders' && <WorkOrders key={editing?.id ?? 'new'} orders={state.orders}
          editing={editing} onConfirm={confirmOrder} onOpenOrder={openOrder} />}
        {page === 'conflicts' && <Conflicts state={state} highlight={highlight}
          onOpenOrder={openOrder} onSave={(pavingDate) => persist({ ...state, pavingDate }, 'Paving revision saved.')} />}
      </main>
      <footer className="shell footer">
        <span>Dig Once <span className="footer-dot">·</span> Fictional ward and work orders</span>
        <span>Dates shown in Pakistan time</span>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

