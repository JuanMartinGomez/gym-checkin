import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { TonyAlert } from "@/components/ui/TonyAlert";
import { auth, db } from "@/config/firebaseConfig";
import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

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
};

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const [alertState, setAlertState] = useState<AlertState>({
    visible: false,
    type: "info",
    title: "",
    message: "",
    confirmText: "Cerrar",
  });

  const router = useRouter();

  const showAlert = (payload: Omit<AlertState, "visible">) => {
    setAlertState({ visible: true, ...payload });
  };

  const closeAlert = () => {
    setAlertState((prev) => ({ ...prev, visible: false }));
  };

  const handleRegister = async (
    email: string,
    password: string,
    name: string,
  ) => {
    try {
      if (!name.trim() || !email.trim() || !password.trim()) {
        showAlert({
          type: "warning",
          title: "Faltan datos",
          message: "Completá todos los campos para crear la cuenta.",
          confirmText: "Entendido",
        });
        return;
      }

      setLoading(true);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      const uid = userCredential.user.uid;

      await setDoc(doc(db, "users", uid), {
        name: name.trim(),
        email: email.trim(),
        createdAt: Date.now(),
        role: "alumno",
      });

      router.replace("/(tabs)");
    } catch (error: unknown) {
      console.error("REGISTER ERROR:", error);

      const msg =
        error instanceof Error ? error.message : "Ocurrió un error inesperado";

      showAlert({
        type: "error",
        title: "No se pudo registrar",
        message: msg,
        confirmText: "Cerrar",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.screen}>
      {/* Glows */}
      <View style={styles.glowA} />
      <View style={styles.glowB} />

      <View style={styles.card}>
        <ThemedText type="title" style={styles.title}>
          Crear cuenta
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Registrate para empezar a usar Tony Gym
        </ThemedText>

        <TextInput
          style={styles.input}
          placeholder="Nombre completo"
          placeholderTextColor={MUTED}
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={styles.input}
          placeholder="Correo electrónico"
          placeholderTextColor={MUTED}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          placeholderTextColor={MUTED}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.primaryBtn, loading && styles.disabled]}
          onPress={() => handleRegister(email, password, name)}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#071004" />
          ) : (
            <ThemedText style={styles.primaryText}>Registrarse</ThemedText>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/(auth)/Login")}
          activeOpacity={0.85}
          style={styles.ghostBtn}
        >
          <ThemedText style={styles.ghostText}>
            ¿Ya tenés cuenta? Iniciá sesión
          </ThemedText>
        </TouchableOpacity>
      </View>

      <TonyAlert
        visible={alertState.visible}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
        confirmText={alertState.confirmText ?? "Cerrar"}
        onConfirm={closeAlert}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BG,
    padding: 16,
    justifyContent: "center",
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

  card: {
    backgroundColor: CARD,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.16)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 3,
    gap: 12,
  },

  title: {
    color: TEXT,
    textAlign: "center",
    fontWeight: "900",
  },
  subtitle: {
    color: MUTED,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 6,
    fontWeight: "700",
    fontSize: 12,
  },

  input: {
    height: 46,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(234,242,230,0.12)",
    color: TEXT,
  },

  primaryBtn: {
    height: 52,
    borderRadius: 14,
    backgroundColor: LIME,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  primaryText: {
    color: "#071004",
    fontSize: 16,
    fontWeight: "900",
  },

  ghostBtn: {
    height: 48,
    borderRadius: 14,
    backgroundColor: "rgba(234,242,230,0.06)",
    borderWidth: 1,
    borderColor: "rgba(234,242,230,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  ghostText: {
    color: "rgba(234,242,230,0.85)",
    fontWeight: "900",
    fontSize: 13,
  },

  disabled: {
    opacity: 0.65,
  },
});
