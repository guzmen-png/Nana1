import { formatISODate, inRange } from "./dates";
import type { Project } from "./types";

export function monthWeeks(year: number, month: number): string[][] {
  const first = new Date(year, month - 1, 1);
  const cursor = new Date(first);
  cursor.setDate(1 - first.getDay());
  const weeks: string[][] = [];
  for (let week = 0; week < 6; week += 1) {
    const days: string[] = [];
    for (let day = 0; day < 7; day += 1) {
      days.push(formatISODate(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    const touchesMonth = days.some((iso) => iso.startsWith(`${year}-${String(month).padStart(2, "0")}`));
    if (touchesMonth) weeks.push(days);
  }
  return weeks;
}

export function layoutWeek(
  projects: Project[],
  week: string[],
): { lanes: (Project | null)[][]; overflow: number } {
  const segments = projects
    .map((project) => {
      let start = -1;
      let end = -1;
      week.forEach((iso, index) => {
        if (inRange(iso, project.start, project.end)) {
          if (start < 0) start = index;
          end = index;
        }
      });
      return start < 0 ? null : { project, start, end };
    })
    .filter((segment): segment is { project: Project; start: number; end: number } => segment !== null)
    .sort((a, b) => a.start - b.start || b.end - a.end);

  const laneEnds: number[] = [];
  const placed: { lane: number; project: Project; start: number; end: number }[] = [];
  for (const segment of segments) {
    let lane = laneEnds.findIndex((end) => end < segment.start);
    if (lane < 0) {
      lane = laneEnds.length;
      laneEnds.push(segment.end);
    } else {
      laneEnds[lane] = segment.end;
    }
    placed.push({ lane, ...segment });
  }

  const visible = placed.filter((item) => item.lane < 2);
  const lanes: (Project | null)[][] = Array.from({ length: Math.min(2, laneEnds.length) }, () =>
    Array<Project | null>(7).fill(null),
  );
  for (const item of visible) {
    for (let column = item.start; column <= item.end; column += 1) {
      lanes[item.lane][column] = item.project;
    }
  }
  return { lanes, overflow: placed.length - visible.length };
}
