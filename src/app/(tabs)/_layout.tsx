import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import { colors, fontFamily } from "../../theme";

function iconColor(color: unknown): string {
  return typeof color === "string" ? color : colors.ink;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.paper,
          borderTopColor: colors.line,
        },
        tabBarLabelStyle: {
          fontFamily,
          fontSize: 11,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "달력",
          tabBarButtonTestID: "tab-calendar",
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar" color={iconColor(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="projects"
        options={{
          title: "프로젝트",
          tabBarButtonTestID: "tab-projects",
          tabBarIcon: ({ color, size }) => <Ionicons name="albums" color={iconColor(color)} size={size} />,
        }}
      />
      <Tabs.Screen
        name="album"
        options={{
          title: "사진",
          tabBarButtonTestID: "tab-album",
          tabBarIcon: ({ color, size }) => <Ionicons name="images" color={iconColor(color)} size={size} />,
        }}
      />
    </Tabs>
  );
}
