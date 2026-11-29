import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EmptyCopy } from "../../components/PhotoGrid";
import { ProjectSheet } from "../../components/ProjectSheet";
import { T } from "../../components/Text";
import { useStore } from "../../data/store";
import { formatRange } from "../../model/dates";
import { photosForProject } from "../../model/photos";
import type { Project } from "../../model/types";
import { colors } from "../../theme";

export default function ProjectsScreen() {
  const insets = useSafeAreaInsets();
  const store = useStore();
  const [editing, setEditing] = useState<Project | null>(null);
  const [creating, setCreating] = useState(false);

  function confirmDelete(project: Project) {
    Alert.alert("프로젝트 삭제", `${project.name} 프로젝트를 삭제할까요? 사진은 그대로 남습니다.`, [
      { text: "취소", style: "cancel" },
      { text: "삭제", style: "destructive", onPress: () => store.deleteProject(project.id) },
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.paper }} testID="screen-projects">
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 16, paddingBottom: 32 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <T style={{ fontSize: 32, fontWeight: "700" }}>프로젝트</T>
          <Pressable accessibilityRole="button" testID="create-project" onPress={() => setCreating(true)} style={pill}>
            <T style={{ color: colors.paper, fontWeight: "700" }}>추가</T>
          </Pressable>
        </View>
        <T style={{ color: colors.muted, marginTop: 6, marginBottom: 16 }}>기간을 정해 두면 달력 위에 막대로 표시됩니다.</T>
        {store.projects.length === 0 ? (
          <EmptyCopy title="아직 프로젝트가 없습니다" body="예를 들어 2026년 10월 1일부터 31일까지를 하나의 프로젝트로 만들 수 있습니다." />
        ) : (
          store.projects.map((project) => {
            const count = photosForProject(store.photos, project).length;
            return (
              <View
                key={project.id}
                testID={`project-card-${project.id}`}
                style={{
                  backgroundColor: colors.paperRaised,
                  borderRadius: 16,
                  padding: 14,
                  marginBottom: 10,
                  borderWidth: 1,
                  borderColor: colors.line,
                  flexDirection: "row",
                  gap: 12,
                }}
              >
                <View style={{ width: 8, borderRadius: 4, backgroundColor: project.color }} />
                <View style={{ flex: 1 }}>
                  <T style={{ fontSize: 18, fontWeight: "700" }}>{project.name}</T>
                  <T style={{ color: colors.muted, marginTop: 4 }}>{formatRange(project.start, project.end)}</T>
                  <T style={{ marginTop: 4 }}>사진 {count}장</T>
                  <View style={{ flexDirection: "row", gap: 14, marginTop: 10 }}>
                    <Pressable
                      accessibilityRole="button"
                      testID={`open-album-${project.id}`}
                      onPress={() => router.push({ pathname: "/album", params: { project: project.id } })}
                    >
                      <T style={{ fontWeight: "700" }}>사진 보기</T>
                    </Pressable>
                    <Pressable accessibilityRole="button" onPress={() => setEditing(project)}>
                      <T>수정</T>
                    </Pressable>
                    <Pressable accessibilityRole="button" onPress={() => confirmDelete(project)}>
                      <T style={{ color: colors.accent }}>삭제</T>
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
      <ProjectSheet
        visible={creating || editing !== null}
        initial={editing}
        defaultDate={store.selectedDate}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        onSave={store.saveProject}
      />
    </View>
  );
}

const pill = {
  backgroundColor: colors.ink,
  borderRadius: 999,
  paddingHorizontal: 16,
  paddingVertical: 8,
};
