import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Lightbox } from "../../components/Lightbox";
import { EmptyCopy, PhotoGrid } from "../../components/PhotoGrid";
import { T } from "../../components/Text";
import type { PhotoItem } from "../../data/store";
import { useStore } from "../../data/store";
import { formatKoreanDate, formatRange } from "../../model/dates";
import { groupPhotosByDay, photosForProject } from "../../model/photos";
import { colors } from "../../theme";

export default function AlbumScreen() {
  const insets = useSafeAreaInsets();
  const store = useStore();
  const params = useLocalSearchParams<{ project?: string }>();
  const requested = typeof params.project === "string" ? params.project : null;
  const [selected, setSelected] = useState<string | null>(requested);
  const [openPhoto, setOpenPhoto] = useState<PhotoItem | null>(null);

  useEffect(() => {
    setSelected(requested);
  }, [requested]);

  const active = store.projects.some((project) => project.id === selected) ? selected : null;
  const visible = active ? store.projects.filter((project) => project.id === active) : store.projects;

  return (
    <View style={{ flex: 1, backgroundColor: colors.paper }} testID="screen-album">
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 32 }}>
        <T style={{ fontSize: 32, fontWeight: "700" }}>사진</T>
        <T style={{ color: colors.muted, marginTop: 6 }}>프로젝트 기간 동안 찍은 사진입니다.</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 14 }}>
          <Filter label="전체" active={active === null} onPress={() => setSelected(null)} testID="album-all" />
          {store.projects.map((project) => (
            <Filter
              key={project.id}
              label={project.name}
              active={active === project.id}
              onPress={() => setSelected(project.id)}
              testID={`album-project-${project.id}`}
            />
          ))}
        </ScrollView>
        {store.projects.length === 0 ? (
          <EmptyCopy title="프로젝트가 없습니다" body="프로젝트 탭에서 기간을 만들면 그 사이에 찍은 사진이 여기에 모입니다." />
        ) : (
          visible.map((project) => {
            const groups = groupPhotosByDay(photosForProject(store.photos, project));
            return (
              <View key={project.id} style={{ marginBottom: 22 }} testID={`album-section-${project.id}`}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: project.color }} />
                  <T style={{ fontSize: 20, fontWeight: "700" }}>{project.name}</T>
                </View>
                <T style={{ color: colors.muted, marginBottom: 10 }}>{formatRange(project.start, project.end)}</T>
                {groups.length === 0 ? (
                  <EmptyCopy title="이 기간의 사진이 없습니다" />
                ) : (
                  groups.map((group) => (
                    <View key={group.day} style={{ marginBottom: 14 }}>
                      <T style={{ fontWeight: "700", marginBottom: 8 }}>{formatKoreanDate(group.day)}</T>
                      <PhotoGrid photos={group.photos} onPress={setOpenPhoto} />
                    </View>
                  ))
                )}
              </View>
            );
          })
        )}
      </ScrollView>
      <Lightbox photo={openPhoto} onClose={() => setOpenPhoto(null)} onDelete={(photo) => void store.deletePhoto(photo)} />
    </View>
  );
}

function Filter({
  label,
  active,
  onPress,
  testID,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      testID={testID}
      onPress={onPress}
      style={{
        borderRadius: 999,
        paddingHorizontal: 14,
        paddingVertical: 8,
        backgroundColor: active ? colors.ink : colors.chip,
      }}
    >
      <T style={{ color: active ? colors.paper : colors.ink, fontWeight: "600" }}>{label}</T>
    </Pressable>
  );
}
