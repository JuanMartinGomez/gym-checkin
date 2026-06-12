import { PropsWithChildren, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";

type CollapsibleProps = PropsWithChildren<{
  title: string;
  defaultOpen?: boolean;
}>;

const LIME = "#B6FF00";
const BG = "#0B0F0A";
const CARD = "#0F1510";
const TEXT = "#EAF2E6";

export function Collapsible({
  children,
  title,
  defaultOpen = false,
}: CollapsibleProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <ThemedView style={styles.wrapper}>
      <TouchableOpacity
        style={styles.heading}
        onPress={() => setIsOpen((value) => !value)}
        activeOpacity={0.85}
      >
        <View style={[styles.chevronWrap, isOpen && styles.chevronWrapOpen]}>
          <IconSymbol
            name="chevron.right"
            size={18}
            weight="medium"
            color={LIME}
            style={{ transform: [{ rotate: isOpen ? "90deg" : "0deg" }] }}
          />
        </View>

        <ThemedText type="defaultSemiBold" style={styles.title}>
          {title}
        </ThemedText>

        <View style={styles.spacer} />

        {/* indicador sutil */}
        <View style={[styles.dot, isOpen && styles.dotOpen]} />
      </TouchableOpacity>

      {isOpen && <ThemedView style={styles.content}>{children}</ThemedView>}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.16)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 3,
  },

  heading: {
    backgroundColor: BG,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(234,242,230,0.10)",
  },

  chevronWrap: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(182,255,0,0.06)",
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.18)",
  },
  chevronWrapOpen: {
    backgroundColor: "rgba(182,255,0,0.10)",
    borderColor: "rgba(182,255,0,0.28)",
  },

  title: {
    color: TEXT,
    fontSize: 14,
    fontWeight: "900",
  },

  spacer: { flex: 1 },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(234,242,230,0.25)",
  },
  dotOpen: {
    backgroundColor: LIME,
  },

  content: {
    padding: 12,
    backgroundColor: CARD,
  },
});
