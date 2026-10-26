import { test } from "node:test";
import assert from "node:assert/strict";
import { dateLabelForYear, timelineForYear, withRevision, yearFromRecord } from "./data.js";

test("record year prefers the timeline year over the date text", () => {
  assert.equal(yearFromRecord({ recordYear: 2018, date: "01 Jan 2026" }), 2018);
  assert.equal(yearFromRecord({ date: "12 Nov 2025" }), 2025);
  assert.equal(yearFromRecord({ period: "Q3 2027" }), 2027);
});

test("timeline follows the year unless the user picks a label", () => {
  const now = new Date().getFullYear();
  assert.equal(timelineForYear(now - 1), "Historical");
  assert.equal(timelineForYear(now), "Current");
  assert.equal(timelineForYear(now + 1), "Planned");
  assert.equal(timelineForYear(now - 5, "Planned"), "Planned");
});

test("a past year is stamped on 1 January", () => {
  assert.match(dateLabelForYear(2014), /2014/);
  assert.match(dateLabelForYear(new Date().getFullYear()), /20\d{2}/);
});

test("saving keeps the ID and year and stores the next version", () => {
  const body: Record<string, unknown> = {
    code: "DON-2099-001",
    recordYear: 2099,
    timeline: "Current",
    amount: 10,
  };
  withRevision(
    {
      id: "DON-2024-001",
      code: "DON-2024-001",
      recordYear: 2024,
      timeline: "Historical",
      version: 1,
      revisions: [],
    },
    body
  );
  assert.equal(body.version, 2);
  assert.equal("code" in body, false);
  assert.equal("recordYear" in body, false);
  assert.equal(body.timeline, "Current");
  assert.equal((body.revisions as { version: number }[])[0].version, 1);
});
