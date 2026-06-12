import { ThemedButton } from "@/components/themed-button";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { daysLeftFrom } from "@/app/helpers";
import { db } from "@/config/firebaseConfig";
import { UserData } from "@/services/userService";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

const normalizarTexto = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function getMonthlyStatusStyle(daysLeft: number) {
  if (daysLeft < 0) return styles.cardRed;
  if (daysLeft <= 7) return styles.cardYellow;
  return styles.cardGreen;
}

function getMonthlyChipStyle(daysLeft: number) {
  if (daysLeft < 0) return [styles.chip, styles.chipDanger];
  if (daysLeft <= 7) return [styles.chip, styles.chipWarn];
  return [styles.chip, styles.chipOk];
}

function isActive(activo: any): boolean {
  if (typeof activo === "boolean") return activo;
  if (typeof activo === "string") return activo.toLowerCase() === "true";
  return true;
}

export default function UsersScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [alumnos, setAlumnos] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const alumnosOrdenados = useMemo(() => {
    const copy = [...alumnos];

    copy.sort((a, b) => {
      const aType = a.paymentType ?? "classes";
      const bType = b.paymentType ?? "classes";

      if (aType !== bType) return aType === "monthly" ? -1 : 1;

      if (aType === "monthly") {
        const aDays = daysLeftFrom(a.subscriptionEnd);
        const bDays = daysLeftFrom(b.subscriptionEnd);

        if (aDays == null && bDays == null) return 0;
        if (aDays == null) return 1;
        if (bDays == null) return -1;

        return aDays - bDays;
      }

      const ar = a.classesRemaining ?? Number.POSITIVE_INFINITY;
      const br = b.classesRemaining ?? Number.POSITIVE_INFINITY;
      return ar - br;
    });

    return copy;
  }, [alumnos]);

  const fetchAlumnos = useCallback(async () => {
    try {
      const q = query(collection(db, "users"), orderBy("name"));
      const snapshot = await getDocs(q);
      const data: UserData[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<UserData, "id">),
      }));
      setAlumnos(data);
    } catch (error) {
      console.error("Error al obtener alumnos:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchAlumnos();
    }, [fetchAlumnos]),
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAlumnos();
  }, [fetchAlumnos]);

  const alumnosFiltrados = useMemo(() => {
    if (!busqueda.trim()) return alumnosOrdenados;
    const filtro = normalizarTexto(busqueda);
    return alumnosOrdenados.filter((a) =>
      normalizarTexto(a.name).includes(filtro),
    );
  }, [busqueda, alumnosOrdenados]);

  const renderAlumno = ({ item }: { item: UserData }) => {
    const isMonthly = item.paymentType === "monthly";
    const daysLeft = isMonthly ? daysLeftFrom(item.subscriptionEnd) : null;

    const statusStyle =
      isMonthly && daysLeft != null ? getMonthlyStatusStyle(daysLeft) : null;

    const active = isActive(item.activo);

    return (
      <ThemedButton
        style={[styles.card, statusStyle, !active && styles.inactivo]}
        onPress={() => router.push(`/${item.id}`)}
        lightColor={CARD}
        darkColor={CARD}
      >
        <View style={styles.cardInner}>
          <ThemedText style={styles.nombre} numberOfLines={1}>
            {item.name}
          </ThemedText>

          {isMonthly ? (
            <View style={styles.rowBetween}>
              <ThemedText style={styles.info} numberOfLines={1}>
                Mensual
              </ThemedText>

              {daysLeft == null ? (
                <View style={[styles.chip, styles.chipNeutral]}>
                  <ThemedText style={styles.chipTextNeutral}>
                    Sin vencimiento
                  </ThemedText>
                </View>
              ) : (
                <View style={getMonthlyChipStyle(daysLeft)}>
                  <ThemedText style={styles.chipText}>
                    {daysLeft < 0
                      ? `Vencido ${Math.abs(daysLeft)}d`
                      : `Vence ${daysLeft}d`}
                  </ThemedText>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.rowBetween}>
              <ThemedText style={styles.info}>Clases</ThemedText>
              <View style={[styles.chip, styles.chipNeutral]}>
                <ThemedText style={styles.chipTextNeutral}>
                  {item.classesRemaining ?? 0}/
                  {item.classesTotal ?? item.classesPaid ?? 0}
                </ThemedText>
              </View>
            </View>
          )}

          {!active ? (
            <ThemedText style={styles.inactiveLabel}>Inactivo</ThemedText>
          ) : null}
        </View>
      </ThemedButton>
    );
  };

  if (loading) {
    return (
      <ThemedView style={styles.loading}>
        <View style={styles.glowA} />
        <View style={styles.glowB} />
        <ActivityIndicator size="large" color={LIME} />
        <ThemedText style={styles.loadingText}>Cargando alumnos...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Glows */}
      <View style={styles.glowA} />
      <View style={styles.glowB} />

      <TextInput
        style={styles.input}
        placeholder="Buscar alumno..."
        placeholderTextColor={MUTED}
        value={busqueda}
        onChangeText={setBusqueda}
        autoCorrect={false}
      />

      <FlatList
        data={alumnosFiltrados}
        keyExtractor={(item) => item.id}
        renderItem={renderAlumno}
        contentContainerStyle={{ paddingBottom: 110 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={LIME}
          />
        }
        ListEmptyComponent={
          <ThemedView style={styles.emptyContainer}>
            <ThemedText style={styles.emptyText}>
              No hay alumnos registrados todavía.
            </ThemedText>
          </ThemedView>
        }
      />

      <TouchableOpacity
        style={styles.botonAgregar}
        onPress={() => router.push("/newUser")}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={30} color="#071004" />
      </TouchableOpacity>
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
    paddingTop: 50,
    paddingHorizontal: 12,
    backgroundColor: BG,
  },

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

  input: {
    height: 48,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 14,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(234,242,230,0.12)",
    color: TEXT,
  },

  card: {
    marginBottom: 12,
    borderRadius: 18,
    marginHorizontal: 6,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.16)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 3,
  },
  cardInner: {
    gap: 8,
  },

  nombre: {
    fontSize: 16,
    fontWeight: "900",
    color: TEXT,
  },

  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  info: {
    fontSize: 13,
    color: MUTED,
    fontWeight: "800",
  },

  inactiveLabel: {
    marginTop: 2,
    color: "rgba(234,242,230,0.55)",
    fontSize: 12,
    fontWeight: "800",
  },

  inactivo: { opacity: 0.65 },

  botonAgregar: {
    position: "absolute",
    bottom: 25,
    right: 25,
    backgroundColor: LIME,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },

  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: BG,
    gap: 10,
  },
  loadingText: {
    color: MUTED,
  },

  emptyContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 60,
  },
  emptyText: {
    fontSize: 14,
    color: MUTED,
    textAlign: "center",
  },

  // chips
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "900",
    color: TEXT,
  },
  chipTextNeutral: {
    fontSize: 12,
    fontWeight: "900",
    color: "rgba(234,242,230,0.80)",
  },

  chipOk: {
    backgroundColor: "rgba(182,255,0,0.10)",
    borderColor: "rgba(182,255,0,0.35)",
  },
  chipWarn: {
    backgroundColor: "rgba(255, 204, 0, 0.10)",
    borderColor: "rgba(255, 204, 0, 0.35)",
  },
  chipDanger: {
    backgroundColor: "rgba(255, 59, 48, 0.10)",
    borderColor: "rgba(255, 59, 48, 0.35)",
  },
  chipNeutral: {
    backgroundColor: "rgba(234,242,230,0.06)",
    borderColor: "rgba(234,242,230,0.16)",
  },

  // bordes por estado mensual (más sutil y en el mismo lenguaje visual)
  cardGreen: { borderColor: "rgba(182,255,0,0.22)" },
  cardYellow: { borderColor: "rgba(255, 204, 0, 0.22)" },
  cardRed: { borderColor: "rgba(255, 59, 48, 0.22)" },
});
