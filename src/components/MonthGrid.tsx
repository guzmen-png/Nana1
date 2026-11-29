import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { layoutWeek, monthWeeks } from "../model/calendar";
import { formatISODate, parseISODate, weekdayLabel } from "../model/dates";
import type { Project } from "../model/types";
import type { PhotoSource } from "../data/demo";
import { colors } from "../theme";
import { T } from "./Text";

type Props = {
  year: number;
  month: number;
  selectedDate?: string | null;
  rangeStart?: string | null;
  rangeEnd?: string | null;
  counts?: Record<string, number>;
  thumbs?: Record<string, PhotoSource | undefined>;
  projects?: Project[];
  onPressDay?: (iso: string) => void;
  onPressProject?: (id: string) => void;
  dayTestIdPrefix?: string;
};

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function laneParts(lane: (Project | null)[]) {
  const parts: { key: string; span: number; project: Project | null }[] = [];
  let index = 0;
  while (index < lane.length) {
    const project = lane[index];
    let end = index + 1;
    while (end < lane.length && (lane[end]?.id ?? null) === (project?.id ?? null)) end += 1;
    parts.push({ key: `${index}-${project?.id ?? "gap"}`, span: end - index, project });
    index = end;
  }
  return parts;
}

export function MonthGrid({
  year,
  month,
  selectedDate,
  rangeStart,
  rangeEnd,
  counts = {},
  thumbs = {},
  projects = [],
  onPressDay,
  onPressProject,
  dayTestIdPrefix = "day-",
}: Props) {
  const [width, setWidth] = useState(0);
  const weeks = monthWeeks(year, month);
  const monthKey = `${year}-${String(month).padStart(2, "0")}`;
  const cell = width > 0 ? width / 7 : 0;
  const today = formatISODate(new Date());

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <View style={{ flexDirection: "row", marginBottom: 6 }}>
        {WEEKDAYS.map((label, index) => (
          <T
            key={label}
            style={{
              flex: 1,
              textAlign: "center",
              fontSize: 12,
              fontWeight: "600",
              color: index === 0 ? colors.accent : colors.muted,
            }}
          >
            {label}
          </T>
        ))}
      </View>
      {cell > 0 &&
        weeks.map((week) => {
          const { lanes, overflow } = layoutWeek(projects, week);
          return (
            <View key={week[0]} style={{ marginBottom: 8 }}>
              <View style={{ flexDirection: "row" }}>
                {week.map((iso) => {
                  const inMonth = iso.startsWith(monthKey);
                  const count = counts[iso] ?? 0;
                  const thumb = thumbs[iso];
                  const selected = iso === selectedDate;
                  const inRange = rangeStart && rangeEnd ? iso >= rangeStart && iso <= rangeEnd : false;
                  const date = parseISODate(iso);
                  return (
                    <Pressable
                      key={iso}
                      accessibilityRole="button"
                      accessibilityLabel={`${date.getMonth() + 1}월 ${date.getDate()}일 ${weekdayLabel(iso)}요일, 사진 ${count}장`}
                      accessibilityState={{ selected }}
                      testID={`${dayTestIdPrefix}${iso}`}
                      onPress={() => onPressDay?.(iso)}
                      style={{
                        width: cell,
                        height: cell,
                        padding: 2,
                        opacity: inMonth ? 1 : 0.38,
                      }}
                    >
                      <View
                        style={{
                          flex: 1,
                          borderRadius: 12,
                          overflow: "hidden",
                          backgroundColor: inRange ? "#F3D2C8" : colors.chip,
                          borderWidth: selected ? 2 : iso === today ? 1.5 : 0,
                          borderColor: selected ? colors.ink : colors.accent,
                        }}
                      >
                        {thumb ? (
                          <Image source={thumb} style={{ width: "100%", height: "100%" }} contentFit="cover" />
                        ) : null}
                        <View
                          style={{
                            position: "absolute",
                            top: 4,
                            left: 4,
                            minWidth: 18,
                            paddingHorizontal: 4,
                            borderRadius: 8,
                            backgroundColor: thumb ? "rgba(28,25,22,0.62)" : "transparent",
                            alignItems: "center",
                          }}
                        >
                          <T
                            style={{
                              fontSize: 12,
                              fontWeight: "700",
                              color: thumb ? colors.white : selected ? colors.ink : colors.ink,
                            }}
                          >
                            {date.getDate()}
                          </T>
                        </View>
                        {count > 1 ? (
                          <View
                            style={{
                              position: "absolute",
                              right: 4,
                              bottom: 4,
                              backgroundColor: colors.paperRaised,
                              borderRadius: 8,
                              paddingHorizontal: 4,
                            }}
                          >
                            <T style={{ fontSize: 10, fontWeight: "700" }}>{count}</T>
                          </View>
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
              {lanes.map((lane, laneIndex) => (
                <View key={laneIndex} style={{ flexDirection: "row", marginTop: 3, height: 18 }}>
                  {laneParts(lane).map((part) =>
                    part.project ? (
                      <Pressable
                        key={part.key}
                        accessibilityRole="button"
                        accessibilityLabel={`${part.project.name} 프로젝트`}
                        testID={`project-bar-${part.project.id}-${week[0]}`}
                        onPress={() => onPressProject?.(part.project!.id)}
                        style={{
                          flex: part.span,
                          marginHorizontal: 2,
                          borderRadius: 8,
                          backgroundColor: part.project.color,
                          justifyContent: "center",
                          paddingHorizontal: 6,
                        }}
                      >
                        <T numberOfLines={1} style={{ color: colors.white, fontSize: 10, fontWeight: "600" }}>
                          {part.project.name}
                        </T>
                      </Pressable>
                    ) : (
                      <View key={part.key} style={{ flex: part.span }} />
                    ),
                  )}
                </View>
              ))}
              {overflow > 0 ? (
                <T style={{ fontSize: 10, color: colors.muted, marginLeft: 4 }}>+{overflow}개 프로젝트</T>
              ) : null}
            </View>
          );
        })}
    </View>
  );
}
