import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { schoolGrades, useRectorData } from "../../../../store/rectorStore";

// Gestiona los catálogos de asignaturas asociados a los grados de la institución.
export default function CatalogoMa() {
  const router = useRouter();
  const { data, error, updateData } = useRectorData();
  const [grade, setGrade] = useState("");
  const [subjectsText, setSubjectsText] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const addSubjects = async () => {
    setFormError("");
    setNotice("");

    if (grade === "") {
      setFormError("Selecciona un grado.");
      return;
    }

    const subjects = [
      ...new Set(
        subjectsText
          .split(/[\n,;]+/)
          .map((subject) => subject.trim())
          .filter(Boolean)
      ),
    ];

    if (subjects.length === 0) {
      setFormError("Escribe al menos una asignatura para agregar al grado.");
      return;
    }

    const saved = await updateData((current) => {
      const existing = current.catalog.find((card) => card.grade === grade);

      let catalog;
      if (existing) {
        catalog = current.catalog.map((card) =>
          card.grade === grade
            ? { ...card, subjects: [...new Set([...card.subjects, ...subjects])] }
            : card
        );
      } else {
        catalog = [
          ...current.catalog,
          { id: grade + "-" + Date.now(), grade: grade, subjects: subjects },
        ];
      }

      return { ...current, catalog: catalog };
    });

    if (saved) {
      setNotice("Asignaturas agregadas al grado " + grade + ".");
      setSubjectsText("");
    } else {
      setFormError("No se pudieron guardar las asignaturas.");
    }
  };

  const borrar = async (card) => {
    await updateData((current) => ({
      ...current,
      catalog: current.catalog.filter((c) => c.id !== card.id),
    }));
  };

  const deleteCard = (card) => {
    Alert.alert(
      "Eliminar catálogo",
      "¿Eliminar el catálogo de " + card.grade + "?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Eliminar", style: "destructive", onPress: () => borrar(card) },
      ]
    );
  };

  const catalogoOrdenado = [...data.catalog].sort(
    (a, b) => schoolGrades.indexOf(a.grade) - schoolGrades.indexOf(b.grade)
  );

  return (
    <ScrollView
      style={styles.contenedor}
      contentContainerStyle={{ paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.etiqueta}>
        <Ionicons name="bookmarks-outline" size={14} color="#5b21b6" />
        <Text style={styles.etiquetaTexto}>OFERTA EDUCATIVA</Text>
      </View>

      <Text style={styles.titulo}>Catálogo académico</Text>
      <Text style={styles.subtitulo}>
        Organiza las asignaturas que se enseñan en cada grado de tu institución.
      </Text>

      {(formError !== "" || error !== "") && (
        <View style={styles.error}>
          <Text style={styles.errorTexto}>{formError || error}</Text>
        </View>
      )}

      {notice !== "" && (
        <View style={styles.exito}>
          <Text style={styles.exitoTexto}>{notice}</Text>
        </View>
      )}

      {!data.institution && (
        <View style={styles.aviso}>
          <Text style={styles.avisoTexto}>
            Registra primero la institución para asociar el catálogo académico.
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/(protected)/(rector)/(portal)/institucion")}
          >
            <Text style={styles.avisoLink}>Registrar institución</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.formulario}>
        <View style={styles.formCabecera}>
          <View style={styles.formIcono}>
            <Ionicons name="add-outline" size={22} color="#6d28d9" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.formTitulo}>Crear o completar tarjeta por grado</Text>
            <Text style={styles.formDescripcion}>
              Escribe una o varias asignaturas; sepáralas por coma o en líneas diferentes.
            </Text>
          </View>
        </View>

        <Text style={styles.label}>Grado</Text>
        <View style={styles.opciones}>
          {schoolGrades.map((schoolGrade) => (
            <TouchableOpacity
              key={schoolGrade}
              style={[styles.chip, grade === schoolGrade && styles.chipActivo]}
              onPress={() => setGrade(schoolGrade)}
            >
              <Text style={grade === schoolGrade ? styles.chipTextoActivo : styles.chipTexto}>
                {schoolGrade}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Asignaturas</Text>
        <TextInput
          style={styles.input}
          placeholder="Matemáticas, Ciencias, Lenguaje..."
          multiline
          value={subjectsText}
          onChangeText={setSubjectsText}
        />

        <TouchableOpacity style={styles.botonAgregar} onPress={addSubjects}>
          <Ionicons name="add" size={18} color="#fff" />
          <Text style={styles.botonAgregarTexto}>Agregar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.listaCabecera}>
        <View style={{ flex: 1 }}>
          <Text style={styles.seccion}>Asignaturas por grado</Text>
          <Text style={styles.seccionDescripcion}>
            Cada tarjeta agrupa la oferta académica del grado.
          </Text>
        </View>
        <View style={styles.contador}>
          <Text style={styles.contadorTexto}>{data.catalog.length} grados</Text>
        </View>
      </View>

      {catalogoOrdenado.length > 0 ? (
        catalogoOrdenado.map((card) => (
          <View key={card.id} style={styles.tarjeta}>
            <View style={styles.tarjetaCabecera}>
              <View style={styles.tarjetaIcono}>
                <Ionicons name="book-outline" size={22} color="#6d28d9" />
              </View>
              <TouchableOpacity onPress={() => deleteCard(card)}>
                <Ionicons name="trash-outline" size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            <Text style={styles.tarjetaEtiqueta}>OFERTA ACADÉMICA</Text>
            <Text style={styles.tarjetaTitulo}>Grado {card.grade}</Text>

            <View style={styles.materias}>
              {card.subjects.map((subject) => (
                <View key={subject} style={styles.materia}>
                  <Text style={styles.materiaTexto}>{subject}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.cantidad}>
              {card.subjects.length} {card.subjects.length === 1 ? "asignatura" : "asignaturas"}
            </Text>
          </View>
        ))
      ) : (
        <View style={styles.vacio}>
          <Ionicons name="journal-outline" size={40} color="#c4b5fd" />
          <Text style={styles.vacioTitulo}>Todavía no hay tarjetas</Text>
          <Text style={styles.vacioTexto}>
            Elige un grado y agrega las asignaturas que se enseñan allí.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#f6f8fb", padding: 16 },
  etiqueta: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#ede9fe",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  etiquetaTexto: { color: "#5b21b6", fontSize: 11, fontWeight: "bold", marginLeft: 6 },
  titulo: { fontSize: 26, fontWeight: "bold", color: "#0f172a", marginTop: 12 },
  subtitulo: { color: "#64748b", marginTop: 6, marginBottom: 14, lineHeight: 20 },
  error: {
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  errorTexto: { color: "#b91c1c" },
  exito: {
    backgroundColor: "#ecfdf5",
    borderWidth: 1,
    borderColor: "#a7f3d0",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  exitoTexto: { color: "#047857" },
  aviso: {
    backgroundColor: "#f5f3ff",
    borderWidth: 1,
    borderColor: "#ddd6fe",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },
  avisoTexto: { color: "#4c1d95" },
  avisoLink: { color: "#5b21b6", fontWeight: "bold", marginTop: 8 },
  formulario: {
    backgroundColor: "#fff",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#eef1f6",
    padding: 18,
    marginBottom: 20,
  },
  formCabecera: { flexDirection: "row", alignItems: "flex-start" },
  formIcono: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#f5f3ff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  formTitulo: { fontSize: 16, fontWeight: "600", color: "#0f172a" },
  formDescripcion: { color: "#64748b", marginTop: 4, lineHeight: 18 },
  label: { fontWeight: "600", color: "#334155", marginTop: 16, marginBottom: 8 },
  opciones: { flexDirection: "row", flexWrap: "wrap" },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#fff",
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  chipActivo: { backgroundColor: "#6d28d9", borderColor: "#6d28d9" },
  chipTexto: { color: "#475569" },
  chipTextoActivo: { color: "#fff", fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 12,
    minHeight: 80,
    textAlignVertical: "top",
    color: "#1e293b",
  },
  botonAgregar: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#6d28d9",
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
  },
  botonAgregarTexto: { color: "#fff", fontWeight: "bold", marginLeft: 6 },
  listaCabecera: { flexDirection: "row", alignItems: "flex-end", marginBottom: 12 },
  seccion: { fontSize: 20, fontWeight: "bold", color: "#0f172a" },
  seccionDescripcion: { color: "#64748b", marginTop: 4 },
  contador: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  contadorTexto: { color: "#475569", fontSize: 12, fontWeight: "600" },
  tarjeta: {
    backgroundColor: "#fff",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#eef1f6",
    padding: 20,
    marginBottom: 14,
  },
  tarjetaCabecera: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  tarjetaIcono: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#f5f3ff",
    justifyContent: "center",
    alignItems: "center",
  },
  tarjetaEtiqueta: { color: "#6d28d9", fontSize: 11, fontWeight: "bold" },
  tarjetaTitulo: { fontSize: 24, fontWeight: "bold", color: "#0f172a", marginTop: 4, marginBottom: 14 },
  materias: { flexDirection: "row", flexWrap: "wrap" },
  materia: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  materiaTexto: { color: "#334155", fontSize: 12, fontWeight: "500" },
  cantidad: {
    color: "#64748b",
    fontSize: 12,
    borderTopWidth: 1,
    borderTopColor: "#eef1f6",
    paddingTop: 14,
    marginTop: 8,
  },
  vacio: {
    backgroundColor: "#fff",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderStyle: "dashed",
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  vacioTitulo: { fontSize: 17, fontWeight: "600", color: "#1e293b", marginTop: 12 },
  vacioTexto: { color: "#64748b", marginTop: 6, textAlign: "center" },
});