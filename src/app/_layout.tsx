import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { T } from "../components/Text";
import { StoreProvider, useStore } from "../data/store";
import { colors } from "../theme";

function Shell() {
  const { ready } = useStore();
  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.paper, alignItems: "center", justifyContent: "center" }}>
        <T style={{ color: colors.muted }}>달력을 준비하고 있습니다</T>
      </View>
    );
  }
  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.desk, alignItems: "center" }}>
      <View style={{ flex: 1, width: "100%", maxWidth: 480, backgroundColor: colors.paper }}>
        <StoreProvider>
          <StatusBar style="dark" />
          <Shell />
        </StoreProvider>
      </View>
    </View>
  );
}
