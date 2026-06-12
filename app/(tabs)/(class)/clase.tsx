import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Collapsible } from "@/components/ui/collapsible";
import { db } from "@/config/firebaseConfig";
import { useLocalSearchParams } from "expo-router";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Alumno = {
  id: string;
  nombre: string;
  pagoMensual: boolean;
  clasesRestantes: number;
  formaPago: "efectivo" | "transferencia" | null;
  asistio: boolean;
  phone?: string;
  emergencyNumber?: string;
  photoUri?: string | null;
};

type Clase = {
  id: string;
  nombre: string;
  profesora: string;
  descripcion?: string;
  cupoMaximo: number | null;
  horario: string;
  historial: [];
};

export default function ClaseScreen() {
  const { id } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [clase, setClase] = useState<any>(null);
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    const obtenerClase = async () => {
      try {
        if (!id) return;

        const claseRef = doc(db, "classes", String(id));
        const claseSnap = await getDoc(claseRef);

        if (!claseSnap.exists()) {
          Alert.alert("Error", "La clase no existe");
          setLoading(false);
          return;
        }

        const d = claseSnap.data();

        const claseFirestore: Clase = {
          id: claseSnap.id,
          nombre: d.name,
          profesora: d.profesoraNombre,
          descripcion: d.descripcion ?? "",
          cupoMaximo: d.tieneCupo ? d.cupoMaximo : null,
          horario: d.horarios?.length
            ? `${d.horarios[0].dia} ${d.horarios[0].hora}`
            : "Sin horario",
          historial: [],
        };

        const snap = await getDocs(collection(db, "users"));
        const alumnosFirebase: Alumno[] = snap.docs.map((doc) => {
          const u = doc.data();
          return {
            id: doc.id,
            nombre: u.name ?? "Sin nombre",
            pagoMensual: false,
            clasesRestantes: 0,
            formaPago: null,
            asistio: false,
            phone: u.phone,
            emergencyNumber: u.emergencyNumber,
            photoUri: u.photoUri ?? null,
          };
        });

        setClase(claseFirestore);
        setAlumnos(alumnosFirebase);
      } catch (error) {
        console.error("Error al obtener la clase:", error);
        Alert.alert("Error", "No se pudo cargar la clase");
      } finally {
        setLoading(false);
      }
    };

    obtenerClase();
  }, [id]);

  const marcarAsistencia = (idAlumno: string) => {
    setAlumnos((prev) =>
      prev.map((alumno) => {
        if (alumno.id === idAlumno) {
          if (alumno.asistio) {
            Alert.alert(
              "Desmarcar asistencia",
              `¿Querés quitar la asistencia de ${alumno.nombre}?`,
              [
                { text: "Cancelar", style: "cancel" },
                {
                  text: "Sí, quitar",
                  onPress: () => {
                    setAlumnos((prev2) =>
                      prev2.map((a) => {
                        if (a.id === idAlumno) {
                          const clasesRestantes = a.pagoMensual
                            ? a.clasesRestantes + 1
                            : a.clasesRestantes;
                          return { ...a, asistio: false, clasesRestantes };
                        }
                        return a;
                      }),
                    );
                  },
                },
              ],
            );
            return alumno;
          }

          if (alumno.pagoMensual && alumno.clasesRestantes <= 0) {
            Alert.alert(
              "Sin clases disponibles",
              `${alumno.nombre} ya usó todas sus clases del mes.`,
            );
            return alumno;
          }

          const clasesRestantes =
            alumno.pagoMensual && alumno.clasesRestantes > 0
              ? alumno.clasesRestantes - 1
              : alumno.clasesRestantes;

          return { ...alumno, asistio: true, clasesRestantes };
        }
        return alumno;
      }),
    );
  };

  const registrarPago = (
    idAlumno: string,
    metodo: "efectivo" | "transferencia",
  ) => {
    setAlumnos((prev) =>
      prev.map((alumno) =>
        alumno.id === idAlumno
          ? { ...alumno, formaPago: metodo, pagoMensual: false }
          : alumno,
      ),
    );
  };

  const alumnosFiltrados = alumnos.filter((a) =>
    (a.nombre ?? "").toLowerCase().includes(busqueda.toLowerCase()),
  );

  const asistieronCount = useMemo(
    () => alumnosFiltrados.filter((a) => a.asistio).length,
    [alumnosFiltrados],
  );
  const totalCount = alumnosFiltrados.length;
  const cupo = clase?.cupoMaximo ?? null;
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={LIME} />
      </View>
    );
  }

  if (!clase) {
    return (
      <View style={styles.center}>
        <Text style={{ color: TEXT }}>No se encontró la clase</Text>
      </View>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Glows */}
      <View style={styles.glowA} />
      <View style={styles.glowB} />

      <Collapsible title="Tomar lista de la clase" defaultOpen>
        <View style={styles.card}>
          <ThemedText style={styles.titulo}>{clase.nombre}</ThemedText>
          <ThemedText style={styles.prof}>👩‍🏫 {clase.profesora}</ThemedText>
          {!!clase.descripcion && (
            <ThemedText style={styles.desc}>{clase.descripcion}</ThemedText>
          )}
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <ThemedText style={styles.titulo}>{clase.nombre}</ThemedText>
              <ThemedText style={styles.prof}>👩‍🏫 {clase.profesora}</ThemedText>
              {!!clase.descripcion && (
                <ThemedText style={styles.desc}>{clase.descripcion}</ThemedText>
              )}
            </View>

            <View style={styles.counterPill}>
              <ThemedText style={styles.counterText}>
                Asistieron:{" "}
                <Text style={{ color: LIME, fontWeight: "900" }}>
                  {asistieronCount}
                </Text>
                {cupo ? ` / ${cupo}` : ""}
              </ThemedText>
              <ThemedText style={styles.counterSub}>
                Total listados: {totalCount}
              </ThemedText>
            </View>
          </View>
          <TextInput
            style={styles.input}
            placeholder="Buscar alumno..."
            placeholderTextColor={MUTED}
            value={busqueda}
            onChangeText={setBusqueda}
          />

          <FlatList
            data={alumnosFiltrados}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.alumnoRow}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => marcarAsistencia(item.id)}
                  style={styles.alumnoRow}
                >
                  {/* Checkbox + Nombre */}
                  <View style={styles.left}>
                    <View
                      style={[
                        styles.checkbox,
                        item.asistio && styles.checkboxOn,
                      ]}
                    >
                      {item.asistio ? (
                        <View style={styles.checkboxDot} />
                      ) : null}
                    </View>

                    <View style={{ flex: 1 }}>
                      <ThemedText
                        style={[
                          styles.alumnoNombre,
                          item.asistio && styles.alumnoAsistioText,
                        ]}
                        numberOfLines={1}
                      >
                        {item.nombre}
                      </ThemedText>

                      {/* mini info opcional */}
                      {item.pagoMensual ? (
                        <ThemedText style={styles.miniInfo}>
                          Mensual • Restan {item.clasesRestantes}
                        </ThemedText>
                      ) : (
                        <ThemedText style={styles.miniInfo}>
                          Pago por clase
                        </ThemedText>
                      )}
                    </View>
                  </View>

                  {/* Acciones derecha */}
                  {item.pagoMensual ? (
                    <View
                      style={[
                        styles.chip,
                        item.clasesRestantes <= 0
                          ? styles.chipDanger
                          : styles.chipOk,
                      ]}
                    >
                      <ThemedText
                        style={[
                          styles.chipText,
                          item.clasesRestantes <= 0
                            ? styles.textDanger
                            : styles.textOk,
                        ]}
                      >
                        Mensual ({item.clasesRestantes})
                      </ThemedText>
                    </View>
                  ) : (
                    <View style={styles.formaPago}>
                      <TouchableOpacity
                        onPress={() => registrarPago(item.id, "efectivo")}
                        activeOpacity={0.85}
                        style={styles.payBtn}
                      >
                        <Text style={styles.payIcon}>💵</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => registrarPago(item.id, "transferencia")}
                        activeOpacity={0.85}
                        style={styles.payBtn}
                      >
                        <Text style={styles.payIcon}>💳</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            )}
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: 450 }}
          />
        </View>
      </Collapsible>

      <Collapsible title="Historial de la clase">
        <View style={styles.card}>
          {clase.historial?.length ? (
            clase.historial.map((item: string, index: number) => (
              <ThemedText key={index} style={styles.historial}>
                • {item}
              </ThemedText>
            ))
          ) : (
            <ThemedText style={styles.historialMuted}>
              No hay historial registrado
            </ThemedText>
          )}
        </View>
      </Collapsible>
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
    padding: 16,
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

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: BG,
  },

  card: {
    backgroundColor: CARD,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.16)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 3,
  },

  titulo: {
    fontSize: 22,
    fontWeight: "900",
    color: TEXT,
    marginBottom: 6,
    textAlign: "center",
  },
  prof: {
    fontSize: 14,
    color: "rgba(234,242,230,0.85)",
    marginBottom: 8,
    textAlign: "center",
  },
  desc: {
    fontSize: 13,
    color: MUTED,
    marginBottom: 14,
    textAlign: "center",
  },

  input: {
    height: 46,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 10,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(234,242,230,0.12)",
    color: TEXT,
  },

  alumnoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(234,242,230,0.10)",
    gap: 12,
  },

  nameTap: {
    flex: 1,
  },
  alumnoNombre: {
    fontSize: 15,
    fontWeight: "800",
    color: TEXT,
  },
  alumnoAsistio: {
    textDecorationLine: "line-through",
    color: "rgba(182,255,0,0.95)",
    opacity: 0.95,
  },

  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "900",
  },
  chipOk: {
    backgroundColor: "rgba(182,255,0,0.10)",
    borderColor: "rgba(182,255,0,0.35)",
  },
  textOk: { color: LIME },
  chipDanger: {
    backgroundColor: "rgba(255, 59, 48, 0.10)",
    borderColor: "rgba(255, 59, 48, 0.35)",
  },
  textDanger: { color: "#FF3B30" },

  formaPago: {
    flexDirection: "row",
    gap: 8,
  },
  payBtn: {
    width: 38,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(234,242,230,0.06)",
    borderWidth: 1,
    borderColor: "rgba(234,242,230,0.12)",
  },
  payIcon: {
    fontSize: 18,
  },

  historial: {
    fontSize: 13,
    color: TEXT,
    marginTop: 6,
  },
  historialMuted: {
    fontSize: 13,
    color: MUTED,
    marginTop: 4,
  },
  headerRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 10,
    alignItems: "flex-start",
  },

  counterPill: {
    backgroundColor: "rgba(234,242,230,0.06)",
    borderWidth: 1,
    borderColor: "rgba(182,255,0,0.18)",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minWidth: 140,
    alignItems: "flex-end",
  },

  counterText: {
    color: TEXT,
    fontSize: 12,
    fontWeight: "800",
  },

  counterSub: {
    marginTop: 2,
    color: MUTED,
    fontSize: 11,
    fontWeight: "700",
  },

  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },

  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "rgba(234,242,230,0.22)",
    backgroundColor: "rgba(255,255,255,0.02)",
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxOn: {
    borderColor: "rgba(182,255,0,0.9)",
    backgroundColor: "rgba(182,255,0,0.12)",
  },

  checkboxDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: LIME,
  },

  alumnoAsistioText: {
    color: "rgba(182,255,0,0.95)",
  },

  miniInfo: {
    marginTop: 2,
    color: MUTED,
    fontSize: 11,
    fontWeight: "700",
  },
});
