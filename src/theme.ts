import { Platform, StyleSheet } from "react-native";

export const colors = {
  desk: "#E4DCD1",
  paper: "#F6F1E8",
  paperRaised: "#FFFCF8",
  ink: "#1C1916",
  muted: "#7A726A",
  line: "#E3D8CB",
  chip: "#EFE6DA",
  accent: "#B8432F",
  white: "#FFFFFF",
};

export const fontFamily = Platform.OS === "web" ? "IBM Plex Sans KR, sans-serif" : undefined;

export const ui = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  fill: {
    flex: 1,
    backgroundColor: colors.paper,
  },
});
