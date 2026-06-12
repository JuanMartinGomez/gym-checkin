import { ThemedText } from "@/components/themed-text";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Modal, StyleSheet, TouchableOpacity, View } from "react-native";

const LIME = "#B6FF00";
const CARD = "#0F1510";
const TEXT = "#EAF2E6";

type AlertType = "success" | "error" | "warning" | "info";

interface TonyAlertProps {
  visible: boolean;
  title?: string;
  message?: string;
  type?: AlertType;

  confirmText?: string;
  cancelText?: string;

  onConfirm?: () => void;
  onCancel?: () => void;

  children?: React.ReactNode; // 👈 contenido custom
}

export function TonyAlert({
  visible,
  title,
  message,
  type = "info",
  confirmText = "Aceptar",
  cancelText,
  onConfirm,
  onCancel,
  children,
}: TonyAlertProps) {
  const typeConfig = {
    success: { color: LIME, icon: "checkmark-circle" },
    error: { color: "#FF3B30", icon: "close-circle" },
    warning: { color: "#FF9500", icon: "alert-circle" },
    info: { color: "#5AC8FA", icon: "information-circle" },
  }[type];

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={[styles.card, { borderColor: typeConfig.color }]}>
          <Ionicons
            name={typeConfig.icon as any}
            size={36}
            color={typeConfig.color}
            style={{ marginBottom: 10 }}
          />

          {title && <ThemedText style={styles.title}>{title}</ThemedText>}

          {message && <ThemedText style={styles.message}>{message}</ThemedText>}

          {children}

          <View style={styles.actions}>
            {cancelText && (
              <TouchableOpacity style={styles.ghostBtn} onPress={onCancel}>
                <ThemedText style={styles.ghostText}>{cancelText}</ThemedText>
              </TouchableOpacity>
            )}

            {confirmText && (
              <TouchableOpacity
                style={[
                  styles.primaryBtn,
                  { backgroundColor: typeConfig.color },
                ]}
                onPress={onConfirm}
              >
                <ThemedText style={styles.primaryText}>
                  {confirmText}
                </ThemedText>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  card: {
    width: "100%",
    backgroundColor: CARD,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    alignItems: "center",
  },

  title: {
    color: TEXT,
    fontSize: 18,
    fontWeight: "900",
    textAlign: "center",
  },

  message: {
    color: "rgba(234,242,230,0.75)",
    textAlign: "center",
    marginTop: 6,
  },

  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
    width: "100%",
  },

  primaryBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  primaryText: {
    color: "#071004",
    fontWeight: "900",
  },

  ghostBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(234,242,230,0.20)",
    alignItems: "center",
    justifyContent: "center",
  },

  ghostText: {
    color: "rgba(234,242,230,0.85)",
    fontWeight: "900",
  },
});
