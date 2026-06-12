import { useThemeColor } from "@/hooks/use-theme-color";
import React from "react";
import {
  StyleSheet,
  TouchableOpacity,
  TouchableOpacityProps
} from "react-native";

export type ThemedButtonProps = TouchableOpacityProps & {
  lightColor?: string;
  darkColor?: string;
  textColorLight?: string;
  textColorDark?: string;
};

export function ThemedButton({
  style,
  lightColor,
  darkColor,
  textColorLight,
  textColorDark,
  ...otherProps
}: ThemedButtonProps) {
  // colores según el tema
  const backgroundColor = useThemeColor(
    { light: lightColor ?? "#fff", dark: darkColor ?? "#444" },
    "background"
  );

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor }, style]}
      {...otherProps}
    >
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 16,
    fontWeight: "600",
  },
});
