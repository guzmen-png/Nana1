import { useEffect, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatRange, parseISODate, shiftMonth } from "../model/dates";
import { PROJECT_COLORS, type Project } from "../model/types";
import { colors, fontFamily } from "../theme";
import { Layer } from "./Layer";
import { MonthGrid } from "./MonthGrid";
import { T } from "./Text";

export function ProjectSheet({
  visible,
  initial,
  defaultDate,
  onClose,
  onSave,
}: {
  visible: boolean;
  initial: Project | null;
  defaultDate: string;
  onClose: () => void;
  onSave: (project: Project) => void;
}) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [start, setStart] = useState(defaultDate);
  const [end, setEnd] = useState(defaultDate);
  const [color, setColor] = useState<string>(PROJECT_COLORS[0]);
  const [anchor, setAnchor] = useState<string | null>(null);
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(10);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    const anchor = parseISODate(initial?.start ?? defaultDate);
    setName(initial?.name ?? "");
    setStart(initial?.start ?? defaultDate);
    setEnd(initial?.end ?? defaultDate);
    setColor(initial?.color ?? PROJECT_COLORS[0]);
    setAnchor(null);
    setYear(anchor.getFullYear());
    setMonth(anchor.getMonth() + 1);
    setError(null);
  }, [visible, initial, defaultDate]);

  function pickDay(iso: string) {
    const date = parseISODate(iso);
    setYear(date.getFullYear());
    setMonth(date.getMonth() + 1);
    if (!anchor) {
      setStart(iso);
      setEnd(iso);
      setAnchor(iso);
      return;
    }
    if (iso < anchor) {
      setStart(iso);
      setEnd(anchor);
    } else {
      setStart(anchor);
      setEnd(iso);
    }
    setAnchor(null);
  }

  function save() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("프로젝트 이름을 입력해 주세요.");
      return;
    }
    if (end < start) {
      setError("종료일은 시작일보다 빠를 수 없습니다.");
      return;
    }
    onSave({
      id: initial?.id ?? `p-${Date.now().toString(36)}`,
      name: trimmed.slice(0, 40),
      start,
      end,
      color,
    });
    onClose();
  }

  const moved = (delta: number) => {
    const next = shiftMonth(year, month, delta);
    setYear(next.year);
    setMonth(next.month);
  };

  return (
    <Layer visible={visible} onClose={onClose}>
      <View style={{ flex: 1, backgroundColor: "rgba(28,25,22,0.35)", justifyContent: "flex-end" }}>
        <ScrollView
          testID="project-sheet"
          style={{
            maxHeight: "92%",
            backgroundColor: colors.paper,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
          }}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 16,
            paddingBottom: Math.max(insets.bottom, 16),
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <T style={{ fontSize: 20, fontWeight: "700" }}>{initial ? "프로젝트 수정" : "새 프로젝트"}</T>
            <Pressable accessibilityRole="button" onPress={onClose}>
              <T style={{ color: colors.muted }}>닫기</T>
            </Pressable>
          </View>
          <TextInput
            testID="project-name"
            value={name}
            onChangeText={setName}
            placeholder="예: 2026년 10월"
            placeholderTextColor={colors.muted}
            maxLength={40}
            style={{
              marginTop: 14,
              backgroundColor: colors.paperRaised,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.line,
              paddingHorizontal: 14,
              paddingVertical: 12,
              fontSize: 16,
              color: colors.ink,
              fontFamily,
            }}
          />
          <T style={{ marginTop: 14, color: colors.muted, fontSize: 13 }}>
            {anchor ? "종료일을 고르세요." : "시작일을 고른 뒤 종료일을 고르세요."} {formatRange(start, end)}
          </T>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
            <T style={{ fontSize: 18, fontWeight: "700" }}>
              {year}년 {month}월
            </T>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Pressable accessibilityRole="button" accessibilityLabel="이전 달" onPress={() => moved(-1)} style={nav}>
                <T>‹</T>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="다음 달" onPress={() => moved(1)} style={nav}>
                <T>›</T>
              </Pressable>
            </View>
          </View>
          <MonthGrid
            year={year}
            month={month}
            rangeStart={start}
            rangeEnd={end}
            onPressDay={pickDay}
            dayTestIdPrefix="sheet-day-"
          />
          <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
            {PROJECT_COLORS.map((swatch) => (
              <Pressable
                key={swatch}
                accessibilityRole="button"
                accessibilityLabel="프로젝트 색"
                onPress={() => setColor(swatch)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: swatch,
                  borderWidth: color === swatch ? 3 : 0,
                  borderColor: colors.ink,
                }}
              />
            ))}
          </View>
          {error ? <T style={{ color: colors.accent, marginTop: 8 }}>{error}</T> : null}
          <Pressable
            accessibilityRole="button"
            testID="project-save"
            onPress={save}
            style={{
              marginTop: 14,
              backgroundColor: colors.ink,
              borderRadius: 14,
              paddingVertical: 14,
              alignItems: "center",
            }}
          >
            <T style={{ color: colors.paper, fontWeight: "700" }}>저장</T>
          </Pressable>
        </ScrollView>
      </View>
    </Layer>
  );
}

const nav = {
  width: 36,
  height: 36,
  borderRadius: 18,
  backgroundColor: colors.chip,
  alignItems: "center" as const,
  justifyContent: "center" as const,
};
