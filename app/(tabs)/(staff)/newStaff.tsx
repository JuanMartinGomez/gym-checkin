import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { TonyAlert } from "@/components/ui/TonyAlert";
import { db } from "@/config/firebaseConfig";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Linking,
  ScrollView,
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
  onConfirm?: () => void;
};

function normalizeArToE164(phoneRaw: string) {
  // Convierte "11 1234-5678" -> "5491112345678"
  const digits = (phoneRaw ?? "").replace(/[^\d]/g, "");
  if (!digits) return "";

  // Si ya viene con 54...
  if (digits.startsWith("54")) return digits;

  // Si viene con 0 + area (011...), lo limpiamos
  const noLeading0 = digits.replace(/^0+/, "");

  // Si ya empieza con 9 (raro en AR) lo dejamos pero igual sumamos 54
  // Para BA: 11xxxx -> 54911xxxx
  // Para interior: xx... -> 549xx...
  return `54${noLeading0.startsWith("9") ? noLeading0 : `9${noLeading0}`}`;
}

export default function StaffForm() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = (params?.id as string) || "";

  const isEdit = useMemo(() => Boolean(id), [id]);

  const [nombre, setNombre] = useState("");
  const [especialidad, setEspecialidad] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);

  // ✅ Nuevo: modo edición con pill (nuevo => true / editar => false)
  const [isEditing, setIsEditing] = useState(!isEdit);

  const [alertState, setAlertState] = useState<AlertState>({
    visible: false,
    type: "info",
    title: "",
    message: "",
    confirmText: "Cerrar",
  });

  const showAlert = (payload: Omit<AlertState, "visible">) => {
    setAlertState({ visible: true, ...payload });
  };
  const closeAlert = () => setAlertState((p) => ({ ...p, visible: false }));

  // -------------------------
  // 🧠 Animación pill
  // -------------------------
  const pillAnim = useRef(new Animated.Value(isEditing ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(pillAnim, {
      toValue: isEditing ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false, // necesitamos interpolar colores
    }).start();
  }, [isEditing, pillAnim]);

  const pillScale = pillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.04],
  });

  const pillBg = pillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["rgba(234,242,230,0.06)", LIME],
  });

  const pillBorder = pillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["rgba(234,242,230,0.20)", LIME],
  });

  // -------------------------
  // 🔥 Cargar si es edición
  // -------------------------
  useEffect(() => {
    const load = async () => {
      if (!isEdit) return;

      setInitialLoading(true);
      try {
        const ref = doc(db, "staff", id);
        const snap = await getDoc(ref);

        if (!snap.exists()) {
          showAlert({
            type: "error",
            title: "No encontrado",
            message: "No se encontró el registro",
            confirmText: "Volver",
            onConfirm: () => router.back(),
          });
          return;
        }

        const d: any = snap.data();
        setNombre(d?.name ?? "");
        setEspecialidad(d?.especialidad ?? "");
        setPhone(d?.phone ?? "");
        setNotes(d?.notes ?? "");
      } catch (e: any) {
        showAlert({
          type: "error",
          title: "Error",
          message: e?.message ?? "No se pudo cargar el registro",
          confirmText: "Cerrar",
          onConfirm: closeAlert,
        });
      } finally {
        setInitialLoading(false);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit]);

  // -------------------------
  // ✅ WhatsApp
  // -------------------------
  const openWhatsApp = () => {
    const e164 = normalizeArToE164(phone);
    if (!e164) {
      showAlert({
        type: "warning",
        title: "Teléfono inválido",
        message: "Cargá un número válido para abrir WhatsApp",
        confirmText: "OK",
        onConfirm: closeAlert,
      });
      return;
    }

    // Podés prearmar mensaje si querés:
    // const msg = `Hola ${nombre}!`;
    // const url = `https://wa.me/${e164}?text=${encodeURIComponent(msg)}`;

    const url = `https://wa.me/${e164}`;
    Linking.openURL(url).catch(() =>
      showAlert({
        type: "error",
        title: "Error",
        message: "No se pudo abrir WhatsApp",
        confirmText: "Cerrar",
        onConfirm: closeAlert,
      }),
    );
  };

  // -------------------------
  // 💾 Guardar
  // -------------------------
  const handleSave = async () => {
    if (!nombre.trim()) {
      showAlert({
        type: "warning",
        title: "Faltan datos",
        message: "Debe ingresar un nombre",
        confirmText: "Entendido",
        onConfirm: closeAlert,
      });
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: nombre.trim(),
        especialidad: especialidad.trim(),
        phone: phone.trim(),
        notes: notes.trim(),
      };

      if (isEdit) {
        await updateDoc(doc(db, "staff", id), {
          ...payload,
          updatedAt: serverTimestamp(),
        });

        showAlert({
          type: "success",
          title: "Guardado",
          message: "Integrante actualizado correctamente",
          confirmText: "OK",
          onConfirm: () => {
            closeAlert();
            setIsEditing(false);
            router.back();
          },
        });
      } else {
        await addDoc(collection(db, "staff"), {
          ...payload,
          role: "teacher",
          createdAt: serverTimestamp(),
        });

        showAlert({
          type: "success",
          title: "Éxito",
          message: "Integrante agregado correctamente",
          confirmText: "OK",
          onConfirm: () => {
            closeAlert();
            router.back();
          },
        });
      }
    } catch (err: any) {
      console.error(err);
      showAlert({
        type: "error",
        title: "Error",
        message: err?.message ?? "No se pudo guardar el registro",
        confirmText: "Cerrar",
        onConfirm: closeAlert,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.screen}>
      <View style={styles.glowA} />
      <View style={styles.glowB} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <ThemedText style={styles.title}>
            {isEdit ? "Detalle de staff" : "Agregar staff"}
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            {isEdit
              ? "Activá edición para modificar datos"
              : "Cargá los datos para crear el registro"}
          </ThemedText>

          {/* ✅ Pill edición (solo tiene sentido cuando es edit) */}
          {isEdit && (
            <View style={styles.editRow}>
              <TouchableOpacity
                onPress={() => setIsEditing((v) => !v)}
                activeOpacity={0.9}
                disabled={loading || initialLoading}
              >
                <Animated.View
                  style={[
                    styles.pill,
                    {
                      transform: [{ scale: pillScale }],
                      backgroundColor: pillBg as any,
                      borderColor: pillBorder as any,
                    },
                  ]}
                >
                  <Ionicons
                    name={isEditing ? "pencil" : "lock-closed"}
                    size={16}
                    color={isEditing ? "#071004" : "rgba(234,242,230,0.85)"}
                  />
                  <ThemedText
                    style={[
                      styles.pillText,
                      isEditing && styles.pillTextActive,
                    ]}
                  >
                    {isEditing ? "Edición" : "Bloqueado"}
                  </ThemedText>
                </Animated.View>
              </TouchableOpacity>
            </View>
          )}

          {initialLoading ? (
            <View style={styles.center}>
              <ActivityIndicator color={LIME} />
              <ThemedText style={styles.loadingText}>Cargando...</ThemedText>
            </View>
          ) : (
            <>
              <ThemedText style={styles.label}>Nombre</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  !isEditing && isEdit && styles.inputDisabled,
                ]}
                placeholder="Nombre"
                placeholderTextColor={MUTED}
                value={nombre}
                onChangeText={setNombre}
                editable={!isEdit || isEditing}
              />

              <ThemedText style={styles.label}>Especialidad</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  !isEditing && isEdit && styles.inputDisabled,
                ]}
                placeholder="Zumba, Yoga..."
                placeholderTextColor={MUTED}
                value={especialidad}
                onChangeText={setEspecialidad}
                editable={!isEdit || isEditing}
              />

              <ThemedText style={styles.label}>Teléfono</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  !isEditing && isEdit && styles.inputDisabled,
                ]}
                placeholder="Ej: 11 1234 5678"
                placeholderTextColor={MUTED}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                editable={!isEdit || isEditing}
              />

              {/* ✅ Botón WhatsApp: visible si hay teléfono y NO estás editando */}
              {isEdit && !isEditing && phone.trim().length > 0 && (
                <TouchableOpacity
                  style={styles.whatsappBtn}
                  onPress={openWhatsApp}
                  activeOpacity={0.9}
                >
                  <Ionicons name="logo-whatsapp" size={20} color="#071004" />
                  <ThemedText style={styles.whatsappText}>WhatsApp</ThemedText>
                </TouchableOpacity>
              )}

              <ThemedText style={styles.label}>
                Notas / Observaciones
              </ThemedText>
              <TextInput
                style={[
                  styles.input,
                  styles.textArea,
                  !isEditing && isEdit && styles.inputDisabled,
                ]}
                placeholder="Ej: da clases martes y jueves..."
                placeholderTextColor={MUTED}
                value={notes}
                onChangeText={setNotes}
                multiline
                editable={!isEdit || isEditing}
              />

              {/* ✅ Acciones */}
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.ghostBtn}
                  onPress={() => router.back()}
                  activeOpacity={0.85}
                  disabled={loading}
                >
                  <ThemedText style={styles.ghostText}>Volver</ThemedText>
                </TouchableOpacity>

                {/* Guardar solo si: nuevo (siempre) o edit+isEditing */}
                {(!isEdit || isEditing) && (
                  <TouchableOpacity
                    style={[styles.primaryBtn, loading && styles.disabled]}
                    onPress={handleSave}
                    activeOpacity={0.85}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#071004" />
                    ) : (
                      <ThemedText style={styles.primaryText}>
                        {isEdit ? "Guardar" : "Crear"}
                      </ThemedText>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            </>
          )}
        </View>
      </ScrollView>

      <TonyAlert
        visible={alertState.visible}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
        confirmText={alertState.confirmText ?? "Cerrar"}
        onConfirm={alertState.onConfirm ?? closeAlert}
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

  scroll: {
    flexGrow: 1,
    justifyContent: "center",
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
    gap: 10,
  },

  title: {
    color: TEXT,
    textAlign: "center",
    fontWeight: "900",
    fontSize: 18,
  },
  subtitle: {
    color: MUTED,
    textAlign: "center",
    marginTop: 2,
    marginBottom: 10,
    fontWeight: "700",
    fontSize: 12,
  },

  editRow: {
    alignItems: "flex-end",
    marginBottom: 6,
  },

  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillText: {
    color: "rgba(234,242,230,0.85)",
    fontWeight: "900",
    fontSize: 12,
  },
  pillTextActive: {
    color: "#071004",
  },

  label: {
    color: "rgba(234,242,230,0.85)",
    fontWeight: "800",
    fontSize: 12,
    marginTop: 6,
  },

  input: {
    minHeight: 46,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(234,242,230,0.12)",
    color: TEXT,
  },
  inputDisabled: {
    opacity: 0.6,
  },

  textArea: {
    minHeight: 96,
    textAlignVertical: "top",
  },

  whatsappBtn: {
    marginTop: 10,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#25D366",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  whatsappText: {
    color: "#071004",
    fontWeight: "900",
  },

  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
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
    fontWeight: "900",
    fontSize: 14,
  },

  disabled: { opacity: 0.65 },

  center: {
    alignItems: "center",
    paddingVertical: 20,
    gap: 10,
  },
  loadingText: {
    color: MUTED,
    fontWeight: "700",
  },
});
