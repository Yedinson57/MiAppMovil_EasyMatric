import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRectorData, schoolGrades } from "../../../../store/rectorStore";

const generos = ["Femenino", "Masculino", "Otro", "Prefiero no decirlo"];

// Consulta, filtra y administra los estudiantes vinculados a la institución.
export default function EstudiantesAp() {
  const { data, error, updateData } = useRectorData();
  const [query, setQuery] = useState("");
  const [studentEditing, setStudentEditing] = useState(null);
  const [draft, setDraft] = useState(null);
  const [actionError, setActionError] = useState("");

  const students = data.students.filter((student) => {
    const texto = student.name + " " + student.username + " " + student.enrollmentId + " " + student.grade;
    return texto.toLowerCase().includes(query.toLowerCase());
  });

  const startEditing = (student) => {
    setStudentEditing(student);
    setDraft({ ...student, age: String(student.age) });
    setActionError("");
  };

  const cerrarEdicion = () => {
    setStudentEditing(null);
    setDraft(null);
  };

  const saveStudent = async () => {
    if (
      draft.name.trim() === "" ||
      draft.username.trim() === "" ||
      draft.enrollmentId.trim() === "" ||
      draft.age.trim() === ""
    ) {
      setActionError("Completa todos los campos del estudiante.");
      return;
    }

    const edad = Number(draft.age);
    if (isNaN(edad) || edad < 3 || edad > 25) {
      setActionError("La edad debe estar entre 3 y 25 años.");
      return;
    }

    const saved = await updateData((current) => ({
      ...current,
      students: current.students.map((student) =>
        student.applicationId === studentEditing.applicationId
          ? { ...draft, age: edad }
          : student
      ),
    }));

    if (saved) {
      cerrarEdicion();
    } else {
      setActionError("No se pudieron guardar los cambios del estudiante.");
    }
  };

  const borrar = async (student) => {
    setActionError("");
    const saved = await updateData((current) => ({
      ...current,
      students: current.students.filter(
        (s) => s.applicationId !== student.applicationId
      ),
    }));
    if (!saved) {
      setActionError("No se pudo eliminar al estudiante.");
    }
  };

  const deleteStudent = (student) => {
    Alert.alert(
      "Eliminar estudiante",
      "¿Eliminar a " + student.name + " de la lista de matriculados?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Eliminar", style: "destructive", onPress: () => borrar(student) },
      ]
    );
  };

  return (
    <View style={styles.pantalla}>
      <ScrollView
        style={styles.contenedor}
        contentContainerStyle={{ paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.etiqueta}>
          <Ionicons name="people-outline" size={14} color="#5b21b6" />
          <Text style={styles.etiquetaTexto}>COMUNIDAD EDUCATIVA</Text>
        </View>

        <Text style={styles.titulo}>Estudiantes aprobados</Text>
        <Text style={styles.subtitulo}>
          Gestiona el listado de estudiantes matriculados en tu institución.
        </Text>

        <View style={styles.total}>
          <Text style={styles.totalEtiqueta}>TOTAL MATRICULADOS</Text>
          <Text style={styles.totalNumero}>{data.students.length}</Text>
        </View>

        {(actionError !== "" || error !== "") && studentEditing === null && (
          <View style={styles.error}>
            <Text style={styles.errorTexto}>{actionError || error}</Text>
          </View>
        )}

        <Text style={styles.seccion}>Lista de matriculados</Text>
        <Text style={styles.seccionDescripcion}>
          Los estudiantes aparecen al aprobar su postulación.
        </Text>

        <View style={styles.buscador}>
          <Ionicons name="search" size={18} color="#94a3b8" />
          <TextInput
            style={styles.buscadorInput}
            placeholder="Buscar por nombre, usuario o grado"
            value={query}
            onChangeText={setQuery}
          />
        </View>

        {students.map((student) => (
          <View key={student.applicationId} style={styles.tarjeta}>
            <Text style={styles.nombre}>{student.name}</Text>
            <Text style={styles.usuario}>@{student.username}</Text>

            <Text style={styles.dato}>ID matrícula: {student.enrollmentId}</Text>
            <Text style={styles.dato}>Edad: {student.age} años</Text>
            <Text style={styles.dato}>Género: {student.gender}</Text>

            <View style={styles.fila}>
              <View style={styles.grado}>
                <Text style={styles.gradoTexto}>{student.grade}</Text>
              </View>
            </View>

            <View style={styles.fila}>
              <TouchableOpacity style={styles.editar} onPress={() => startEditing(student)}>
                <Ionicons name="pencil" size={14} color="#334155" />
                <Text style={styles.editarTexto}>Editar</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.borrar} onPress={() => deleteStudent(student)}>
                <Ionicons name="trash-outline" size={14} color="#b91c1c" />
                <Text style={styles.borrarTexto}>Borrar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {students.length === 0 && (
          <View style={styles.vacio}>
            <Ionicons name="person-add-outline" size={36} color="#cbd5e1" />
            <Text style={styles.vacioTitulo}>
              {data.students.length === 0
                ? "Aún no hay estudiantes aprobados"
                : "No se encontraron estudiantes"}
            </Text>
            <Text style={styles.vacioTexto}>
              {data.students.length === 0
                ? "Aprueba una postulación para agregarla a esta lista."
                : "Prueba con otro nombre, usuario o grado."}
            </Text>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={studentEditing !== null && draft !== null}
        transparent
        animationType="fade"
        onRequestClose={cerrarEdicion}
      >
        <View style={styles.fondoModal}>
          <View style={styles.modal}>
            <ScrollView keyboardShouldPersistTaps="handled">
              <View style={styles.modalCabecera}>
                <View style={styles.modalIcono}>
                  <Ionicons name="person-outline" size={22} color="#6d28d9" />
                </View>
                <TouchableOpacity onPress={cerrarEdicion}>
                  <Ionicons name="close" size={24} color="#64748b" />
                </TouchableOpacity>
              </View>

              <Text style={styles.modalTitulo}>Editar estudiante</Text>
              <Text style={styles.modalSubtitulo}>Actualiza los datos de matrícula.</Text>

              {actionError !== "" && (
                <View style={styles.errorModal}>
                  <Text style={styles.errorTexto}>{actionError}</Text>
                </View>
              )}

              {draft && (
                <View>
                  <Text style={styles.label}>Nombre completo</Text>
                  <TextInput
                    style={styles.input}
                    value={draft.name}
                    onChangeText={(v) => setDraft({ ...draft, name: v })}
                  />

                  <Text style={styles.label}>Nombre de usuario</Text>
                  <TextInput
                    style={styles.input}
                    autoCapitalize="none"
                    value={draft.username}
                    onChangeText={(v) => setDraft({ ...draft, username: v })}
                  />

                  <Text style={styles.label}>ID de matrícula</Text>
                  <TextInput
                    style={styles.input}
                    autoCapitalize="characters"
                    value={draft.enrollmentId}
                    onChangeText={(v) => setDraft({ ...draft, enrollmentId: v })}
                  />

                  <Text style={styles.label}>Grado</Text>
                  <View style={styles.opciones}>
                    {schoolGrades.map((grade) => (
                      <TouchableOpacity
                        key={grade}
                        style={[styles.chip, draft.grade === grade && styles.chipActivo]}
                        onPress={() => setDraft({ ...draft, grade: grade })}
                      >
                        <Text style={draft.grade === grade ? styles.chipTextoActivo : styles.chipTexto}>
                          {grade}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.label}>Edad</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={draft.age}
                    onChangeText={(v) => setDraft({ ...draft, age: v })}
                  />

                  <Text style={styles.label}>Género</Text>
                  <View style={styles.opciones}>
                    {generos.map((genero) => (
                      <TouchableOpacity
                        key={genero}
                        style={[styles.chip, draft.gender === genero && styles.chipActivo]}
                        onPress={() => setDraft({ ...draft, gender: genero })}
                      >
                        <Text style={draft.gender === genero ? styles.chipTextoActivo : styles.chipTexto}>
                          {genero}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              <View style={styles.botones}>
                <TouchableOpacity style={styles.cancelar} onPress={cerrarEdicion}>
                  <Text style={styles.cancelarTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.guardar} onPress={saveStudent}>
                  <Ionicons name="checkmark" size={18} color="#fff" />
                  <Text style={styles.guardarTexto}>Guardar cambios</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: "#f6f8fb" },
  contenedor: { flex: 1, padding: 16 },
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
  subtitulo: { color: "#64748b", marginTop: 6, marginBottom: 14 },
  total: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#ede9fe",
    padding: 16,
    marginBottom: 14,
  },
  totalEtiqueta: { color: "#94a3b8", fontSize: 11, fontWeight: "500" },
  totalNumero: { fontSize: 26, fontWeight: "bold", color: "#0f172a", marginTop: 4 },
  error: {
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  errorModal: {
    backgroundColor: "#fef2f2",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  errorTexto: { color: "#b91c1c" },
  seccion: { fontSize: 18, fontWeight: "600", color: "#0f172a", marginTop: 6 },
  seccionDescripcion: { color: "#64748b", marginTop: 4, marginBottom: 12 },
  buscador: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  buscadorInput: { flex: 1, paddingVertical: 12, paddingLeft: 8, color: "#1e293b" },
  tarjeta: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#eef1f6",
    padding: 16,
    marginBottom: 12,
  },
  nombre: { fontSize: 16, fontWeight: "600", color: "#1e293b" },
  usuario: { color: "#64748b", fontSize: 12, marginTop: 2, marginBottom: 8 },
  dato: { color: "#475569", marginTop: 2 },
  fila: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  grado: {
    backgroundColor: "#f5f3ff",
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  gradoTexto: { color: "#6d28d9", fontWeight: "600", fontSize: 12 },
  editar: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 10,
  },
  editarTexto: { color: "#334155", fontWeight: "bold", marginLeft: 6 },
  borrar: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  borrarTexto: { color: "#b91c1c", fontWeight: "bold", marginLeft: 6 },
  vacio: { alignItems: "center", paddingVertical: 40 },
  vacioTitulo: { fontWeight: "600", color: "#334155", marginTop: 10 },
  vacioTexto: { color: "#64748b", marginTop: 4, textAlign: "center" },
  fondoModal: {
    flex: 1,
    backgroundColor: "rgba(2,6,23,0.5)",
    justifyContent: "center",
    padding: 16,
  },
  modal: { backgroundColor: "#fff", borderRadius: 24, padding: 20, maxHeight: "92%" },
  modalCabecera: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  modalIcono: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#f5f3ff",
    justifyContent: "center",
    alignItems: "center",
  },
  modalTitulo: { fontSize: 20, fontWeight: "bold", color: "#0f172a", marginTop: 10 },
  modalSubtitulo: { color: "#64748b", marginTop: 4, marginBottom: 8 },
  label: { fontWeight: "600", color: "#334155", marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 12,
    color: "#1e293b",
  },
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
  botones: {
    flexDirection: "row",
    justifyContent: "flex-end",
    borderTopWidth: 1,
    borderTopColor: "#eef1f6",
    marginTop: 16,
    paddingTop: 16,
  },
  cancelar: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 10,
  },
  cancelarTexto: { color: "#475569", fontWeight: "600" },
  guardar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#6d28d9",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  guardarTexto: { color: "#fff", fontWeight: "bold", marginLeft: 6 },
});