import { type FormEvent, useEffect, useRef, useState } from 'react';
import {
  type Draft, type Order, type JobType, emptyDraft, findSegment, formatDate,
  isDate, isJobType, jobTypes, orderNeedsConfirmation, segments,
} from './domain';
import ward from './ward.json';
import { Heading, Icon, StatusBadge } from './ui';
import { maxExcerpt, parsePath, workOrderClientTimeoutMs } from './work-order-api';
type Example = typeof ward.examples[number];
type Mode = 'saved' | 'manual' | 'live' | 'edit';

export function WorkOrders({ orders, editing, onConfirm, onOpenOrder }: {
  orders: Order[];
  editing?: Order;
  onConfirm: (order: Order) => void;
  onOpenOrder: (order?: Order) => void;
}) {
  const [excerpt, setExcerpt] = useState(editing?.excerpt ?? '');
  const [draft, setDraft] = useState<Draft>(editing ?? emptyDraft);
  const [mode, setMode] = useState<Mode | null>(editing ? 'edit' : null);
  const [evidence, setEvidence] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const request = useRef<AbortController | null>(null);
  const editHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => {
    request.current?.abort();
    request.current = null;
  }, []);

  function updateExcerpt(value: string) {
    setExcerpt(value);
    setMessage('');
    setEvidence('');
    if (!editing) {
      setMode(null);
      setDraft(emptyDraft);
    }
  }

  function showReview(nextMode: Mode, nextDraft: Draft, nextEvidence = '') {
    setMode(nextMode);
    setDraft(nextDraft);
    setEvidence(nextEvidence);
    setMessage('');
    requestAnimationFrame(() => editHeading.current?.focus());
  }

  function loadExample(example: Example) {
    setExcerpt(example.excerpt);
    const { id: _id, title: _title, excerpt: _excerpt, evidence: quote, ...fields } = example;
    showReview('saved', { ...emptyDraft, ...fields, jobType: fields.jobType as JobType }, quote);
  }

  async function analyze() {
    const text = excerpt.trim();
    if (!text) return;
    const saved = ward.examples.find((example) => example.excerpt === text);
    if (saved) {
      loadExample(saved);
      return;
    }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setMessage('');
    setLoading(true);
    const timer = window.setTimeout(() => controller.abort(), workOrderClientTimeoutMs);
    try {
      const response = await fetch(parsePath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ excerpt: text }),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok || !result.suggestion) throw new Error('Suggestion unavailable');
      showReview('live', { ...emptyDraft, ...result.suggestion }, result.evidence);
    } catch {
      if (request.current === controller) {
        setMessage('Live AI is unavailable for this excerpt. Enter the details manually or open a saved example below.');
      }
    } finally {
      window.clearTimeout(timer);
      if (request.current === controller) {
        request.current = null;
        setLoading(false);
      }
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!findSegment(draft.segmentId) || !isJobType(draft.jobType)) return;
    if ((draft.startDate && !isDate(draft.startDate)) || (draft.finishDate && !isDate(draft.finishDate))) {
      setMessage('Enter calendar dates with a four-digit year.');
      return;
    }
    if (draft.startDate && draft.finishDate && draft.finishDate < draft.startDate) {
      setMessage('Expected finish must be on or after the start date.');
      return;
    }
    const sourceReference = draft.sourceReference.trim();
    const agency = draft.agency.trim();
    if (!sourceReference || !agency) {
      setMessage('Enter a source reference and agency.');
      return;
    }
    const id = editing?.id ?? globalThis.crypto.randomUUID();
    onConfirm({ ...draft, id, sourceReference, agency, excerpt: excerpt.trim() });
  }

  function field<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setMessage('');
  }

  const reviewTitle = { saved: 'Saved demo suggestion', manual: 'Manual entry', live: 'AI suggestion', edit: 'Edit work order' };
  const missingFinish = Boolean(draft.segmentId && !draft.finishDate);

  return <>
    <Heading title="Work Orders" description="Turn a utility notice into a work order you can check against paving." />
    <div className="work-orders-grid">
      <section className="panel" aria-labelledby="source-heading">
        <div className="panel-head"><div><h2 id="source-heading">Original excerpt</h2><p>Paste a short notice in English or Roman Urdu.</p></div><span className="map-icon"><Icon name="doc" /></span></div>
        <div className={'source-body' + (mode ? ' has-review' : '')}>
          <div className="excerpt-label"><label htmlFor="excerpt">Work excerpt</label><span className="text-count">{excerpt.length} / {maxExcerpt}</span></div>
          <textarea id="excerpt" value={excerpt} disabled={loading} maxLength={maxExcerpt}
            placeholder="Paste a message from the utility crew…" onChange={(event) => updateExcerpt(event.target.value)} />
          {evidence && <div className="evidence"><strong>Matched wording</strong><q>{evidence}</q></div>}
          <div className="button-row">
            <button className={'button ' + (mode ? 'secondary' : 'primary')} type="button" disabled={loading || !excerpt.trim()} onClick={analyze}>
              <Icon name="spark" /> {loading ? 'Analyzing…' : 'Analyze excerpt'}
            </button>
            <button className={mode ? 'text-link entry-link' : 'button secondary'} type="button" disabled={loading} onClick={() => showReview('manual', draft)}>Enter manually</button>
          </div>
        </div>
        <details className="example-list" open={!mode}>
          <summary>Saved demo examples</summary>
          <div className="example-options">
            {ward.examples.map((example) => <button key={example.id} type="button" className="example-button"
              disabled={loading} onClick={() => loadExample(example)}>{example.title}<Icon name="chevron" /></button>)}
          </div>
        </details>
      </section>
      <section className="panel review-panel" aria-labelledby="review-heading">
        <div className="panel-head"><div><h2 id="review-heading" tabIndex={-1} ref={editHeading}>{mode ? reviewTitle[mode] : 'Review details'}</h2>
          <p>{mode ? 'Check the details before recording this work order.' : 'Analyze an excerpt, choose an example, or enter the details.'}</p></div></div>
        {message && <p className="form-message" role="status">{message}</p>}
        {mode ? <form className="review-form" onSubmit={submit}>
          {!draft.segmentId && <div className="review-status"><StatusBadge status="needs" /> <span>Choose the street segment before confirming.</span></div>}
          {missingFinish && <div className="review-status" id="missing-finish"><StatusBadge status="needs" /> <span>Expected finish is missing.</span></div>}
          <div className="fields">
            <label className="mobile-wide">Source reference<input value={draft.sourceReference} maxLength={120} required
              onChange={(event) => field('sourceReference', event.target.value)} placeholder="e.g. Utility crew message" /></label>
            <label>Agency<input value={draft.agency} maxLength={120} required
              onChange={(event) => field('agency', event.target.value)} placeholder="e.g. Water Utility" /></label>
            <label>Job type<select value={draft.jobType} required onChange={(event) => field('jobType', event.target.value as JobType)}>
              <option value="">Choose job type</option>
              {Object.entries(jobTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select></label>
            <label className="mobile-wide">Street segment<select value={draft.segmentId} required onChange={(event) => field('segmentId', event.target.value)}>
              <option value="">Choose segment</option>
              {segments.map((segment) => <option key={segment.id} value={segment.id}>{segment.name}</option>)}
            </select></label>
            <label>Start date<input type="date" value={draft.startDate} onChange={(event) => field('startDate', event.target.value)} />
              {draft.startWording && <small>Source says <q>{draft.startWording}</q></small>}</label>
            <label>Expected finish<input className={missingFinish ? 'missing-input' : undefined} aria-describedby={missingFinish ? 'missing-finish' : undefined}
              type="date" value={draft.finishDate} onChange={(event) => field('finishDate', event.target.value)} />
              {draft.finishWording && <small>Source says <q>{draft.finishWording}</q></small>}</label>
            <label>Permit reference <span className="optional">(optional)</span><input value={draft.permitReference}
              maxLength={120} onChange={(event) => field('permitReference', event.target.value)} /></label>
            <label>Restoration owner <span className="optional">(optional)</span><input value={draft.restorationOwner}
              maxLength={120} onChange={(event) => field('restorationOwner', event.target.value)} /></label>
            {draft.dateCondition && <label className="wide">Date condition<input value={draft.dateCondition}
              maxLength={120} onChange={(event) => field('dateCondition', event.target.value)} /></label>}
          </div>
          {!draft.dateCondition && <details className="condition"><summary>Add a date condition</summary><label>Date condition<input value={draft.dateCondition}
            maxLength={120} onChange={(event) => field('dateCondition', event.target.value)} /></label></details>}
          <div className="form-footer">
            <p>Leave dates blank until the crew confirms them.</p>
            <button type="submit" className="button primary"><Icon name="check" /> Confirm work order</button>
          </div>
        </form> : <div className="review-empty"><span className="intake-icon"><Icon name="doc" /></span><p>Suggested fields will appear here for review.</p></div>}
      </section>
    </div>
    <section className="panel saved-orders" aria-labelledby="saved-heading">
      <div className="panel-head"><div><h2 id="saved-heading">Recorded work orders</h2><p>Saved in this browser</p></div></div>
      {orders.map((order) => <div key={order.id} className="saved-row">
        <span><strong>{order.jobType ? jobTypes[order.jobType] : 'Utility works'}</strong><small>{findSegment(order.segmentId)?.name} · {formatDate(order.startDate)}</small></span>
        {orderNeedsConfirmation(order) && <StatusBadge status="needs" />}
        <button type="button" className="text-link" onClick={() => onOpenOrder(order)}>Edit<span className="sr-only"> {order.jobType ? jobTypes[order.jobType] : 'utility works'}</span><Icon name="chevron" /></button>
      </div>)}
    </section>
  </>;
}

