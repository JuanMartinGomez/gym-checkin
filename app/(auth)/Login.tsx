import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { auth } from "@/config/firebaseConfig";
import { useRouter } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, TextInput, View } from "react-native";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password)
      return Alert.alert("Error", "Completa todos los campos");

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.replace("/"); // pantalla principal
    } catch (error: any) {
      Alert.alert("Error", error?.message ?? "No se pudo iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.glowA} />
      <View style={styles.glowB} />

      <View style={styles.card}>
        <ThemedText type="title" style={styles.title}>
          Iniciar sesión
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Entrá con tu correo y contraseña
        </ThemedText>

        <TextInput
          style={styles.input}
          placeholder="Correo electrónico"
          placeholderTextColor={MUTED}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          placeholderTextColor={MUTED}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />

        <Pressable
          style={({ pressed }) => [
            styles.primaryBtn,
            (pressed || loading) && styles.pressed,
            loading && styles.disabled,
          ]}
          onPress={handleLogin}
          disabled={loading}
        >
          <ThemedText style={styles.primaryText}>
            {loading ? "Ingresando..." : "Ingresar"}
          </ThemedText>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.secondaryBtn,
            pressed && styles.pressed,
          ]}
          onPress={() => router.push("/(auth)/Register")}
          disabled={loading}
        >
          <ThemedText style={styles.secondaryText}>
            ¿No tenés cuenta? Registrate
          </ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const LIME = "#B6FF00";
const BG = "#0B0F0A";
const CARD = "#0F1510";
const TEXT = "#EAF2E6";
const MUTED = "#A5B0A0";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: BG,
  },

  glowA: {
    position: "absolute",
    width: 420,
    height: 420,
    borderRadius: 999,
    backgroundColor: LIME,
    opacity: 0.1,
    top: -120,
    left: -220,
  },
  glowB: {
    position: "absolute",
    width: 520,
    height: 520,
    borderRadius: 999,
    backgroundColor: LIME,
    opacity: 0.08,
    bottom: -240,
    right: -260,
  },

  card: {
    backgroundColor: CARD,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.18)",
  },

  title: {
    color: TEXT,
    textAlign: "center",
    fontWeight: "900",
  },
  subtitle: {
    color: MUTED,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 16,
  },

  input: {
    height: 50,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(234,242,230,0.12)",
    color: TEXT,
    marginBottom: 12,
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

  secondaryBtn: {
    height: 52,
    borderRadius: 14,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  secondaryText: {
    color: TEXT,
    fontSize: 14,
    fontWeight: "800",
  },

  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    opacity: 0.65,
  },
});
