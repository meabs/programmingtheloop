/**
 * Shapes for /content.json, the machine-readable copy of the site.
 * Numbers come straight from the finding records, and `result` is the same reading the results plot uses.
 */
import type { ResultPoint } from './results';

type FindingRecord = {
  id: string;
  statement: string;
  value?: string;
  metric?: string;
  n?: string | number;
  detail?: string[];
  limits: string[];
  interval?: { low: string; high: string; method: string };
  source: string;
};

export function toFeedFinding(f: FindingRecord, point: ResultPoint | null) {
  return {
    id: f.id,
    statement: f.statement,
    value: f.value,
    metric: f.metric,
    sample: f.n === undefined || f.n === null || f.n === '' ? undefined : String(f.n),
    detail: f.detail ?? [],
    limits: f.limits,
    interval: f.interval,
    /** Absent when the interval can't be plotted. `est` is null when the value isn't in the interval's unit. */
    result: point
      ? { unit: point.kind, est: point.est, low: point.low, high: point.high, status: point.status }
      : undefined,
    source: f.source,
  };
}
