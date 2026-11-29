import assert from "node:assert/strict";
import test from "node:test";
import { captureDateFromExifObject, readCaptureDate } from "./exif";

function u16(value: number): number[] {
  return [value & 0xff, (value >> 8) & 0xff];
}

function u32(value: number): number[] {
  return [value & 0xff, (value >> 8) & 0xff, (value >> 16) & 0xff, (value >> 24) & 0xff];
}

function minimalJpeg(date: string): Uint8Array {
  const stamp = `${date.replaceAll("-", ":")} 09:30:00\0`;
  const tiff = [
    ..."II".split("").map((char) => char.charCodeAt(0)),
    ...u16(42),
    ...u32(8),
    ...u16(1),
    ...u16(0x8769),
    ...u16(4),
    ...u32(1),
    ...u32(26),
    ...u32(0),
    ...u16(1),
    ...u16(0x9003),
    ...u16(2),
    ...u32(stamp.length),
    ...u32(44),
    ...u32(0),
    ...stamp.split("").map((char) => char.charCodeAt(0)),
  ];
  const payload = [..."Exif\0\0".split("").map((char) => char.charCodeAt(0)), ...tiff];
  const size = payload.length + 2;
  return Uint8Array.from([0xff, 0xd8, 0xff, 0xe1, (size >> 8) & 0xff, size & 0xff, ...payload, 0xff, 0xd9]);
}

test("reads DateTimeOriginal from a JPEG", () => {
  assert.equal(readCaptureDate(minimalJpeg("2026-10-03")), "2026-10-03");
});

test("ignores files that are not JPEG photos", () => {
  assert.equal(readCaptureDate(Uint8Array.from([1, 2, 3, 4])), null);
});

test("reads nested picker EXIF objects", () => {
  assert.equal(captureDateFromExifObject({ "{Exif}": { DateTimeOriginal: "2026:11:29 18:02:11" } }), "2026-11-29");
});
