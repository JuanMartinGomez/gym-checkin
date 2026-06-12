import { router } from "expo-router";
import {
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function Welcome() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.logoWrapper}>
          <Image
            source={require("../../assets/images/tony-gym.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.title}>Bienvenido</Text>
        <Text style={styles.subtitle}>
          Gestioná alumnos y seguí el progreso
        </Text>
        <Pressable
          onPress={() => router.push("/(auth)/Login")}
          style={({ pressed }) => [
            styles.primaryBtn,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.primaryText}>Iniciar sesión</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push("/(auth)/Register")}
          style={({ pressed }) => [
            styles.secondaryBtn,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.secondaryText}>Registrarme</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const LIME = "#B6FF00";
const BG = "#0B0F0A";
const CARD = "#0F1510";
const TEXT = "#EAF2E6";
const MUTED = "#A5B0A0";

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: BG,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },

  logoWrapper: {
    alignSelf: "center",
    backgroundColor: CARD,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.25)",
    marginBottom: 24,
  },
  logo: {
    width: 160,
    height: 160,
  },

  title: {
    fontSize: 28,
    fontWeight: "800",
    color: TEXT,
    textAlign: "center",
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: MUTED,
    textAlign: "center",
    marginBottom: 28,
  },

  primaryBtn: {
    height: 52,
    borderRadius: 14,
    backgroundColor: LIME,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  primaryText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#071004",
  },

  secondaryBtn: {
    height: 52,
    borderRadius: 14,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: {
    fontSize: 16,
    fontWeight: "700",
    color: TEXT,
  },

  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
});
