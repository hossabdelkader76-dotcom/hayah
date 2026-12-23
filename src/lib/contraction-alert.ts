export interface ContractionRecord {
  start: number;
  end: number;
}

export type ContractionAlertLevel = "none" | "watch" | "call" | "urgent";

export interface ContractionAssessment {
  level: ContractionAlertLevel;
  /** Contractions recorded in the last two hours. */
  count: number;
  /** Average duration of the most recent contractions, in seconds. */
  avgDurationSec: number | null;
  /** Average start-to-start interval, in minutes. */
  avgIntervalMin: number | null;
  /** Pattern close to 5-1-1: about every 5 min, lasting about 1 min. */
  pattern511: boolean;
}

/**
 * Guidance tiers for the patient contraction timer (not a diagnosis):
 * - 3 recorded contractions: call the clinic or come in for a checkup.
 * - 5 recorded contractions: urgent — call an ambulance or come in now,
 *   especially with a 5-1-1 pattern (every ~5 minutes, lasting ~1 minute,
 *   continuing for ~1 hour).
 * Only contractions from the last two hours count, so an old session
 * restored from storage does not raise an alert on page load.
 */
export function assessContractions(
  contractions: ContractionRecord[],
  now: number = Date.now(),
): ContractionAssessment {
  const recent = contractions
    .filter((c) => c.end >= now - 2 * 60 * 60 * 1000 && c.end <= now + 60 * 1000)
    .sort((a, b) => a.start - b.start);
  const count = recent.length;
  const last = recent.slice(-5);

  const avgDurationSec = last.length
    ? Math.round(last.reduce((sum, c) => sum + (c.end - c.start) / 1000, 0) / last.length)
    : null;
  const intervals = last.slice(1).map((c, i) => (c.start - last[i]!.start) / 60000);
  const avgIntervalMin = intervals.length
    ? Math.round((intervals.reduce((a, b) => a + b, 0) / intervals.length) * 10) / 10
    : null;

  const pattern511 =
    avgIntervalMin !== null && avgIntervalMin <= 5.5 && (avgDurationSec ?? 0) >= 45;

  const level: ContractionAlertLevel =
    count >= 5 ? "urgent" : count >= 3 ? "call" : count >= 1 ? "watch" : "none";

  return { level, count, avgDurationSec, avgIntervalMin, pattern511 };
}
