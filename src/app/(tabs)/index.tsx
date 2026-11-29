import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, View, type ScrollViewInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Lightbox } from "../../components/Lightbox";
import { MonthGrid } from "../../components/MonthGrid";
import { EmptyCopy, PhotoGrid } from "../../components/PhotoGrid";
import { ProjectSheet } from "../../components/ProjectSheet";
import { T } from "../../components/Text";
import type { PhotoItem } from "../../data/store";
import { useStore } from "../../data/store";
import { formatKoreanDay, inRange, shiftMonth } from "../../model/dates";
import { countByDay, firstByDay, photosOnDay } from "../../model/photos";
import { colors } from "../../theme";

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const store = useStore();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const photosY = useRef(0);
  const [openPhoto, setOpenPhoto] = useState<PhotoItem | null>(null);
  const [creating, setCreating] = useState(false);

  const counts = useMemo(() => countByDay(store.photos), [store.photos]);
  const thumbs = useMemo(() => {
    const first = firstByDay(store.photos);
    return Object.fromEntries(Object.entries(first).map(([day, photo]) => [day, photo.source]));
  }, [store.photos]);
  const dayPhotos = photosOnDay(store.photos, store.selectedDate);
  const covering = store.projects.filter((project) => inRange(store.selectedDate, project.start, project.end));

  function selectDay(iso: string) {
    store.setSelectedDate(iso);
    const [year, month] = iso.split("-").map(Number);
    if (year !== store.visibleYear || month !== store.visibleMonth) {
      store.setVisibleMonth(year, month);
    }
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: Math.max(0, photosY.current - 8), animated: true });
    });
  }

  const moved = (delta: number) => {
    const next = shiftMonth(store.visibleYear, store.visibleMonth, delta);
    store.setVisibleMonth(next.year, next.month);
    const selected = store.selectedDate;
    const monthKey = `${next.year}-${String(next.month).padStart(2, "0")}`;
    if (!selected.startsWith(monthKey)) {
      store.setSelectedDate(`${monthKey}-01`);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.paper }} testID="screen-calendar">
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 48 }}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
          <View>
            <T style={{ color: colors.accent, fontWeight: "700", letterSpacing: 1.2, fontSize: 12 }}>NANA</T>
            <T style={{ fontSize: 34, fontWeight: "700", marginTop: 2 }}>
              {store.visibleYear}년 {store.visibleMonth}월
            </T>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable accessibilityRole="button" accessibilityLabel="이전 달" testID="prev-month" onPress={() => moved(-1)} style={round}>
              <Ionicons name="chevron-back" size={18} color={colors.ink} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="다음 달" onPress={() => moved(1)} style={round}>
              <Ionicons name="chevron-forward" size={18} color={colors.ink} />
            </Pressable>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 14 }}>
          <Action label="사진 추가" testID="add-photo" onPress={() => void store.addFromPicker()} />
          <Action label="프로젝트" testID="add-project" onPress={() => setCreating(true)} />
          {store.librarySupported ? (
            <Action
              label={store.libraryBusy ? "불러오는 중" : "보관함"}
              testID="sync-library"
              onPress={() => void store.syncLibrary()}
            />
          ) : null}
          {store.libraryAccess === "limited" ? (
            <Action label="사진 선택" onPress={() => void store.widenLibrary()} />
          ) : null}
          <Action label={store.showDemo ? "예시 켜짐" : "예시 꺼짐"} testID="toggle-demo" onPress={store.toggleDemo} />
        </ScrollView>

        {store.notice ? (
          <Pressable onPress={store.clearNotice} style={{ marginBottom: 10 }}>
            <T style={{ color: colors.accent }}>{store.notice}</T>
          </Pressable>
        ) : null}

        <MonthGrid
          year={store.visibleYear}
          month={store.visibleMonth}
          selectedDate={store.selectedDate}
          counts={counts}
          thumbs={thumbs}
          projects={store.projects}
          onPressDay={selectDay}
          onPressProject={(id) => router.push({ pathname: "/album", params: { project: id } })}
        />

        <View onLayout={(event) => { photosY.current = event.nativeEvent.layout.y; }} style={{ marginTop: 8 }}>
          <T style={{ fontSize: 20, fontWeight: "700" }}>{formatKoreanDay(store.selectedDate)}</T>
          <T style={{ color: colors.muted, marginTop: 2, marginBottom: 10 }}>
            {dayPhotos.length > 0 ? `이 날 찍은 사진 ${dayPhotos.length}장` : "이 날 찍은 사진이 없습니다"}
          </T>
          {covering.length > 0 ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
              {covering.map((project) => (
                <View key={project.id} style={{ backgroundColor: project.color, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
                  <T style={{ color: colors.white, fontSize: 12 }}>{project.name}</T>
                </View>
              ))}
            </View>
          ) : null}
          {dayPhotos.length > 0 ? (
            <PhotoGrid photos={dayPhotos} onPress={setOpenPhoto} />
          ) : (
            <EmptyCopy
              title="사진이 없는 날"
              body={
                Platform.OS === "web"
                  ? "사진 추가로 이 날짜에 넣을 사진을 고르세요."
                  : "사진을 추가하거나, 아이폰 보관함에서 이 날짜에 찍은 사진을 불러오세요."
              }
            />
          )}
        </View>

        {Platform.OS === "web" ? (
          <T style={[{ color: colors.muted, marginTop: 18, lineHeight: 20 }, { wordBreak: "keep-all" } as object]}>
            아이폰에 직접 설치한 앱에서는 사진 보관함의 촬영일을 읽어 달력에 넣습니다. 여기서 추가한 사진은 촬영 정보가 있으면 그 날짜에, 없으면 선택한 날짜에 들어갑니다.
          </T>
        ) : null}
      </ScrollView>
      <Lightbox photo={openPhoto} onClose={() => setOpenPhoto(null)} onDelete={(photo) => void store.deletePhoto(photo)} />
      <ProjectSheet
        visible={creating}
        initial={null}
        defaultDate={store.selectedDate}
        onClose={() => setCreating(false)}
        onSave={store.saveProject}
      />
    </View>
  );
}

function Action({ label, onPress, testID }: { label: string; onPress: () => void; testID?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      testID={testID}
      onPress={onPress}
      style={{ backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}
    >
      <T style={{ color: colors.paper, fontWeight: "600" }}>{label}</T>
    </Pressable>
  );
}

const round = {
  width: 36,
  height: 36,
  borderRadius: 18,
  backgroundColor: colors.chip,
  alignItems: "center" as const,
  justifyContent: "center" as const,
};
