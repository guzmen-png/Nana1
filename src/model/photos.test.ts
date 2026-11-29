import assert from "node:assert/strict";
import test from "node:test";
import { countByDay, groupPhotosByDay, photosForProject, photosOnDay } from "./photos";
import type { Project } from "./types";

const photos = [
  { id: "a", takenOn: "2026-10-03" },
  { id: "b", takenOn: "2026-10-03" },
  { id: "c", takenOn: "2026-11-15" },
  { id: "d", takenOn: "2026-10-31" },
];

const project: Project = {
  id: "oct",
  name: "2026년 10월",
  start: "2026-10-01",
  end: "2026-10-31",
  color: "#B8432F",
};

test("counts and filters photos by the day they were taken", () => {
  assert.equal(countByDay(photos)["2026-10-03"], 2);
  assert.deepEqual(
    photosOnDay(photos, "2026-10-03").map((photo) => photo.id),
    ["a", "b"],
  );
});

test("keeps only photos inside a project range", () => {
  assert.deepEqual(
    photosForProject(photos, project).map((photo) => photo.id),
    ["a", "b", "d"],
  );
});

test("groups album photos with the newest day first", () => {
  const groups = groupPhotosByDay(photosForProject(photos, project));
  assert.deepEqual(
    groups.map((group) => group.day),
    ["2026-10-31", "2026-10-03"],
  );
  assert.equal(groups[1].photos.length, 2);
});
