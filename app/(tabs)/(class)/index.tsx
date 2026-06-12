import { ThemedButton } from "@/components/themed-button";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { db } from "@/config/firebaseConfig";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { collection, getDocs } from "firebase/firestore";

import React, { useCallback, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const normalizarTexto = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

type Clase = {
  id: string;
  nombre: string;
  profesora: string;
  cupoMaximo: number | null;
  asistentes: number;
  horario: string;
};

export default function HomeScreen() {
  const router = useRouter();
  const [busqueda, setBusqueda] = useState("");
  const [clases, setClases] = useState<Clase[]>([]);
  const [refrescando, setRefrescando] = useState(false);

  const clasesFiltradas = useMemo(() => {
    if (!busqueda.trim()) return clases;
    const filtro = normalizarTexto(busqueda);
    return clases.filter((clase) =>
      normalizarTexto(clase.nombre).includes(filtro),
    );
  }, [busqueda, clases]);

  const agregarAsistente = (id: string) => {
    setClases((prev) =>
      prev.map((clase) => {
        if (clase.id === id) {
          if (clase.cupoMaximo && clase.asistentes >= clase.cupoMaximo) {
            Alert.alert(
              "Cupo completo",
              "No hay más lugares disponibles para esta clase.",
            );
            return clase;
          }
          return { ...clase, asistentes: clase.asistentes + 1 };
        }
        return clase;
      }),
    );
  };

  const recargarClases = useCallback(async () => {
    setRefrescando(true);
    await cargarClases();
    setRefrescando(false);
  }, []);

  const cargarClases = useCallback(async () => {
    try {
      const snap = await getDocs(collection(db, "classes"));

      const data: Clase[] = snap.docs.map((doc) => {
        const d = doc.data();
        return {
          id: doc.id,
          nombre: d.name,
          profesora: d.profesoraNombre,
          cupoMaximo: d.tieneCupo ? d.cupoMaximo : null,
          asistentes: 0,
          horario: d.horarios?.length
            ? `${d.horarios[0].dia} ${d.horarios[0].hora}`
            : "Sin horario",
        };
      });

      setClases(data);
    } catch (error) {
      console.error("Error cargando clases", error);
      Alert.alert("Error", "No se pudieron cargar las clases");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarClases();
    }, [cargarClases]),
  );

  const renderClase = ({ item }: { item: Clase }) => {
    const sinCupo = item.cupoMaximo
      ? item.asistentes >= item.cupoMaximo
      : false;
    const restantes = item.cupoMaximo
      ? item.cupoMaximo - item.asistentes
      : null;

    return (
      <ThemedButton
        onPress={() =>
          router.push({ pathname: "/clase", params: { id: item.id } })
        }
        style={styles.card}
        lightColor={CARD}
        darkColor={CARD}
      >
        <ThemedText type="title" style={styles.nombre}>
          {item.nombre}
        </ThemedText>

        <ThemedText type="subtitle" style={styles.prof}>
          👩‍🏫 {item.profesora}
        </ThemedText>

        <ThemedText type="subtitle" style={styles.horario}>
          {item.horario} HS
        </ThemedText>

        {item.cupoMaximo ? (
          <View
            style={[styles.chip, sinCupo ? styles.chipDanger : styles.chipOk]}
          >
            <ThemedText
              style={[
                styles.chipText,
                sinCupo ? styles.textDanger : styles.textOk,
              ]}
            >
              {sinCupo ? "Cupo completo" : `Quedan ${restantes} lugares`}
            </ThemedText>
          </View>
        ) : (
          <View style={[styles.chip, styles.chipNeutral]}>
            <ThemedText style={[styles.chipText, styles.textNeutral]}>
              {item.asistentes} asistentes
            </ThemedText>
          </View>
        )}
      </ThemedButton>
    );
  };

  return (
    <ThemedView style={styles.container}>
      {/* Glows */}
      <View style={styles.glowA} />
      <View style={styles.glowB} />

      <ThemedText style={styles.titulo}>Clases del Gimnasio</ThemedText>

      <TextInput
        style={styles.input}
        placeholder="Buscar clase (ej: Zumba, Sábado...)"
        placeholderTextColor={MUTED}
        value={busqueda}
        onChangeText={setBusqueda}
        autoCorrect={false}
      />

      <FlatList
        data={clasesFiltradas}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.fila}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={recargarClases}
            tintColor={LIME}
          />
        }
        renderItem={renderClase}
      />

      <TouchableOpacity
        style={styles.botonAgregar}
        onPress={() => router.push("../(class)/newClass")}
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
    backgroundColor: BG,
    paddingTop: 50,
    paddingHorizontal: 12,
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

  titulo: {
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 12,
    textAlign: "center",
    color: TEXT,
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

  listContent: {
    paddingBottom: 110, // para que no tape el FAB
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
    padding: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.16)",
    // sombra suave
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 3,
  },

  nombre: {
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 6,
    color: TEXT,
    textAlign: "center",
  },
  prof: {
    fontSize: 13,
    marginBottom: 8,
    color: "rgba(234,242,230,0.85)",
    textAlign: "center",
  },
  horario: {
    fontSize: 13,
    marginBottom: 10,
    color: MUTED,
    textAlign: "center",
  },

  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "800",
  },

  chipOk: {
    backgroundColor: "rgba(182,255,0,0.10)",
    borderColor: "rgba(182,255,0,0.35)",
  },
  textOk: {
    color: LIME,
  },

  chipDanger: {
    backgroundColor: "rgba(255, 59, 48, 0.10)",
    borderColor: "rgba(255, 59, 48, 0.35)",
  },
  textDanger: {
    color: "#FF3B30",
  },

  chipNeutral: {
    backgroundColor: "rgba(234,242,230,0.06)",
    borderColor: "rgba(234,242,230,0.16)",
  },
  textNeutral: {
    color: "rgba(234,242,230,0.75)",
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
});
