import { Platform } from "react-native";

const DB_NAME = "nana1";
const STORE = "imports";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) {
        request.result.createObjectStore(STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

const webUrls = new Map<string, string>();

async function saveWeb(id: string, bytes: Uint8Array, mime: string): Promise<string> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(bytes, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
  return webUrl(id, bytes, mime);
}

function webUrl(id: string, bytes: Uint8Array, mime: string): string {
  const previous = webUrls.get(id);
  if (previous) URL.revokeObjectURL(previous);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const url = URL.createObjectURL(new Blob([copy], { type: mime }));
  webUrls.set(id, url);
  return url;
}

async function loadWeb(id: string, mime: string): Promise<string | null> {
  const cached = webUrls.get(id);
  if (cached) return cached;
  const db = await openDb();
  const bytes = await new Promise<Uint8Array | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const request = tx.objectStore(STORE).get(id);
    request.onsuccess = () => resolve(request.result as Uint8Array | undefined);
    request.onerror = () => reject(request.error);
  });
  db.close();
  if (!bytes) return null;
  return webUrl(id, bytes, mime);
}

async function importsDir() {
  const { Directory, Paths } = await import("expo-file-system");
  const directory = new Directory(Paths.document, "imports");
  if (!directory.exists) directory.create();
  return { File: (await import("expo-file-system")).File, directory };
}

function extension(mime: string): string {
  if (mime.includes("png")) return "png";
  if (mime.includes("webp")) return "webp";
  return "jpg";
}

async function saveNative(id: string, bytes: Uint8Array, mime: string): Promise<string> {
  const { File, directory } = await importsDir();
  const file = new File(directory, `${id}.${extension(mime)}`);
  if (!file.exists) file.create();
  await file.write(bytes);
  return file.uri;
}

async function loadNative(id: string, mime: string): Promise<string | null> {
  const { File, directory } = await importsDir();
  const file = new File(directory, `${id}.${extension(mime)}`);
  return file.exists ? file.uri : null;
}

async function deleteNative(id: string, mime: string): Promise<void> {
  const { File, directory } = await importsDir();
  const file = new File(directory, `${id}.${extension(mime)}`);
  if (file.exists) file.delete();
}

async function deleteWeb(id: string): Promise<void> {
  const previous = webUrls.get(id);
  if (previous) URL.revokeObjectURL(previous);
  webUrls.delete(id);
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function saveImportFile(id: string, bytes: Uint8Array, mime: string): Promise<string> {
  return Platform.OS === "web" ? saveWeb(id, bytes, mime) : saveNative(id, bytes, mime);
}

export async function loadImportUri(id: string, mime: string): Promise<string | null> {
  return Platform.OS === "web" ? loadWeb(id, mime) : loadNative(id, mime);
}

export async function deleteImportFile(id: string, mime: string): Promise<void> {
  if (Platform.OS === "web") await deleteWeb(id);
  else await deleteNative(id, mime);
}
