import { Image } from "expo-image";
import { Pressable, useWindowDimensions, View } from "react-native";
import type { PhotoItem } from "../data/store";
import { colors } from "../theme";
import { T } from "./Text";

export function PhotoGrid({ photos, onPress }: { photos: PhotoItem[]; onPress: (photo: PhotoItem) => void }) {
  const { width } = useWindowDimensions();
  const column = Math.max(96, Math.min(160, (Math.min(width, 480) - 32 - 12) / 3));
  if (photos.length === 0) return null;
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {photos.map((photo) => (
        <Pressable
          key={photo.id}
          accessibilityRole="button"
          accessibilityLabel={photo.title}
          testID={`photo-${photo.id}`}
          onPress={() => onPress(photo)}
          style={{ width: column, height: column, borderRadius: 12, overflow: "hidden", backgroundColor: colors.chip }}
        >
          <Image source={photo.source} style={{ width: "100%", height: "100%" }} contentFit="cover" />
        </Pressable>
      ))}
    </View>
  );
}

export function EmptyCopy({ title, body }: { title: string; body?: string }) {
  return (
    <View style={{ paddingVertical: 28, alignItems: "center", gap: 6 }}>
      <T style={{ fontSize: 16, fontWeight: "700" }}>{title}</T>
      {body ? <T style={{ color: colors.muted, textAlign: "center", lineHeight: 20 }}>{body}</T> : null}
    </View>
  );
}
