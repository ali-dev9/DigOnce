import { useState } from 'react';
import { assessPaving, findSegment, formatDate, jobTypes, paving, type Order, type State, orderNeedsConfirmation } from './domain';
import { Heading, Icon, StatusBadge } from './ui';
import { WardMap } from './WardMap';

interface Highlight { segmentId: string; revision: number }

export function Workboard({ state, highlight, onOpenOrder }: {
  state: State;
  highlight: Highlight;
  onOpenOrder: (order?: Order) => void;
}) {
  const [selected, setSelected] = useState(highlight.segmentId);
  const assessment = assessPaving(state.pavingDate, paving.segmentId, state.orders);
  const hasUtilityOrders = assessment.matching.length > 0;
  const actionText = assessment.status === 'conflict' ? 'Preview a later paving date'
    : assessment.status === 'needs' ? 'Check the utility finish date' : 'Review the paving schedule';
  const jobs = [
    { id: paving.id, name: 'Road paving', segmentId: paving.segmentId, agency: paving.agency, date: state.pavingDate, order: undefined },
    ...state.orders.map((order) => ({
      id: order.id, name: order.jobType ? jobTypes[order.jobType] : 'Utility works',
      segmentId: order.segmentId, agency: order.agency, date: order.startDate, order,
    })),
  ].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));

  return <>
    <Heading title="Workboard" description="Coordinate utility works and paving across Market Ward."
      action={<button className="button primary" onClick={() => onOpenOrder()}><Icon name="plus" /> New work order</button>} />
    <div className="board-grid">
      <section className="panel decision-panel" aria-labelledby="decision-heading">
        <div className="panel-head"><div><h2 id="decision-heading">Paving decision</h2><p>Market Service Lane</p></div><span className="map-icon"><Icon name="road" /></span></div>
        <div className="decision-body">
          <div className="decision-summary">
            <div className="decision-date"><span>Scheduled paving</span><strong>{formatDate(state.pavingDate)}</strong></div>
            {hasUtilityOrders && <StatusBadge status={assessment.status} />}
          </div>
          <p>{!hasUtilityOrders ? 'No utility orders recorded for this segment' : assessment.status === 'conflict'
            ? 'A utility job on this lane is expected to finish on or after the paving date.'
            : assessment.status === 'needs' ? 'Utility work on this lane still needs a confirmed expected finish.'
            : 'The recorded utility schedules show no conflict on this lane.'}</p>
          <a className="button secondary full" href="#conflicts">{actionText}<Icon name="right" /></a>
        </div>
      </section>
      <section className="panel map-panel" aria-labelledby="map-heading">
        <div className="panel-head"><div><h2 id="map-heading">Ward map</h2><p>Market Ward · Schematic map</p></div><span className="map-icon"><Icon name="layers" /></span></div>
        <WardMap selected={selected} revision={highlight.revision} onSelect={setSelected} />
        <div className="map-caption">
          <div><Icon name="pin" /><div><strong>{findSegment(selected)?.name}</strong><small>{findSegment(selected)?.endpoints}</small></div></div>
        </div>
      </section>
      <section className="panel jobs-panel" aria-labelledby="jobs-heading">
        <div className="panel-head"><div><h2 id="jobs-heading">Upcoming jobs</h2><p>Recorded work across both segments</p></div></div>
        <div className="jobs-table" role="table" aria-label="Upcoming jobs">
          <div role="row" className="jobs-row jobs-head"><span role="columnheader">Job</span><span role="columnheader">Street segment</span><span role="columnheader">Start date</span><span role="columnheader">Status</span></div>
          {jobs.map((job) => <div className="jobs-row" role="row" key={job.id}>
            <span role="cell" className="job-name"><span className="job-icon"><Icon name={job.order ? 'water' : 'road'} /></span><span>
              {job.order ? <button className="plain-link" onClick={() => onOpenOrder(job.order)}>{job.name}</button> : <a className="plain-link" href="#conflicts">{job.name}</a>}
              <small>{job.agency || 'Agency unconfirmed'}</small></span></span>
            <span role="cell">{findSegment(job.segmentId)?.name}</span>
            <span role="cell">{formatDate(job.date)}</span>
            <span role="cell">{job.order ? orderNeedsConfirmation(job.order) ? <StatusBadge status="needs" /> : <span className="recorded"><Icon name="check" /> Recorded</span>
              : hasUtilityOrders ? <StatusBadge status={assessment.status} /> : <span className="recorded">No utility orders</span>}</span>
          </div>)}
        </div>
      </section>
    </div>
  </>;
}

