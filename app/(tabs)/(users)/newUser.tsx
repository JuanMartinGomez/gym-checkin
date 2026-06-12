import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { db } from "@/config/firebaseConfig";
import { saveUser, UserData } from "@/services/userService";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { collection, doc } from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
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

export default function NewUserForm() {
  const router = useRouter();
  const storage = getStorage();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [emergencyNumber, setEmergencyNumber] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permiso denegado",
        "Necesitamos acceso a la cámara para tomar fotos",
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!name || !phone || !emergencyNumber) {
      Alert.alert("Error", "Por favor completa todos los campos");
      return;
    }

    setLoading(true);

    try {
      const userRef = doc(collection(db, "users"));
      const userId = userRef.id;

      let uploadedPhotoUrl: string | null = null;
      if (photoUri) {
        const response = await fetch(photoUri);
        const blob = await response.blob();
        const storageRef = ref(storage, `users/${userId}.jpg`);
        await uploadBytes(storageRef, blob);
        uploadedPhotoUrl = await getDownloadURL(storageRef);
      }

      const newUser: UserData = {
        id: userId,
        name,
        phone,
        emergencyNumber,
        photoUri: uploadedPhotoUrl ?? null,
      };

      await saveUser(newUser);

      Alert.alert("Éxito", "Usuario creado correctamente");

      setName("");
      setPhone("");
      setEmergencyNumber("");
      setPhotoUri(null);

      router.back();
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo crear el usuario");
    } finally {
      setLoading(false);
    }
  };
  const removePhoto = () => {
    Alert.alert("Quitar foto", "¿Querés continuar sin foto?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Quitar",
        style: "destructive",
        onPress: () => setPhotoUri(null),
      },
    ]);
  };
  return (
    <ThemedView style={styles.screen}>
      {/* Glows */}
      <View style={styles.glowA} />
      <View style={styles.glowB} />

      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoWrap}>
            <Image
              source={require("../../../assets/images/tony-gym.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View style={{ flex: 1 }}>
            <ThemedText style={styles.title}>Nuevo alumno</ThemedText>
            <ThemedText style={styles.subtitle}>
              Registrá datos y contacto de emergencia
            </ThemedText>
          </View>
        </View>

        {/* Form */}
        <View style={styles.field}>
          <ThemedText style={styles.label}>Nombre</ThemedText>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Ej: Juan Pérez"
            placeholderTextColor={MUTED}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.field, { flex: 1 }]}>
            <ThemedText style={styles.label}>Teléfono</ThemedText>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="Ej: 11 1234 5678"
              placeholderTextColor={MUTED}
            />
          </View>

          <View style={[styles.field, { flex: 1 }]}>
            <ThemedText style={styles.label}>Emergencia</ThemedText>
            <TextInput
              style={styles.input}
              value={emergencyNumber}
              onChangeText={setEmergencyNumber}
              keyboardType="phone-pad"
              placeholder="Contacto emergencia"
              placeholderTextColor={MUTED}
            />
          </View>
        </View>

        {/* Foto */}
        <View style={styles.photoSection}>
          <View style={{ flex: 1 }}>
            <ThemedText style={styles.label}>Foto (opcional)</ThemedText>
            <ThemedText style={styles.help}>
              Tomá una foto para identificar al alumno
            </ThemedText>

            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={pickPhoto}
              activeOpacity={0.85}
              disabled={loading}
            >
              <ThemedText style={styles.secondaryText}>
                {photoUri ? "Cambiar foto" : "Tomar foto"}
              </ThemedText>
            </TouchableOpacity>

            {photoUri && (
              <TouchableOpacity
                style={styles.removePhotoBtn}
                onPress={removePhoto}
                activeOpacity={0.85}
              >
                <ThemedText style={styles.removePhotoText}>
                  Quitar foto
                </ThemedText>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.preview}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.previewImg} />
            ) : (
              <ThemedText style={styles.previewText}>Sin foto</ThemedText>
            )}
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.ghostBtn}
            onPress={() => router.back()}
            activeOpacity={0.85}
            disabled={loading}
          >
            <ThemedText style={styles.ghostText}>Cancelar</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.primaryBtn, loading && styles.disabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#071004" />
            ) : (
              <ThemedText style={styles.primaryText}>Guardar</ThemedText>
            )}
          </TouchableOpacity>
        </View>
      </View>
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
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.16)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 3,
    gap: 12,
  },

  header: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(234,242,230,0.10)",
    marginBottom: 4,
  },

  logoWrap: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: "rgba(182,255,0,0.08)",
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 44,
    height: 44,
  },

  title: {
    color: TEXT,
    fontSize: 18,
    fontWeight: "900",
  },
  subtitle: {
    color: MUTED,
    marginTop: 2,
    fontSize: 12,
    fontWeight: "700",
  },

  field: { gap: 6 },
  label: {
    color: "rgba(234,242,230,0.85)",
    fontWeight: "800",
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

  row: {
    flexDirection: "row",
    gap: 10,
  },

  photoSection: {
    flexDirection: "row",
    gap: 12,
    alignItems: "stretch",
    marginTop: 4,
  },

  help: {
    color: MUTED,
    fontSize: 12,
    marginTop: 2,
    marginBottom: 10,
  },

  secondaryBtn: {
    height: 46,
    borderRadius: 14,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: {
    color: TEXT,
    fontWeight: "900",
  },

  preview: {
    width: 110,
    height: 110,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(234,242,230,0.12)",
    backgroundColor: "rgba(234,242,230,0.04)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  previewImg: {
    width: "100%",
    height: "100%",
  },
  previewText: {
    color: MUTED,
    fontWeight: "800",
  },

  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },

  ghostBtn: {
    flex: 1,
    height: 52,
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
  },

  primaryBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: LIME,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    color: "#071004",
    fontSize: 16,
    fontWeight: "900",
  },

  disabled: { opacity: 0.65 },
  removePhotoBtn: {
    marginTop: 8,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255, 59, 48, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 59, 48, 0.35)",
    alignItems: "center",
    justifyContent: "center",
  },

  removePhotoText: {
    color: "#FF3B30",
    fontWeight: "900",
    fontSize: 13,
  },
});
