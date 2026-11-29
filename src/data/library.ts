import { Platform } from "react-native";
import { epochToISODate } from "../model/dates";

export const librarySupported = Platform.OS === "ios" || Platform.OS === "android";

export type LibraryPhoto = {
  id: string;
  takenOn: string;
  title: string;
  width: number;
  height: number;
  uri: string;
};

export type LibraryLoad =
  | { status: "ready"; access: "all" | "limited"; photos: LibraryPhoto[]; truncated: boolean }
  | { status: "denied"; message: string }
  | { status: "unsupported" }
  | { status: "error"; message: string };

const CAP = 2500;

export async function loadLibrary(): Promise<LibraryLoad> {
  if (!librarySupported) return { status: "unsupported" };
  try {
    const media = await import("expo-media-library");
    const permission = await media.requestPermissionsAsync(false, ["photo"]);
    if (!permission.granted) {
      return {
        status: "denied",
        message: "사진 보관함 접근이 거절되었습니다. 아이폰 설정에서 Nana의 사진 접근을 허용해 주세요.",
      };
    }
    const photos: LibraryPhoto[] = [];
    let offset = 0;
    const pageSize = 200;
    let truncated = false;
    while (photos.length < CAP) {
      const batch = await new media.Query()
        .eq(media.AssetField.MEDIA_TYPE, media.MediaType.IMAGE)
        .orderBy({ key: media.AssetField.CREATION_TIME, ascending: false })
        .limit(pageSize)
        .offset(offset)
        .exeForMetadata();
      if (batch.length === 0) break;
      for (const asset of batch) {
        const takenOn = asset.creationTime == null ? null : epochToISODate(asset.creationTime);
        if (!takenOn) continue;
        photos.push({
          id: asset.id,
          takenOn,
          title: asset.filename?.replace(/\.[^.]+$/, "") || "사진",
          width: asset.width ?? 3,
          height: asset.height ?? 4,
          uri: asset.id,
        });
        if (photos.length >= CAP) {
          truncated = true;
          break;
        }
      }
      if (truncated || batch.length < pageSize) break;
      offset += batch.length;
    }
    return {
      status: "ready",
      access: permission.accessPrivileges === "limited" ? "limited" : "all",
      photos,
      truncated,
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "사진 보관함을 읽지 못했습니다.",
    };
  }
}

export async function chooseLibraryPhotos(): Promise<void> {
  const media = await import("expo-media-library");
  await media.presentPermissionsPicker(["photo"]);
}
