import ward from './ward.json';

export const jobTypes = {
  water: 'Water trench',
  drainage: 'Drainage works',
  gas: 'Gas repair',
  power: 'Power works',
  telecom: 'Telecom works',
  other: 'Other utility works',
} as const;

export type JobType = keyof typeof jobTypes;
export const segments = ward.segments;
export const paving = ward.paving;

export interface Draft {
  sourceReference: string;
  agency: string;
  jobType: JobType | '';
  segmentId: string;
  startDate: string;
  finishDate: string;
  startWording: string;
  finishWording: string;
  dateCondition: string;
  permitReference: string;
  restorationOwner: string;
}

export interface Order extends Draft {
  id: string;
  excerpt: string;
}

export interface State {
  orders: Order[];
  pavingDate: string;
}

export const emptyDraft: Draft = {
  sourceReference: '', agency: '', jobType: '', segmentId: '', startDate: '',
  finishDate: '', startWording: '', finishWording: '', dateCondition: '',
  permitReference: '', restorationOwner: '',
};

export const initialState: State = { orders: ward.orders as Order[], pavingDate: paving.date };
export const findSegment = (id: string) => segments.find((segment) => segment.id === id);

export function isJobType(value: unknown): value is JobType {
  return typeof value === 'string' && Object.hasOwn(jobTypes, value);
}

export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

export const formatDate = (value: string) => isDate(value)
  ? dateFormatter.format(new Date(value + 'T00:00:00Z'))
  : 'Unconfirmed';

export const statusLabels = {
  needs: 'Needs confirmation',
  conflict: 'Scheduling conflict',
  ready: 'Ready for review',
} as const;

export type Status = keyof typeof statusLabels;

export function assessPaving(date: string, segmentId: string, orders: Order[]) {
  const matching = orders.filter((order) => order.segmentId === segmentId);
  const pending = matching.filter((order) =>
    !isDate(order.finishDate) || (isDate(order.startDate) && order.finishDate < order.startDate));
  const conflicts = matching.filter((order) => !pending.includes(order) && date <= order.finishDate);
  const status: Status = conflicts.length ? 'conflict' : pending.length ? 'needs' : 'ready';
  return { status, matching, pending, conflicts };
}

export function orderNeedsConfirmation(order: Draft) {
  return !order.segmentId || !isDate(order.finishDate);
}

const STORAGE_KEY = 'dig-once.v1';

function isStoredOrder(value: unknown): value is Order {
  if (!value || typeof value !== 'object') return false;
  const order = value as Partial<Order>;
  return Object.keys(emptyDraft).every((key) => typeof order[key as keyof Draft] === 'string') &&
    typeof order.id === 'string' && typeof order.excerpt === 'string' &&
    isJobType(order.jobType) && !!order.segmentId && !!findSegment(order.segmentId) &&
    (order.startDate === '' || isDate(order.startDate)) &&
    (order.finishDate === '' || isDate(order.finishDate));
}

export function readState(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (saved && isDate(saved.pavingDate) && Array.isArray(saved.orders) &&
      saved.orders.every(isStoredOrder)) {
      return { orders: saved.orders, pavingDate: saved.pavingDate };
    }
  } catch {
    // A blocked store or damaged demo data should still allow a fresh session.
  }
  return initialState;
}

export function writeState(state: State) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
