import { describe, expect, it } from 'vitest';
import { assessPaving, emptyDraft, formatDate, initialState, isDate, type Order, paving } from '../src/domain';
import ward from '../src/ward.json';

const marketOrder: Order = {
  ...emptyDraft,
  id: 'water-1',
  excerpt: ward.examples[0].excerpt,
  sourceReference: 'Demo message',
  agency: 'Water Utility',
  jobType: 'water',
  segmentId: paving.segmentId,
  startDate: '2026-12-30',
  finishDate: '2026-12-31',
};

describe('date-only paving rules', () => {
  it('flags paving before utility work starts when the finish is later', () => {
    expect(assessPaving(paving.date, paving.segmentId, [marketOrder]).status).toBe('conflict');
  });

  it('flags paving on the expected finish date', () => {
    expect(assessPaving('2026-12-31', paving.segmentId, [marketOrder]).status).toBe('conflict');
  });

  it('clears the scheduling conflict across New Year when paving follows the finish', () => {
    expect(assessPaving('2027-01-02', paving.segmentId, [marketOrder]).status).toBe('ready');
    expect(formatDate('2027-01-02')).toBe('2 Jan 2027');
  });

  it('keeps a nearby segment separate even when its schedule overlaps paving', () => {
    const result = assessPaving(paving.date, paving.segmentId, initialState.orders);
    expect(result.status).toBe('ready');
    expect(result.matching).toEqual([]);
  });

  it('requires confirmation if same-segment finish is missing', () => {
    const result = assessPaving('2027-01-02', paving.segmentId, [{ ...marketOrder, finishDate: '' }]);
    expect(result.status).toBe('needs');
    expect(result.pending).toHaveLength(1);
  });

  it('keeps a known conflict visible when another job has an unknown finish', () => {
    const result = assessPaving(paving.date, paving.segmentId, [marketOrder, { ...marketOrder, id: 'water-2', finishDate: '' }]);
    expect(result.status).toBe('conflict');
    expect(result.pending).toHaveLength(1);
  });

  it('allows an unknown start when the expected finish was confirmed', () => {
    expect(assessPaving(paving.date, paving.segmentId, [{ ...marketOrder, startDate: '' }]).status).toBe('conflict');
  });

  it('rejects impossible, rollover, and time-bearing dates', () => {
    expect(isDate('2026-02-29')).toBe(false);
    expect(isDate('2028-02-29')).toBe(true);
    expect(isDate('2026-12-32')).toBe(false);
    expect(isDate('2026-12-31T00:00:00Z')).toBe(false);
    expect(isDate('2026-1-2')).toBe(false);
  });

  it('preserves the fixture ambiguity and receipt-based condition', () => {
    const example = ward.examples[2];
    expect(example.segmentId).toBe('');
    expect(example.startDate).toBe('');
    expect(example.finishDate).toBe('');
    expect(example.dateCondition).toBe('receipt ke 5 din ke andar');
  });
});

