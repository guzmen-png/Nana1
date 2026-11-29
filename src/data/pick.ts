import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";
import { captureDateFromExifObject, readCaptureDate } from "./exif";

export type PickedPhoto = {
  takenOn: string;
  title: string;
  mime: string;
  width: number;
  height: number;
  bytes: Uint8Array;
};

export type PickResult = { ok: true; photos: PickedPhoto[] } | { ok: false; message: string };

function bytesFromBase64(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function titleFromName(fileName: string | null | undefined): string {
  if (!fileName) return "사진";
  const bare = fileName.replace(/\.[^.]+$/, "").trim();
  return bare || "사진";
}

export async function pickPhotos(fallbackDate: string): Promise<PickResult> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    return { ok: false, message: "사진을 고르려면 사진 보관함 접근을 허용해 주세요." };
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: true,
    selectionLimit: 24,
    quality: 0.85,
    exif: true,
    base64: true,
  });
  if (result.canceled) return { ok: true, photos: [] };

  const photos: PickedPhoto[] = [];
  for (const asset of result.assets) {
    let bytes: Uint8Array | null = asset.base64 ? bytesFromBase64(asset.base64) : null;
    if (!bytes && Platform.OS === "web") {
      const response = await fetch(asset.uri);
      bytes = new Uint8Array(await response.arrayBuffer());
    }
    if (!bytes) continue;
    const takenOn = captureDateFromExifObject(asset.exif) ?? readCaptureDate(bytes) ?? fallbackDate;
    const mime = asset.mimeType ?? (asset.uri.endsWith(".png") ? "image/png" : "image/jpeg");
    photos.push({
      takenOn,
      title: titleFromName(asset.fileName),
      mime,
      width: asset.width || 3,
      height: asset.height || 4,
      bytes,
    });
  }
  if (photos.length === 0) {
    return { ok: false, message: "선택한 사진을 읽지 못했습니다." };
  }
  return { ok: true, photos };
}
