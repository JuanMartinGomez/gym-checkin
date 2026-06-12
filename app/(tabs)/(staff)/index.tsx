import { ThemedButton } from "@/components/themed-button";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Ionicons } from "@expo/vector-icons";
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

import { db } from "@/config/firebaseConfig";
import { useFocusEffect } from "@react-navigation/native";
import { collection, getDocs } from "firebase/firestore";

const LIME = "#B6FF00";
const BG = "#0B0F0A";
const CARD = "#0F1510";
const TEXT = "#EAF2E6";
const MUTED = "#A5B0A0";

export default function StaffScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [profesoras, setProfesoras] = useState<any[]>([]);
  const [refrescando, setRefrescando] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchStaff = useCallback(async () => {
    try {
      const snap = await getDocs(collection(db, "staff"));
      const data = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProfesoras(data);
    } catch (error) {
      console.error("Error cargando staff:", error);
    } finally {
      setLoading(false);
      setRefrescando(false);
    }
  }, []);

  // useEffect(() => {
  //   setLoading(true);
  //   cargarProfesoras();
  // }, [cargarProfesoras]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchStaff();
    }, [fetchStaff]),
  );

  const onRefresh = useCallback(() => {
    setRefrescando(true);
    fetchStaff();
  }, [fetchStaff]);

  const filtradas = useMemo(() => {
    if (!busqueda.trim()) return profesoras;
    return profesoras.filter((p) =>
      (p.name ?? "").toLowerCase().includes(busqueda.toLowerCase()),
    );
  }, [busqueda, profesoras]);

  const renderEmpty = () => {
    // ✅ Mientras carga, mostramos loader (sin “no hay”)
    if (loading) {
      return (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyCard}>
            <ActivityIndicator color={LIME} />
            <ThemedText style={styles.emptyTitle}>Cargando staff...</ThemedText>
          </View>
        </View>
      );
    }
    // ✅ Ya cargó y no hay datos
    return (
      <View style={styles.emptyWrap}>
        <View style={styles.emptyCard}>
          <Ionicons name="people-outline" size={28} color={LIME} />
          <ThemedText style={styles.emptyTitle}>
            No hay integrantes del staff
          </ThemedText>
          <ThemedText style={styles.emptySub}>
            Tocá el botón + para agregar el primero
          </ThemedText>

          <TouchableOpacity
            style={styles.emptyPrimaryBtn}
            onPress={() => router.push("../(staff)/newStaff")}
            activeOpacity={0.9}
          >
            <Ionicons name="add" size={18} color="#071004" />
            <ThemedText style={styles.emptyPrimaryText}>Agregar</ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <ThemedView style={styles.screen}>
      {/* Glows */}
      <View style={styles.glowA} />
      <View style={styles.glowB} />

      <View style={styles.container}>
        <ThemedText style={styles.titulo}>Staff</ThemedText>
        <ThemedText style={styles.subtitulo}>
          Profesoras y especialidades
        </ThemedText>

        <TextInput
          style={styles.input}
          placeholder="Buscar..."
          placeholderTextColor={MUTED}
          value={busqueda}
          onChangeText={setBusqueda}
        />

        <FlatList
          data={filtradas}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.fila}
          refreshControl={
            <RefreshControl refreshing={refrescando} onRefresh={onRefresh} />
          }
          contentContainerStyle={[
            { paddingBottom: 120 },
            filtradas.length === 0 ? { flexGrow: 1 } : null, // ✅ centra el empty
          ]}
          renderItem={({ item }) => (
            <ThemedButton
              style={styles.card}
              onPress={() =>
                router.push({
                  pathname: "/newStaff",
                  params: { id: item.id },
                })
              }
              lightColor={CARD}
              darkColor={CARD}
            >
              <ThemedText style={styles.nombre}>{item.name}</ThemedText>
              <ThemedText style={styles.especialidad}>
                ⭐ {item.especialidad ?? "Sin especialidad"}
              </ThemedText>
            </ThemedButton>
          )}
          ListEmptyComponent={renderEmpty}
        />

        <TouchableOpacity
          style={styles.botonAgregar}
          onPress={() => router.push("../(staff)/newStaff")}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={30} color="#071004" />
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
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

  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 12,
    backgroundColor: "transparent",
  },

  titulo: {
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
    color: TEXT,
  },
  subtitulo: {
    marginTop: 4,
    marginBottom: 12,
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
    color: MUTED,
  },

  input: {
    height: 46,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(234,242,230,0.12)",
    color: TEXT,
    marginBottom: 14,
  },

  fila: {
    justifyContent: "space-between",
    marginBottom: 12,
  },

  card: {
    flex: 1,
    marginBottom: 12,
    borderRadius: 18,
    marginHorizontal: 6,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.16)",
    backgroundColor: CARD,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 3,
  },

  nombre: {
    color: TEXT,
    fontWeight: "900",
    textAlign: "center",
    fontSize: 15,
  },
  especialidad: {
    color: "rgba(234,242,230,0.75)",
    fontWeight: "700",
    textAlign: "center",
    marginTop: 6,
    fontSize: 12,
  },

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
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.22)",
  },

  // ✅ Empty state oscuro, consistente
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    paddingBottom: 40,
  },
  emptyCard: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 420,
    backgroundColor: CARD,
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.16)",
    alignItems: "center",
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 3,
  },
  emptyTitle: {
    color: TEXT,
    fontWeight: "900",
    textAlign: "center",
  },
  emptySub: {
    color: "rgba(234,242,230,0.70)",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 12,
  },
  emptyPrimaryBtn: {
    marginTop: 6,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: LIME,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.22)",
  },
  emptyPrimaryText: {
    color: "#071004",
    fontWeight: "900",
  },
});
