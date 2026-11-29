import { Image } from "expo-image";
import { Pressable, View } from "react-native";
import type { PhotoItem } from "../data/store";
import { formatKoreanDay } from "../model/dates";
import { colors } from "../theme";
import { Layer } from "./Layer";
import { T } from "./Text";

export function Lightbox({
  photo,
  onClose,
  onDelete,
}: {
  photo: PhotoItem | null;
  onClose: () => void;
  onDelete?: (photo: PhotoItem) => void;
}) {
  return (
    <Layer visible={photo !== null} onClose={onClose}>
      <View testID="lightbox" style={{ flex: 1, backgroundColor: "#141210", padding: 16 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Pressable accessibilityRole="button" testID="lightbox-close" onPress={onClose} style={{ padding: 8 }}>
            <T style={{ color: colors.white, fontSize: 16 }}>닫기</T>
          </Pressable>
          {photo?.deletable && onDelete ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onDelete(photo);
                onClose();
              }}
              style={{ padding: 8 }}
            >
              <T style={{ color: "#F0B2A6", fontSize: 16 }}>삭제</T>
            </Pressable>
          ) : null}
        </View>
        {photo ? (
          <>
            <Image source={photo.source} style={{ flex: 1, width: "100%", marginTop: 8 }} contentFit="contain" />
            <T style={{ color: colors.white, fontSize: 20, fontWeight: "700", marginTop: 16 }}>{photo.title}</T>
            <T style={{ color: "#D9D0C6", marginTop: 4, marginBottom: 12 }}>
              {formatKoreanDay(photo.takenOn)}
              {photo.kind === "library" ? " · 사진 보관함" : photo.kind === "demo" ? " · 예시" : ""}
            </T>
          </>
        ) : null}
      </View>
    </Layer>
  );
}
