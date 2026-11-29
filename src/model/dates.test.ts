import assert from "node:assert/strict";
import test from "node:test";
import { epochToISODate, formatISODate, formatRange, inRange, isISODate, parseISODate, shiftMonth } from "./dates";

test("formats calendar dates without UTC shifting", () => {
  assert.equal(formatISODate(new Date(2026, 9, 1)), "2026-10-01");
  assert.equal(formatISODate(parseISODate("2026-10-31")), "2026-10-31");
  assert.equal(isISODate("2026-02-31"), false);
  assert.equal(isISODate("2026-11-29"), true);
});

test("treats project ranges as inclusive", () => {
  assert.equal(inRange("2026-10-01", "2026-10-01", "2026-10-31"), true);
  assert.equal(inRange("2026-10-31", "2026-10-01", "2026-10-31"), true);
  assert.equal(inRange("2026-11-01", "2026-10-01", "2026-10-31"), false);
});

test("shifts months across year boundaries", () => {
  assert.deepEqual(shiftMonth(2026, 12, 1), { year: 2027, month: 1 });
  assert.deepEqual(shiftMonth(2026, 1, -1), { year: 2025, month: 12 });
});

test("formats a same-year range once", () => {
  assert.equal(formatRange("2026-10-01", "2026-10-31"), "2026년 10월 1일 – 10월 31일");
});

test("reads photo timestamps stored as seconds", () => {
  const seconds = Date.UTC(2026, 9, 3, 0, 30) / 1000;
  const iso = epochToISODate(seconds);
  assert.ok(iso === "2026-10-02" || iso === "2026-10-03");
  assert.equal(epochToISODate(0), null);
});
