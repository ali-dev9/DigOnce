import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { assessPaving, formatDate, isDate, jobTypes, paving, type Order, type State } from './domain';
import { Heading, Icon, StatusBadge } from './ui';
import { WardMap } from './WardMap';

const day = 86_400_000;
const toDay = (date: string) => Date.parse(date + 'T00:00:00Z') / day;
const fromDay = (dayIndex: number) => new Date(dayIndex * day).toISOString().slice(0, 10);

function ScheduleTimeline({ current, proposed, matching }: { current: string; proposed: string; matching: Order[] }) {
  const reducedMotion = useReducedMotion();
  const dates = [current, ...matching.flatMap((order) => [order.startDate, order.finishDate])].filter(isDate).map(toDay);
  const proposedDay = toDay(proposed);
  const first = Math.min(proposedDay, ...dates) - 1;
  const last = Math.max(Math.min(...dates) + 6, Math.max(...dates) + 3, proposedDay + 1);
  const percent = (date: string) => ((toDay(date) - first) / (last - first)) * 100;
  const ticks = [first, Math.round((first + last) / 2), last];

  return <section className="panel timeline-panel" aria-labelledby="timeline-heading">
    <div className="panel-head"><div><h2 id="timeline-heading">Schedule timeline</h2><p>Paving and utility dates</p></div><span className="map-icon"><Icon name="calendar" /></span></div>
    <div className="timeline-inner">
      <div className="timeline-axis" aria-hidden="true">{ticks.map((tick) => {
        const date = fromDay(tick);
        return <span key={tick} style={{ left: percent(date) + '%' }}>{formatDate(date)}</span>;
      })}</div>
      <div className="timeline-track-wrap">
        <div className="timeline-track" aria-hidden="true" />
        {current !== proposed && <span className="current-paving-point" style={{ left: percent(current) + '%' }} aria-hidden="true" />}
        <motion.div className="paving-position" initial={false} animate={{ left: percent(proposed) + '%' }}
          transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}>
          <span className="paving-point" />
          <span className="paving-card"><Icon name="road" /><strong>Paving</strong><span>{formatDate(proposed)}</span></span>
        </motion.div>
      </div>
      <div className="timeline-orders">
        {matching.length === 0 && <p className="muted">No utility work recorded for Market Service Lane.</p>}
        {matching.map((order) => <div className="timeline-order" key={order.id}>
          <span><Icon name="water" /> <strong>{order.jobType ? jobTypes[order.jobType] : 'Utility works'}</strong></span>
          <span>{formatDate(order.startDate)} → {formatDate(order.finishDate)}</span>
          {isDate(order.startDate) && isDate(order.finishDate) && order.finishDate >= order.startDate &&
            <div className="utility-track" aria-hidden="true"><span style={{
              left: percent(order.startDate) + '%',
              width: (percent(order.finishDate) - percent(order.startDate)) + '%',
            }} /></div>}
        </div>)}
      </div>
    </div>
  </section>;
}

export function Conflicts({ state, onOpenOrder, onSave, highlight }: {
  state: State;
  onOpenOrder: (order?: Order) => void;
  onSave: (date: string) => void;
  highlight: { segmentId: string; revision: number };
}) {
  const [proposed, setProposed] = useState(state.pavingDate);
  const [selected, setSelected] = useState(highlight.segmentId);
  const valid = isDate(proposed);
  const displayDate = valid ? proposed : state.pavingDate;
  const assessment = assessPaving(displayDate, paving.segmentId, state.orders);
  const current = assessPaving(state.pavingDate, paving.segmentId, state.orders);
  const changed = valid && displayDate !== state.pavingDate;
  const otherJobs = state.orders.filter((order) => order.segmentId !== paving.segmentId);
  const conflict = assessment.conflicts.reduce<Order | undefined>((latest, order) =>
    !latest || order.finishDate > latest.finishDate ? order : latest, undefined);
  const reason = conflict
    ? isDate(conflict.startDate) && displayDate < conflict.startDate
      ? 'Utility work starts after paving, on ' + formatDate(conflict.startDate) + '. Expected finish is ' + formatDate(conflict.finishDate) + '.'
      : 'Paving falls on or before the expected utility finish of ' + formatDate(conflict.finishDate) + ' on this segment.'
    : assessment.status === 'needs' ? 'Confirm the utility crew’s expected finish before assessing this date.'
    : assessment.matching.length ? 'Paving follows all recorded utility finish dates on this segment.'
    : 'There are no recorded utility jobs on this segment.';

  return <>
    <Heading title="Conflicts" description="Compare the current paving schedule with a proposed date." />
    <div className="conflict-grid">
      <section className="panel schedule-panel" aria-labelledby="schedule-heading">
        <div className="panel-head"><div><h2 id="schedule-heading">Market Service Lane</h2><p>Water Tank to Market Gate · {paving.id}</p></div><span className="map-icon"><Icon name="road" /></span></div>
        <div className="schedule-body">
          <div className="schedule-dates">
            <div><span>Current paving</span><strong>{formatDate(state.pavingDate)}</strong>{changed && <StatusBadge status={current.status} />}</div>
            <div><label htmlFor="proposed-date">Proposed paving<span className="sr-only"> date</span></label>
              <strong id="proposed-date-text">{valid ? formatDate(proposed) : 'Choose a date'}</strong>
              <input id="proposed-date" type="date" value={proposed} aria-describedby="proposed-date-text"
                onChange={(event) => setProposed(event.target.value)} /></div>
          </div>
          <div className={'schedule-result ' + assessment.status} role="status">
            {valid ? <><StatusBadge status={assessment.status} /><p>{reason}</p></> : <p>Enter a complete proposed paving date to see the result.</p>}
          </div>
          {assessment.pending.map((order) => <button className="text-link follow-up" key={order.id} onClick={() => onOpenOrder(order)}>
            Confirm expected finish for {order.jobType ? jobTypes[order.jobType] : 'utility works'}<Icon name="right" />
          </button>)}
          <div className="schedule-footer">
            <div className="button-row">
              <button className="button secondary" type="button" disabled={!changed && valid} onClick={() => setProposed(state.pavingDate)}>Reset preview</button>
              <button className="button primary" type="button" disabled={!changed || assessment.status !== 'ready'} onClick={() => onSave(displayDate)}>Save revision <Icon name="right" /></button>
            </div>
            <p>Paving requires separate municipal approval.</p>
          </div>
        </div>
      </section>
      <ScheduleTimeline current={state.pavingDate} proposed={displayDate} matching={assessment.matching} />
      <section className="panel conflict-map" aria-labelledby="review-map-heading">
        <div className="panel-head"><div><h2 id="review-map-heading">Street segments</h2><p>Each segment is checked separately</p></div></div>
        <WardMap selected={selected} revision={highlight.revision} onSelect={setSelected} />
        {otherJobs.length > 0 && <p className="nearby-note"><Icon name="pin" /> {otherJobs.length} nearby {otherJobs.length === 1 ? 'job is' : 'jobs are'} on Main Road, a separate segment.</p>}
      </section>
    </div>
  </>;
}

