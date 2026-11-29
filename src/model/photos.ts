import { inRange } from "./dates";
import type { Project } from "./types";

export function countByDay(photos: { takenOn: string }[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const photo of photos) {
    counts[photo.takenOn] = (counts[photo.takenOn] ?? 0) + 1;
  }
  return counts;
}

export function firstByDay<T extends { takenOn: string }>(photos: T[]): Record<string, T> {
  const first: Record<string, T> = {};
  for (const photo of photos) {
    if (!first[photo.takenOn]) first[photo.takenOn] = photo;
  }
  return first;
}

export function photosOnDay<T extends { takenOn: string }>(photos: T[], day: string): T[] {
  return photos.filter((photo) => photo.takenOn === day);
}

export function photosForProject<T extends { takenOn: string }>(photos: T[], project: Project): T[] {
  return photos.filter((photo) => inRange(photo.takenOn, project.start, project.end));
}

export function groupPhotosByDay<T extends { takenOn: string }>(photos: T[]): { day: string; photos: T[] }[] {
  const groups = new Map<string, T[]>();
  for (const photo of photos) {
    const list = groups.get(photo.takenOn);
    if (list) list.push(photo);
    else groups.set(photo.takenOn, [photo]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([day, dayPhotos]) => ({ day, photos: dayPhotos }));
}
