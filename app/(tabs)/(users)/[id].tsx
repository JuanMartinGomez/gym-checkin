import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import {
  deleteUserById,
  getUserById,
  updateUserClassesPayment,
  updateUserMonthlyPayment,
} from "@/services/userService";

interface UserData {
  id: string;
  name: string;
  phone: string;
  emergencyNumber: string;
  photoUri?: string | null;

  paymentType?: "monthly" | "classes" | null;
  paymentMethod?: "cash" | "transfer" | null;

  subscriptionStart?: any | null; // Timestamp
  subscriptionEnd?: any | null; // Timestamp

  classesTotal?: number | null;
  classesRemaining?: number | null;

  classesComment?: string; // lo usamos como "observación" del pago
}

const LIME = "#B6FF00";
const BG = "#0B0F0A";
const CARD = "#0F1510";
const TEXTC = "#EAF2E6";
const MUTED = "#A5B0A0";

function formatDateFromTs(ts: any) {
  try {
    const d =
      ts?.toDate?.() instanceof Date
        ? ts.toDate()
        : typeof ts === "number"
          ? new Date(ts)
          : null;
    if (!d) return null;
    return d.toLocaleDateString();
  } catch {
    return null;
  }
}

export default function UserDetailScreen() {
  const params = useLocalSearchParams();
  const navigation = useNavigation();
  const { id } = params as { id: string };

  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  const [paymentType, setPaymentType] = useState<"monthly" | "classes">(
    "monthly",
  );
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "transfer">(
    "cash",
  );

  const [monthsToPay, setMonthsToPay] = useState("1");
  const [classesToPay, setClassesToPay] = useState("");
  const [paymentNote, setPaymentNote] = useState("");
  const [savingPayment, setSavingPayment] = useState(false);

  const fetchUser = async () => {
    setLoading(true);
    const fetchedUser = await getUserById(id);
    setUser(fetchedUser);
    setLoading(false);

    // Preselecciones útiles
    if (fetchedUser?.paymentType) setPaymentType(fetchedUser.paymentType);
    if (fetchedUser?.paymentMethod) setPaymentMethod(fetchedUser.paymentMethod);
  };

  useEffect(() => {
    if (id) fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    navigation.setOptions({
      title: user?.name || "Usuario",
    });
  }, [user, navigation]);

  const paymentLabel = useMemo(() => {
    if (!user) return "";

    if (user.paymentType === "monthly") {
      const end = formatDateFromTs(user.subscriptionEnd);
      return end ? `✅ Mensual (vence el ${end})` : "✅ Mensual";
    }

    if (user.paymentType === "classes") {
      const rem = user.classesRemaining ?? 0;
      const tot = user.classesTotal ?? 0;
      return tot ? `✅ Clases (${rem}/${tot})` : "✅ Clases";
    }

    return "❌ Sin pago registrado";
  }, [user]);

  const openWhatsApp = (phone?: string | null) => {
    if (!phone) {
      Alert.alert("Error", "No hay número disponible");
      return;
    }

    const cleanPhone = phone.replace(/[^\d]/g, "");
    const fullPhone = cleanPhone.startsWith("54")
      ? cleanPhone
      : `54${cleanPhone}`;
    const url = `https://wa.me/${fullPhone}`;

    Linking.openURL(url).catch(() =>
      Alert.alert("Error", "No se pudo abrir WhatsApp"),
    );
  };

  const handleConfirmPayment = async () => {
    if (!user) return;

    try {
      setSavingPayment(true);

      if (paymentType === "monthly") {
        const months = Math.max(1, parseInt(monthsToPay, 10) || 1);

        // Mensual con extensión inteligente (lo implementaste en userService)
        await updateUserMonthlyPayment(
          user.id,
          months,
          paymentMethod,
          paymentNote,
        );

        // Si querés guardar observación también para mensual,
        // lo más prolijo es extender updateUserMonthlyPayment para recibir note.
        // Por ahora lo guardamos con un update simple usando updateUserClassesPayment? NO.
        // Mejor: guardarlo localmente en el doc usando updateUserClassesPayment no aplica.
        // Solución simple: guardamos note en userService (te dejo el patch al final).
      } else {
        const classesNumber = parseInt(classesToPay, 10);
        if (Number.isNaN(classesNumber) || classesNumber <= 0) {
          Alert.alert("Error", "Ingresá una cantidad válida de clases");
          return;
        }

        await updateUserClassesPayment(
          user.id,
          classesNumber,
          paymentMethod,
          paymentNote,
        );
      }

      // Refrescamos desde Firestore para ver vencimiento/clases reales
      await fetchUser();

      // Limpiar inputs
      setMonthsToPay("1");
      setClassesToPay("");
      setPaymentNote("");

      Alert.alert("Cobro registrado", "Se guardó el pago correctamente ✅");
    } catch (e) {
      Alert.alert("Error", "No se pudo registrar el cobro");
    } finally {
      setSavingPayment(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!user) return;

    Alert.alert(
      "Confirmar eliminación",
      `¿Seguro querés eliminar a ${user.name}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteUserById(user.id);
              Alert.alert("Usuario eliminado");
              // @ts-ignore
              navigation.goBack();
            } catch (error: any) {
              Alert.alert("Error", error?.message ?? "No se pudo eliminar");
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <View style={styles.glowA} />
        <View style={styles.glowB} />
        <ActivityIndicator size="large" color={LIME} />
        <ThemedText style={styles.loadingText}>Cargando usuario...</ThemedText>
      </ThemedView>
    );
  }

  if (!user) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <View style={styles.glowA} />
        <View style={styles.glowB} />
        <ThemedText style={{ color: TEXTC }}>
          No se encontró el usuario.
        </ThemedText>
      </ThemedView>
    );
  }

  const monthlyEnd = formatDateFromTs(user.subscriptionEnd);

  return (
    <ThemedView style={styles.screen}>
      <View style={styles.glowA} />
      <View style={styles.glowB} />

      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.headerCard}>
          <View style={{ flex: 1 }}>
            <ThemedText type="title" style={styles.title}>
              {user.name}
            </ThemedText>
            <ThemedText style={styles.subTitle}>Detalle del alumno</ThemedText>

            <View style={styles.statusRow}>
              <View
                style={[
                  styles.chip,
                  user.paymentType ? styles.chipOk : styles.chipDanger,
                ]}
              >
                <ThemedText style={styles.chipText}>
                  {user.paymentType ? "Pago OK" : "Sin pago"}
                </ThemedText>
              </View>

              {user.paymentType === "monthly" && monthlyEnd ? (
                <View style={[styles.chip, styles.chipNeutral]}>
                  <ThemedText style={styles.chipTextNeutral}>
                    Vence {monthlyEnd}
                  </ThemedText>
                </View>
              ) : null}

              {user.paymentType === "classes" ? (
                <View style={[styles.chip, styles.chipNeutral]}>
                  <ThemedText style={styles.chipTextNeutral}>
                    {user.classesRemaining ?? 0}/{user.classesTotal ?? 0}
                  </ThemedText>
                </View>
              ) : null}
            </View>
          </View>

          {/* Foto */}
          <View style={styles.avatar}>
            {user.photoUri ? (
              <Image source={{ uri: user.photoUri }} style={styles.avatarImg} />
            ) : (
              <ThemedText style={styles.avatarText}>Sin foto</ThemedText>
            )}
          </View>
        </View>

        {/* Info */}
        <View style={styles.card}>
          <ThemedText style={styles.label}>Teléfono</ThemedText>

          <View style={styles.rowBetween}>
            <ThemedText style={styles.value}>{user.phone}</ThemedText>

            <TouchableOpacity
              style={styles.whatsappBtn}
              onPress={() => openWhatsApp(user.phone)}
              activeOpacity={0.85}
            >
              <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <ThemedText style={styles.label}>Emergencia</ThemedText>

          <View style={styles.rowBetween}>
            <ThemedText style={styles.value}>{user.emergencyNumber}</ThemedText>

            <TouchableOpacity
              style={[styles.whatsappBtn, styles.whatsappEmergency]}
              onPress={() => openWhatsApp(user.emergencyNumber)}
              activeOpacity={0.85}
            >
              <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <ThemedText style={styles.label}>Estado de pago</ThemedText>
          <ThemedText style={styles.valueMuted}>{paymentLabel}</ThemedText>

          {user.classesComment ? (
            <>
              <View style={styles.divider} />
              <ThemedText style={styles.label}>Observación</ThemedText>
              <ThemedText style={styles.valueMuted}>
                {user.classesComment}
              </ThemedText>
            </>
          ) : null}
        </View>

        {/* Selector de tipo de pago */}
        <View style={styles.segment}>
          <TouchableOpacity
            onPress={() => setPaymentType("monthly")}
            activeOpacity={0.85}
            style={[
              styles.segmentBtn,
              paymentType === "monthly" && styles.segmentBtnActive,
            ]}
          >
            <ThemedText
              style={[
                styles.segmentText,
                paymentType === "monthly" && styles.segmentTextActive,
              ]}
            >
              Mensual
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setPaymentType("classes")}
            activeOpacity={0.85}
            style={[
              styles.segmentBtn,
              paymentType === "classes" && styles.segmentBtnActive,
            ]}
          >
            <ThemedText
              style={[
                styles.segmentText,
                paymentType === "classes" && styles.segmentTextActive,
              ]}
            >
              Clases
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Registrar cobro */}
        <View style={styles.card}>
          <ThemedText style={styles.cardTitle}>Registrar cobro</ThemedText>

          {/* Método */}
          <ThemedText style={styles.label}>Método</ThemedText>
          <View style={styles.segment}>
            <TouchableOpacity
              onPress={() => setPaymentMethod("cash")}
              activeOpacity={0.85}
              style={[
                styles.segmentBtn,
                paymentMethod === "cash" && styles.segmentBtnActive,
              ]}
            >
              <ThemedText
                style={[
                  styles.segmentText,
                  paymentMethod === "cash" && styles.segmentTextActive,
                ]}
              >
                Efectivo
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setPaymentMethod("transfer")}
              activeOpacity={0.85}
              style={[
                styles.segmentBtn,
                paymentMethod === "transfer" && styles.segmentBtnActive,
              ]}
            >
              <ThemedText
                style={[
                  styles.segmentText,
                  paymentMethod === "transfer" && styles.segmentTextActive,
                ]}
              >
                Transferencia
              </ThemedText>
            </TouchableOpacity>
          </View>

          {/* Inputs por tipo */}
          {paymentType === "monthly" ? (
            <>
              <ThemedText style={styles.label}>Meses</ThemedText>
              <TextInput
                style={styles.input}
                value={monthsToPay}
                onChangeText={setMonthsToPay}
                keyboardType="numeric"
                placeholder="Ej: 1"
                placeholderTextColor={MUTED}
              />
            </>
          ) : (
            <>
              <ThemedText style={styles.label}>Cantidad de clases</ThemedText>
              <TextInput
                style={styles.input}
                value={classesToPay}
                onChangeText={setClassesToPay}
                keyboardType="numeric"
                placeholder="Ej: 8"
                placeholderTextColor={MUTED}
              />
            </>
          )}

          {/* Observación */}
          <ThemedText style={styles.label}>Observación (opcional)</ThemedText>
          <TextInput
            style={[styles.input, styles.inputMultiline]}
            value={paymentNote}
            onChangeText={setPaymentNote}
            placeholder="Ej: promo / pagó por adelantado / etc"
            placeholderTextColor={MUTED}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />

          {/* Confirmar */}
          <TouchableOpacity
            style={[styles.primaryBtn, savingPayment && styles.disabled]}
            onPress={handleConfirmPayment}
            activeOpacity={0.85}
            disabled={savingPayment}
          >
            {savingPayment ? (
              <ActivityIndicator color="#071004" />
            ) : (
              <ThemedText style={styles.primaryText}>
                Confirmar cobro
              </ThemedText>
            )}
          </TouchableOpacity>
        </View>

        {/* Eliminar */}
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDeleteUser}
          activeOpacity={0.85}
        >
          <ThemedText style={styles.deleteText}>Eliminar usuario</ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG },

  glowA: {
    position: "absolute",
    width: 420,
    height: 420,
    borderRadius: 999,
    backgroundColor: LIME,
    opacity: 0.08,
    top: -160,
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

  container: { padding: 16, gap: 12, paddingBottom: 28 },

  headerCard: {
    backgroundColor: CARD,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.16)",
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },

  title: { color: TEXTC, fontWeight: "900" },
  subTitle: {
    marginTop: 2,
    color: MUTED,
    fontWeight: "700",
    fontSize: 12,
  },

  statusRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
    flexWrap: "wrap",
  },

  avatar: {
    width: 92,
    height: 92,
    borderRadius: 18,
    backgroundColor: "rgba(234,242,230,0.04)",
    borderWidth: 1,
    borderColor: "rgba(234,242,230,0.12)",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImg: { width: "100%", height: "100%" },
  avatarText: { color: MUTED, fontWeight: "800", fontSize: 12 },

  card: {
    backgroundColor: CARD,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.16)",
    gap: 8,
  },

  cardTitle: { color: TEXTC, fontWeight: "900", marginBottom: 6 },

  label: { color: "rgba(234,242,230,0.85)", fontWeight: "800", fontSize: 12 },
  value: { color: TEXTC, fontWeight: "800", fontSize: 14 },
  valueMuted: { color: MUTED, fontWeight: "700", fontSize: 13 },

  divider: {
    height: 1,
    backgroundColor: "rgba(234,242,230,0.10)",
    marginVertical: 8,
  },

  input: {
    minHeight: 46,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(234,242,230,0.12)",
    color: TEXTC,
  },
  inputMultiline: {
    minHeight: 88,
  },

  // segmented controls
  segment: { flexDirection: "row", gap: 10 },
  segmentBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: "rgba(234,242,230,0.06)",
    borderWidth: 1,
    borderColor: "rgba(234,242,230,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  segmentBtnActive: {
    backgroundColor: "rgba(182,255,0,0.12)",
    borderColor: "rgba(182,255,0,0.35)",
  },
  segmentText: { color: "rgba(234,242,230,0.85)", fontWeight: "900" },
  segmentTextActive: { color: LIME },

  // chips
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: "900", color: TEXTC },
  chipTextNeutral: {
    fontSize: 12,
    fontWeight: "900",
    color: "rgba(234,242,230,0.85)",
  },
  chipOk: {
    backgroundColor: "rgba(182,255,0,0.10)",
    borderColor: "rgba(182,255,0,0.35)",
  },
  chipDanger: {
    backgroundColor: "rgba(255, 59, 48, 0.10)",
    borderColor: "rgba(255, 59, 48, 0.35)",
  },
  chipNeutral: {
    backgroundColor: "rgba(234,242,230,0.06)",
    borderColor: "rgba(234,242,230,0.16)",
  },

  primaryBtn: {
    height: 52,
    borderRadius: 14,
    backgroundColor: LIME,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  primaryText: { color: "#071004", fontSize: 16, fontWeight: "900" },

  deleteButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: "rgba(255, 59, 48, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(255, 59, 48, 0.35)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  deleteText: { color: "#FF3B30", fontWeight: "900", fontSize: 14 },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: BG,
    gap: 10,
  },
  loadingText: { color: MUTED },

  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  whatsappBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(37, 211, 102, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(37, 211, 102, 0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  whatsappEmergency: { backgroundColor: "rgba(37, 211, 102, 0.14)" },

  disabled: { opacity: 0.65 },
});
