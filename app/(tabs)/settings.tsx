import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import React, { useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { TonyAlert } from "@/components/ui/TonyAlert";
import { auth } from "@/config/firebaseConfig";
import { Ionicons } from "@expo/vector-icons";

const LIME = "#B6FF00";
const BG = "#0B0F0A";
const CARD = "#0F1510";
const TEXT = "#EAF2E6";
const MUTED = "#A5B0A0";

type AlertType = "success" | "error" | "warning" | "info";
type AlertState = {
  visible: boolean;
  type: AlertType;
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
};

export default function SettingsScreen() {
  const router = useRouter();
  const user = auth.currentUser;

  const [alertState, setAlertState] = useState<AlertState>({
    visible: false,
    type: "info",
    title: "",
    message: "",
    confirmText: "OK",
  });

  const showAlert = (payload: Omit<AlertState, "visible">) => {
    setAlertState({ visible: true, ...payload });
  };
  const closeAlert = () => setAlertState((p) => ({ ...p, visible: false }));

  const handleLogout = () => {
    showAlert({
      type: "warning",
      title: "Cerrar sesión",
      message: "¿Seguro querés cerrar sesión?",
      confirmText: "Cerrar sesión",
      cancelText: "Cancelar",
      onConfirm: async () => {
        closeAlert();
        try {
          await signOut(auth);
          router.replace("/(auth)/welcome");
        } catch (e: any) {
          showAlert({
            type: "error",
            title: "Error",
            message: e?.message ?? "No se pudo cerrar sesión",
            confirmText: "Cerrar",
            onConfirm: closeAlert,
          });
        }
      },
      onCancel: closeAlert,
    });
  };

  return (
    <ThemedView style={styles.screen}>
      {/* Glows */}
      <View style={styles.glowA} />
      <View style={styles.glowB} />

      <View style={styles.container}>
        <ThemedText style={styles.title}>Ajustes</ThemedText>
        <ThemedText style={styles.subtitle}>
          Configuración general de la app
        </ThemedText>

        {/* Card: Perfil */}
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconWrap}>
              <Ionicons name="person" size={18} color={LIME} />
            </View>
            <View style={{ flex: 1 }}>
              <ThemedText style={styles.cardTitle}>Sesión</ThemedText>
              <ThemedText style={styles.cardText}>
                {user?.email ?? "Sin email"}
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Card: Próximamente */}
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconWrap}>
              <Ionicons name="sparkles" size={18} color={LIME} />
            </View>
            <View style={{ flex: 1 }}>
              <ThemedText style={styles.cardTitle}>Próximamente</ThemedText>
              <ThemedText style={styles.cardText}>
                Notificaciones, exportación, datos del gym…
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.9}
        >
          <Ionicons name="log-out-outline" size={18} color="#071004" />
          <ThemedText style={styles.logoutText}>Cerrar sesión</ThemedText>
        </TouchableOpacity>
      </View>

      <TonyAlert
        visible={alertState.visible}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
        confirmText={alertState.confirmText}
        cancelText={alertState.cancelText}
        onConfirm={alertState.onConfirm ?? closeAlert}
        onCancel={alertState.onCancel ?? closeAlert}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BG,
    padding: 16,
  },

  glowA: {
    position: "absolute",
    width: 420,
    height: 420,
    borderRadius: 999,
    backgroundColor: LIME,
    opacity: 0.08,
    top: -180,
    left: -240,
  },
  glowB: {
    position: "absolute",
    width: 520,
    height: 520,
    borderRadius: 999,
    backgroundColor: LIME,
    opacity: 0.06,
    bottom: -260,
    right: -280,
  },

  container: {
    flex: 1,
    paddingTop: 50,
    gap: 12,
  },

  title: {
    color: TEXT,
    textAlign: "center",
    fontWeight: "900",
    fontSize: 22,
  },
  subtitle: {
    color: MUTED,
    textAlign: "center",
    fontWeight: "700",
    fontSize: 12,
    marginBottom: 8,
  },

  card: {
    backgroundColor: CARD,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.16)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 3,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(182,255,0,0.08)",
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },

  cardTitle: {
    color: TEXT,
    fontWeight: "900",
    fontSize: 14,
  },
  cardText: {
    color: "rgba(234,242,230,0.72)",
    fontWeight: "700",
    fontSize: 12,
    marginTop: 2,
  },

  logoutBtn: {
    marginTop: 10,
    height: 52,
    borderRadius: 14,
    backgroundColor: LIME,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.22)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 4,
  },
  logoutText: {
    color: "#071004",
    fontWeight: "900",
    fontSize: 14,
  },
});
