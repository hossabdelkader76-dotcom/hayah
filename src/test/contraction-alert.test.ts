import { describe, expect, it } from "vitest";
import { assessContractions } from "@/lib/contraction-alert";

const NOW = 1_700_000_000_000;
const MIN = 60_000;

/** n contractions, each 60s long, starting every `everyMin` minutes, ending at NOW. */
function series(n: number, everyMin = 5, durationSec = 60) {
  return Array.from({ length: n }, (_, i) => {
    const start = NOW - (n - 1 - i) * everyMin * MIN - durationSec * 1000;
    return { start, end: start + durationSec * 1000 };
  });
}

describe("assessContractions", () => {
  it("no contractions -> none", () => {
    expect(assessContractions([], NOW).level).toBe("none");
  });

  it("1-2 contractions -> watch", () => {
    expect(assessContractions(series(1), NOW).level).toBe("watch");
    expect(assessContractions(series(2), NOW).level).toBe("watch");
  });

  it("3-4 contractions -> call the clinic / come for a checkup", () => {
    expect(assessContractions(series(3), NOW).level).toBe("call");
    expect(assessContractions(series(4), NOW).level).toBe("call");
  });

  it("5 contractions -> urgent", () => {
    const a = assessContractions(series(5), NOW);
    expect(a.level).toBe("urgent");
    expect(a.count).toBe(5);
    expect(a.avgDurationSec).toBe(60);
    expect(a.avgIntervalMin).toBe(5);
    expect(a.pattern511).toBe(true);
  });

  it("widely spaced short contractions are not a 5-1-1 pattern", () => {
    const a = assessContractions(series(5, 20, 20), NOW);
    expect(a.pattern511).toBe(false);
    expect(a.avgIntervalMin).toBe(20);
  });

  it("ignores contractions older than two hours", () => {
    const old = series(5).map((c) => ({ start: c.start - 3 * 60 * MIN, end: c.end - 3 * 60 * MIN }));
    const a = assessContractions(old, NOW);
    expect(a.level).toBe("none");
    expect(a.count).toBe(0);
  });
});
