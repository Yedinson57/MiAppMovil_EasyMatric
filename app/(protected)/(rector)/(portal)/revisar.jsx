import { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Modal, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useRectorData } from "../../../../store/rectorStore";

const estadoColores = {
  Pendiente: { fondo: "#fffbeb", texto: "#b45309" },
  Aprobada: { fondo: "#ecfdf5", texto: "#047857" },
  Rechazada: { fondo: "#fef2f2", texto: "#b91c1c" },
};

// Convierte "2026-04-27" en "27/4/2026"
const formatearFecha = (fecha) => {
  const partes = fecha.split("-");
  return Number(partes[2]) + "/" + Number(partes[1]) + "/" + partes[0];
};

// Permite filtrar solicitudes y aprobarlas o rechazarlas como rector.
export default function RevisarMa() {
  const router = useRouter();
  const { data, error, updateData } = useRectorData();
  const [gradeFilter, setGradeFilter] = useState("Todos");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [documentToView, setDocumentToView] = useState(null);
  const [actionError, setActionError] = useState("");

  const applications = data.applications.filter(
    (application) =>
      (gradeFilter === "Todos" || application.grade === gradeFilter) &&
      (statusFilter === "Todos" || application.status === statusFilter)
  );

  const grades = ["Todos", ...new Set(data.applications.map((a) => a.grade))];
  const statuses = ["Todos", "Pendiente", "Aprobada", "Rechazada"];

  const handleDecision = async (application, status) => {
    setActionError("");

    const saved = await updateData((current) => {
      const currentApplication = current.applications.find((a) => a.id === application.id);
      if (!currentApplication || currentApplication.status !== "Pendiente") {
        return current;
      }

      const nextData = {
        ...current,
        applications: current.applications.map((item) =>
          item.id === application.id ? { ...item, status } : item
        ),
      };

      const yaEsEstudiante = current.students.some(
        (s) => s.applicationId === application.id
      );

      if (status === "Aprobada" && !yaEsEstudiante) {
        const studentNumber = String(current.students.length + 1).padStart(3, "0");
        nextData.students = [
          ...current.students,
          {
            applicationId: application.id,
            username: application.user,
            name: application.name,
            enrollmentId: "MAT-2026-" + studentNumber,
            grade: application.grade,
            age: application.age,
            gender: application.gender,
          },
        ];
      }
      return nextData;
    });

    if (!saved) {
      setActionError("No se pudo guardar la decisión. Inténtalo de nuevo.");
    }
  };

  return (
    <View style={styles.pantalla}>
      <ScrollView style={styles.contenedor} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.etiqueta}>
          <Ionicons name="clipboard-outline" size={14} color="#5b21b6" />
          <Text style={styles.etiquetaTexto}>GESTIÓN ACADÉMICA</Text>
        </View>

        <Text style={styles.titulo}>Revisar matrículas</Text>
        <Text style={styles.subtitulo}>
          Revisa documentos y decide sobre las solicitudes de ingreso.
        </Text>

        <View style={styles.visibles}>
          <Text style={styles.visiblesEtiqueta}>SOLICITUDES VISIBLES</Text>
          <Text style={styles.visiblesNumero}>{applications.length}</Text>
        </View>

        {(actionError !== "" || error !== "") && (
          <View style={styles.error}>
            <Text style={styles.errorTexto}>{actionError || error}</Text>
          </View>
        )}

        {!data.institution && (
          <View style={styles.aviso}>
            <Text style={styles.avisoTexto}>
              Registra primero la institución para asociar estas solicitudes a una sede.
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/(protected)/(rector)/(portal)/institucion")}
            >
              <Text style={styles.avisoLink}>Registrar institución</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.seccion}>Postulaciones recibidas</Text>
        <Text style={styles.seccionDescripcion}>
          Las decisiones aprobadas se agregan a estudiantes matriculados.
        </Text>

        <Text style={styles.filtroTitulo}>Filtrar por grado</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {grades.map((grade) => (
            <TouchableOpacity
              key={grade}
              style={[styles.chip, gradeFilter === grade && styles.chipActivo]}
              onPress={() => setGradeFilter(grade)}
            >
              <Text style={gradeFilter === grade ? styles.chipTextoActivo : styles.chipTexto}>
                {grade === "Todos" ? "Todos los grados" : grade}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.filtroTitulo}>Filtrar por estado</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {statuses.map((status) => (
            <TouchableOpacity
              key={status}
              style={[styles.chip, statusFilter === status && styles.chipActivo]}
              onPress={() => setStatusFilter(status)}
            >
              <Text style={statusFilter === status ? styles.chipTextoActivo : styles.chipTexto}>
                {status === "Todos" ? "Todos los estados" : status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={{ marginTop: 16 }}>
          {applications.map((application) => (
            <View key={application.id} style={styles.tarjeta}>
              <Text style={styles.nombre}>{application.name}</Text>
              <Text style={styles.usuario}>@{application.user}</Text>

              <Text style={styles.dato}>Grado / nivel: {application.grade}</Text>
              <Text style={styles.dato}>
                Fecha de envío: {formatearFecha(application.submittedAt)}
              </Text>

              <View style={styles.fila}>
                <View
                  style={[
                    styles.estado,
                    { backgroundColor: estadoColores[application.status].fondo },
                  ]}
                >
                  <Text
                    style={{
                      color: estadoColores[application.status].texto,
                      fontWeight: "600",
                      fontSize: 12,
                    }}
                  >
                    {application.status}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.verDocumento}
                  onPress={() => setDocumentToView(application)}
                >
                  <Ionicons name="document-outline" size={16} color="#6d28d9" />
                  <Text style={styles.verDocumentoTexto}>Ver documento</Text>
                </TouchableOpacity>
              </View>

              {application.status === "Pendiente" ? (
                <View style={styles.fila}>
                  <TouchableOpacity
                    style={styles.aprobar}
                    onPress={() => handleDecision(application, "Aprobada")}
                  >
                    <Ionicons name="checkmark" size={16} color="#fff" />
                    <Text style={styles.aprobarTexto}>Aprobar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.rechazar}
                    onPress={() => handleDecision(application, "Rechazada")}
                  >
                    <Ionicons name="close" size={16} color="#b91c1c" />
                    <Text style={styles.rechazarTexto}>Rechazar</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <Text style={styles.decision}>Decisión registrada</Text>
              )}
            </View>
          ))}

          {applications.length === 0 && (
            <Text style={styles.vacio}>
              No hay postulaciones para los filtros seleccionados.
            </Text>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={documentToView !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDocumentToView(null)}
      >
        <View style={styles.fondoModal}>
          <View style={styles.modal}>
            <View style={styles.modalCabecera}>
              <View style={styles.modalIcono}>
                <Ionicons name="document-outline" size={24} color="#6d28d9" />
              </View>
              <TouchableOpacity onPress={() => setDocumentToView(null)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalTitulo}>Documento de postulación</Text>

            {documentToView && (
              <View>
                <Text style={styles.modalTexto}>
                  <Text style={styles.negrita}>Postulante: </Text>
                  {documentToView.name}
                </Text>
                <Text style={styles.modalTexto}>
                  <Text style={styles.negrita}>Archivo: </Text>
                  {documentToView.document}
                </Text>
              </View>
            )}

            <View style={styles.modalAviso}>
              <Text style={styles.modalAvisoTexto}>
                Este registro de demostración no incluye el archivo PDF real.
              </Text>
            </View>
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
  visibles: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#ede9fe",
    padding: 16,
    marginBottom: 14,
  },
  visiblesEtiqueta: { color: "#94a3b8", fontSize: 11, fontWeight: "500" },
  visiblesNumero: { fontSize: 26, fontWeight: "bold", color: "#0f172a", marginTop: 4 },
  error: {
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  errorTexto: { color: "#b91c1c" },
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
  seccion: { fontSize: 18, fontWeight: "600", color: "#0f172a", marginTop: 6 },
  seccionDescripcion: { color: "#64748b", marginTop: 4, marginBottom: 12 },
  filtroTitulo: { color: "#475569", fontWeight: "600", marginTop: 8, marginBottom: 6 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#fff",
    borderRadius: 20,
    marginRight: 8,
  },
  chipActivo: { backgroundColor: "#6d28d9", borderColor: "#6d28d9" },
  chipTexto: { color: "#475569" },
  chipTextoActivo: { color: "#fff", fontWeight: "600" },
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
  estado: { borderRadius: 20, paddingVertical: 5, paddingHorizontal: 12, marginRight: 16 },
  verDocumento: { flexDirection: "row", alignItems: "center" },
  verDocumentoTexto: { color: "#6d28d9", fontWeight: "600", marginLeft: 6 },
  aprobar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#059669",
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 14,
    marginRight: 10,
  },
  aprobarTexto: { color: "#fff", fontWeight: "bold", marginLeft: 6 },
  rechazar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 14,
  },
  rechazarTexto: { color: "#b91c1c", fontWeight: "bold", marginLeft: 6 },
  decision: { color: "#94a3b8", fontSize: 12, marginTop: 12 },
  vacio: { textAlign: "center", color: "#64748b", paddingVertical: 30 },
  fondoModal: {
    flex: 1,
    backgroundColor: "rgba(2,6,23,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modal: { backgroundColor: "#fff", borderRadius: 24, padding: 22 },
  modalCabecera: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  modalIcono: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#f5f3ff",
    justifyContent: "center",
    alignItems: "center",
  },
  modalTitulo: { fontSize: 18, fontWeight: "bold", color: "#0f172a", marginBottom: 12 },
  modalTexto: { color: "#475569", marginBottom: 6 },
  negrita: { fontWeight: "bold" },
  modalAviso: {
    backgroundColor: "#fffbeb",
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
  },
  modalAvisoTexto: { color: "#92400e", lineHeight: 20 },
});