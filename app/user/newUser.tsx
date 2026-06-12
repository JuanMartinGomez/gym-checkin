import ParallaxScrollView from "@/components/parallax-scroll-view";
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
} from "react-native";

export default function NewUserForm() {
  const router = useRouter();
  const userRef = doc(collection(db, "users"));
  const userId = userRef.id;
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
        "Necesitamos acceso a la cámara para tomar fotos"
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

  const uploadPhoto = async (userId: string) => {
    if (!photoUri) return null;

    const response = await fetch(photoUri);
    const blob = await response.blob();
    const storageRef = ref(storage, `users/${userId}.jpg`);
    await uploadBytes(storageRef, blob);
    const url = await getDownloadURL(storageRef);
    return url;
  };

  const handleSubmit = async () => {
    if (!name || !phone || !emergencyNumber) {
      Alert.alert("Error", "Por favor completa todos los campos");
      return;
    }

    setLoading(true);

    try {
      // Generar referencia y ID automático para el nuevo usuario
      const userRef = doc(collection(db, "users"));
      const userId = userRef.id;

      // Subir foto si existe
      let uploadedPhotoUrl: string | undefined = undefined;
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
        photoUri: uploadedPhotoUrl || null,
      };

      await saveUser(newUser);

      Alert.alert("Éxito", "Usuario creado correctamente");

      setName("");
      setPhone("");
      setEmergencyNumber("");
      setPhotoUri(null);
      router.replace("/users");
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo crear el usuario");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#A1CEDC", dark: "#1D3D47" }}
      headerImage={
        <Image
          source={require("@/assets/images/partial-react-logo.png")}
          style={styles.reactLogo}
        />
      }
    >
      <ThemedView style={styles.formContainer}>
        <ThemedText type="title">Registro de Usuario</ThemedText>

        <ThemedView style={styles.fieldContainer}>
          <ThemedText>Nombre</ThemedText>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Ingresa tu nombre"
          />
        </ThemedView>

        <ThemedView style={styles.fieldContainer}>
          <ThemedText>Teléfono</ThemedText>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="Ingresa tu teléfono"
          />
        </ThemedView>

        <ThemedView style={styles.fieldContainer}>
          <ThemedText>Número de emergencia</ThemedText>
          <TextInput
            style={styles.input}
            value={emergencyNumber}
            onChangeText={setEmergencyNumber}
            keyboardType="phone-pad"
            placeholder="Número de emergencia"
          />
        </ThemedView>

        <ThemedView style={styles.fieldContainer}>
          <TouchableOpacity style={styles.button} onPress={pickPhoto}>
            <ThemedText style={{ color: "#fff" }}>Tomar foto</ThemedText>
          </TouchableOpacity>
          {photoUri && (
            <Image source={{ uri: photoUri }} style={styles.photo} />
          )}
        </ThemedView>

        <TouchableOpacity
          style={[styles.button, styles.submitButton]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <ThemedText style={{ color: "#fff" }}>Enviar</ThemedText>
          )}
        </TouchableOpacity>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: "absolute",
  },
  formContainer: {
    padding: 16,
    gap: 16,
    marginBottom: 16,
  },
  fieldContainer: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  submitButton: {
    marginTop: 16,
  },
  photo: {
    marginTop: 12,
    width: 200,
    height: 200,
    borderRadius: 8,
  },
});
