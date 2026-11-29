import assert from "node:assert/strict";
import test from "node:test";
import { layoutWeek, monthWeeks } from "./calendar";
import type { Project } from "./types";

const october: Project = {
  id: "oct",
  name: "2026년 10월",
  start: "2026-10-01",
  end: "2026-10-31",
  color: "#B8432F",
};

test("November 2026 starts on Sunday and runs into December", () => {
  const weeks = monthWeeks(2026, 11);
  assert.equal(weeks[0][0], "2026-11-01");
  assert.equal(weeks.at(-1)?.at(-1), "2026-12-05");
  assert.equal(weeks.length, 5);
});

test("places an October project on the Thursday it starts", () => {
  const weeks = monthWeeks(2026, 10);
  assert.equal(weeks[0][0], "2026-09-27");
  const { lanes, overflow } = layoutWeek([october], weeks[0]);
  assert.equal(overflow, 0);
  assert.equal(lanes.length, 1);
  assert.equal(lanes[0][3], null);
  assert.equal(lanes[0][4]?.id, "oct");
  assert.equal(lanes[0][6]?.id, "oct");
});

test("stacks overlapping projects and hides a third lane", () => {
  const week = ["2026-11-07", "2026-11-08", "2026-11-09", "2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13"];
  const projects: Project[] = [1, 2, 3].map((index) => ({
    id: `p${index}`,
    name: `프로젝트 ${index}`,
    start: "2026-11-07",
    end: "2026-11-09",
    color: "#000",
  }));
  const { lanes, overflow } = layoutWeek(projects, week);
  assert.equal(lanes.length, 2);
  assert.equal(lanes[0][0]?.id, "p1");
  assert.equal(lanes[1][0]?.id, "p2");
  assert.equal(overflow, 1);
});
