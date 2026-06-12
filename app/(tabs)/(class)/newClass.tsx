import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { db } from "@/config/firebaseConfig";
import { Picker } from "@react-native-picker/picker";
import { addDoc, collection, getDocs } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface AddClassScreenProps {
  gymId: string;
}

export default function newClass({ gymId }: AddClassScreenProps) {
  const [nombre, setNombre] = useState("");
  const [profesora, setProfesora] = useState("");
  const [staffList, setStaffList] = useState<any[]>([]);
  const [horarios, setHorarios] = useState([{ dia: "", hora: "" }]);
  const [tieneCupo, setTieneCupo] = useState(false);
  const [cupoMaximo, setCupoMaximo] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔹 Cargar staff al montar
  useEffect(() => {
    const cargarStaff = async () => {
      try {
        const snap = await getDocs(collection(db, "staff"));
        const staff = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setStaffList(staff);
      } catch (error) {
        console.error("Error cargando staff:", error);
      }
    };

    cargarStaff();
  }, []);

  const handleAddHorario = () => {
    setHorarios([...horarios, { dia: "", hora: "" }]);
  };

  const handleHorarioChange = (index: number, key: string, value: string) => {
    const nuevos = [...horarios];
    nuevos[index][key] = value;
    setHorarios(nuevos);
  };

  const handleAddClass = async () => {
    if (!nombre.trim() || !profesora) {
      return Alert.alert("Error", "Completa todos los campos requeridos");
    }

    if (tieneCupo && (!cupoMaximo || isNaN(Number(cupoMaximo)))) {
      return Alert.alert("Error", "Debes ingresar un número válido de cupos");
    }

    setLoading(true);

    try {
      const clasesRef = collection(db, `/classes`);
      const staffSeleccionado = staffList.find((s) => s.id === profesora);
      await addDoc(clasesRef, {
        name: nombre.trim(),
        profesoraId: profesora,
        profesoraNombre: staffSeleccionado?.name || "",
        horarios,
        tieneCupo,
        cupoMaximo: tieneCupo ? Number(cupoMaximo) : null,
        createdAt: new Date(),
      });

      Alert.alert("Éxito", "Clase agregada correctamente");
      setNombre("");
      setProfesora("");
      setHorarios([{ dia: "", hora: "" }]);
      setTieneCupo(false);
      setCupoMaximo("");
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo agregar la clase");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <ThemedView style={styles.container}>
        <ThemedText type="title">Agregar Clase</ThemedText>

        {/* Nombre */}
        <TextInput
          style={styles.input}
          placeholder="Nombre de la clase"
          value={nombre}
          onChangeText={setNombre}
        />

        {/* Profesora */}
        <ThemedText style={styles.label}>Seleccionar profesora</ThemedText>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={profesora}
            onValueChange={(itemValue) => setProfesora(itemValue)}
          >
            <Picker.Item label="Seleccionar..." value="" />
            {staffList.map((p) => (
              <Picker.Item
                key={p.id}
                label={p.name || "Sin nombre"}
                value={p.id}
              />
            ))}
          </Picker>
        </View>

        {/* Horarios */}
        <ThemedText style={styles.label}>Horarios</ThemedText>
        {horarios.map((h, i) => (
          <View key={i} style={styles.horarioRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Día (ej: Lunes)"
              value={h.dia}
              onChangeText={(text) => handleHorarioChange(i, "dia", text)}
            />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Hora (ej: 18:00)"
              value={h.hora}
              onChangeText={(text) => handleHorarioChange(i, "hora", text)}
            />
          </View>
        ))}
        <TouchableOpacity onPress={handleAddHorario} style={styles.addHorario}>
          <ThemedText style={{ color: "#007AFF" }}>
            + Agregar horario
          </ThemedText>
        </TouchableOpacity>

        {/* Cupos */}
        <View style={styles.switchRow}>
          <ThemedText>Tiene cupos limitados</ThemedText>
          <Switch value={tieneCupo} onValueChange={setTieneCupo} />
        </View>

        {tieneCupo && (
          <TextInput
            style={styles.input}
            placeholder="Cupo máximo"
            keyboardType="numeric"
            value={cupoMaximo}
            onChangeText={setCupoMaximo}
          />
        )}

        {/* Botón guardar */}
        <TouchableOpacity
          style={styles.button}
          onPress={handleAddClass}
          disabled={loading}
        >
          <ThemedText style={{ color: "#fff" }}>
            {loading ? "Agregando..." : "Guardar clase"}
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  horarioRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  addHorario: {
    alignItems: "flex-end",
    marginBottom: 12,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  label: {
    fontWeight: "600",
    marginBottom: 4,
  },
});
