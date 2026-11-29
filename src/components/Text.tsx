import { Text as NativeText, type TextProps, type TextStyle } from "react-native";
import { colors, fontFamily } from "../theme";

export function T({ style, ...props }: TextProps) {
  return <NativeText {...props} style={[base, style]} />;
}

const base: TextStyle = {
  fontFamily,
  color: colors.ink,
};
