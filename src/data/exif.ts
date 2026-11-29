function ascii(bytes: Uint8Array, offset: number, length: number): string {
  let text = "";
  for (let index = 0; index < length && offset + index < bytes.length; index += 1) {
    text += String.fromCharCode(bytes[offset + index]);
  }
  return text;
}

function readUint16(bytes: Uint8Array, offset: number, little: boolean): number {
  if (offset + 1 >= bytes.length) return 0;
  return little ? bytes[offset] | (bytes[offset + 1] << 8) : (bytes[offset] << 8) | bytes[offset + 1];
}

function readUint32(bytes: Uint8Array, offset: number, little: boolean): number {
  if (offset + 3 >= bytes.length) return 0;
  if (little) {
    return (
      bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)
    ) >>> 0;
  }
  return (
    ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0
  );
}

function dateFromExif(text: string): string | null {
  const match = /^(\d{4}):(\d{2}):(\d{2})/.exec(text);
  if (!match) return null;
  const iso = `${match[1]}-${match[2]}-${match[3]}`;
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return iso;
}

function readAsciiValue(
  bytes: Uint8Array,
  base: number,
  entry: number,
  little: boolean,
): string | null {
  const count = readUint32(bytes, entry + 4, little);
  if (count === 0 || count > 64) return null;
  let offset = entry + 8;
  if (count > 4) {
    offset = base + readUint32(bytes, entry + 8, little);
  }
  if (offset < 0 || offset + count > bytes.length) return null;
  return ascii(bytes, offset, count).replace(/\0+$/, "");
}

function readIfd(bytes: Uint8Array, base: number, ifd: number, little: boolean, depth: number): string | null {
  if (depth > 4 || ifd < base || ifd + 2 > bytes.length) return null;
  const count = readUint16(bytes, ifd, little);
  let original: string | null = null;
  let digitized: string | null = null;
  let modified: string | null = null;
  let nested: string | null = null;
  for (let index = 0; index < count; index += 1) {
    const entry = ifd + 2 + index * 12;
    if (entry + 12 > bytes.length) break;
    const tag = readUint16(bytes, entry, little);
    const type = readUint16(bytes, entry + 2, little);
    if (tag === 0x8769 && type === 4) {
      nested = readIfd(bytes, base, base + readUint32(bytes, entry + 8, little), little, depth + 1);
    } else if (type === 2 && (tag === 0x9003 || tag === 0x9004 || tag === 0x0132)) {
      const text = readAsciiValue(bytes, base, entry, little);
      const date = text ? dateFromExif(text) : null;
      if (tag === 0x9003) original = date;
      else if (tag === 0x9004) digitized = date;
      else modified = date;
    }
  }
  return original ?? digitized ?? modified ?? nested;
}

function readTiffDate(bytes: Uint8Array, base: number): string | null {
  if (base + 8 > bytes.length) return null;
  const order = ascii(bytes, base, 2);
  const little = order === "II";
  if (!little && order !== "MM") return null;
  if (readUint16(bytes, base + 2, little) !== 42) return null;
  return readIfd(bytes, base, base + readUint32(bytes, base + 4, little), little, 0);
}

/** Reads a JPEG DateTimeOriginal, falling back to digitized or modified time. Returns YYYY-MM-DD. */
export function readCaptureDate(bytes: Uint8Array): string | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    if (marker === 0xda || marker === 0xd9) break;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    const size = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (size < 2 || offset + 2 + size > bytes.length) break;
    if (marker === 0xe1 && ascii(bytes, offset + 4, 6) === "Exif\0\0") {
      const date = readTiffDate(bytes, offset + 10);
      if (date) return date;
    }
    offset += 2 + size;
  }
  return null;
}

export function captureDateFromExifObject(exif: unknown): string | null {
  const found = findDateString(exif);
  if (!found) return null;
  const match = /^(\d{4})[:\-](\d{2})[:\-](\d{2})/.exec(found);
  if (!match) return null;
  const iso = `${match[1]}-${match[2]}-${match[3]}`;
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return iso;
}

function findDateString(value: unknown): string | null {
  if (typeof value === "string") {
    return /^\d{4}[:\-]\d{2}[:\-]\d{2}/.test(value) ? value : null;
  }
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  for (const key of ["DateTimeOriginal", "DateTimeDigitized", "DateTime", "{Exif}"]) {
    if (key in record) {
      const nested = findDateString(record[key]);
      if (nested) return nested;
    }
  }
  for (const nested of Object.values(record)) {
    const found = findDateString(nested);
    if (found) return found;
  }
  return null;
}
