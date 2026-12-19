import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from '../worker';
import ward from '../src/ward.json';
import { parsePath, workOrderTimeoutMs } from '../src/work-order-api';

const url = 'http://localhost' + parsePath;
const excerpt = ward.examples[0].excerpt;
const response = {
  agency: '',
  jobType: 'water',
  segmentId: 'market-service-lane',
  startDate: '2026-12-30',
  finishDate: '',
  startWording: '30 Dec',
  finishWording: '',
  dateCondition: '',
  permitReference: '',
  restorationOwner: '',
  evidence: 'tank se gate tak',
};

const makeRequest = (body: object = { excerpt }) => new Request(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

afterEach(() => vi.useRealTimers());

describe('work-order suggestion endpoint', () => {
  it('sends only the excerpt and configured candidate list as model input', async () => {
    const run = vi.fn(async () => ({ response: JSON.stringify(response) }));
    const result = await worker.fetch(makeRequest(), { AI: { run } });
    expect(result.status).toBe(200);
    expect(await result.json()).toMatchObject({ suggestion: { startDate: '2026-12-30', finishDate: '' }, evidence: 'tank se gate tak' });
    expect(run).toHaveBeenCalledWith('@cf/google/gemma-4-26b-a4b-it',
      expect.objectContaining({ messages: expect.arrayContaining([
        { role: 'user', content: JSON.stringify({ excerpt, candidates: ward.segments }) },
      ]) }));
  });

  it.each([
    { evidence: 'invented evidence' },
    { segmentId: 'corner-shop-3' },
    { jobType: 'building' },
    { startDate: '2026-02-31' },
    { startWording: 'next Thursday' },
    { finishDate: '2026-12-31' },
  ])('rejects ungrounded or invalid suggestions %j', async (patch) => {
    const result = await worker.fetch(makeRequest(), { AI: { run: async () => ({ response: { ...response, ...patch } }) } });
    expect(result.status).toBe(502);
    expect(await result.json()).toMatchObject({ code: 'invalid_output' });
  });

  it('preserves a receipt-based condition without dates', async () => {
    const example = ward.examples[2];
    const run = async () => ({ choices: [{ message: { content: JSON.stringify({
      ...response, segmentId: '', startDate: '', startWording: '',
      dateCondition: example.dateCondition, evidence: example.evidence,
    }) } }] });
    const result = await worker.fetch(makeRequest({ excerpt: example.excerpt }), { AI: { run } });
    expect(result.status).toBe(200);
    expect(await result.json()).toMatchObject({
      suggestion: { segmentId: '', startDate: '', finishDate: '', dateCondition: example.dateCondition },
    });
  });

  it('rejects a receipt duration supplied as a date', async () => {
    const example = ward.examples[2];
    const run = async () => ({ response: { ...response, segmentId: '', startWording: example.dateCondition, evidence: example.evidence } });
    const result = await worker.fetch(makeRequest({ excerpt: example.excerpt }), { AI: { run } });
    expect(result.status).toBe(502);
  });

  it('returns a clear fallback without a binding', async () => {
    const result = await worker.fetch(makeRequest(), {});
    expect(result.status).toBe(503);
    expect(await result.json()).toMatchObject({ code: 'no_binding', error: expect.stringContaining('manually') });
  });

  it('handles a provider quota failure without returning provider details', async () => {
    const run = vi.fn(async () => { throw new Error('internal provider quota detail'); });
    const result = await worker.fetch(makeRequest(), { AI: { run } });
    expect(result.status).toBe(503);
    expect(await result.json()).toMatchObject({ code: 'provider_unavailable', error: expect.stringContaining('manually') });
  });

  it('accepts a Gemma chat completion that arrives after the old deadlines', async () => {
    vi.useFakeTimers();
    const run = async () => new Promise((resolve) => setTimeout(() => resolve({
      choices: [{ message: { role: 'assistant', content: JSON.stringify(response) }, finish_reason: 'stop' }],
    }), 15_000));
    const result = worker.fetch(makeRequest(), { AI: { run } });
    await vi.advanceTimersByTimeAsync(15_000);
    const reply = await result;
    expect(reply.status).toBe(200);
    expect(await reply.json()).toMatchObject({
      suggestion: { segmentId: 'market-service-lane', startDate: '2026-12-30' },
      evidence: 'tank se gate tak',
    });
  });

  it('distinguishes empty model output from an expired deadline', async () => {
    const result = await worker.fetch(makeRequest(), { AI: { run: async () => null } });
    expect(result.status).toBe(502);
    expect(await result.json()).toMatchObject({ code: 'invalid_output' });
  });

  it('times out when the model does not return', async () => {
    vi.useFakeTimers();
    const run = vi.fn(() => new Promise<never>(() => {}));
    const result = worker.fetch(makeRequest(), { AI: { run } });
    await vi.advanceTimersByTimeAsync(workOrderTimeoutMs + 1);
    const reply = await result;
    expect(reply.status).toBe(504);
    expect(await reply.json()).toMatchObject({ code: 'timeout' });
  });

  it('rejects extra user fields, long excerpts and external origins before invoking AI', async () => {
    const run = vi.fn();
    const env = { AI: { run } };
    expect((await worker.fetch(makeRequest({ excerpt, segments: [] }), env)).status).toBe(400);
    expect((await worker.fetch(makeRequest({ excerpt: 'x'.repeat(601) }), env)).status).toBe(400);
    const external = new Request(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://example.com' },
      body: JSON.stringify({ excerpt }),
    });
    expect((await worker.fetch(external, env)).status).toBe(403);
    expect(run).not.toHaveBeenCalled();
  });
});

