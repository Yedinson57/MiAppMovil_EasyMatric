import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useRectorData } from "../../../../store/rectorStore";

// Resume la gestión de matrículas, estudiantes e institución para el rector.
export default function RectorDashboard() {
  const router = useRouter();
  const { data, error } = useRectorData();

  const pending = data.applications.filter((a) => a.status === "Pendiente").length;
  const approved = data.applications.filter((a) => a.status === "Aprobada").length;
  const rejected = data.applications.filter((a) => a.status === "Rechazada").length;

  const metrics = [
    { label: "Pendientes de revisión", value: pending, icon: "hourglass-outline", fondo: "#fffbeb", color: "#b45309" },
    { label: "Matrículas aprobadas", value: approved, icon: "checkmark-circle-outline", fondo: "#ecfdf5", color: "#047857" },
    { label: "Solicitudes rechazadas", value: rejected, icon: "close-circle-outline", fondo: "#fef2f2", color: "#b91c1c" },
    { label: "Grados con asignaturas", value: data.catalog.length, icon: "bookmarks-outline", fondo: "#f5f3ff", color: "#6d28d9" },
  ];

  const accesos = [
    {
      ruta: "institucion",
      titulo: data.institution ? "Ver institución" : "Registrar institución",
      descripcion: "Consulta la información institucional.",
      icon: "business-outline",
      fondo: "#f5f3ff",
      color: "#6d28d9",
    },
    {
      ruta: "revisar",
      titulo: "Revisar matrículas",
      descripcion: "Aprueba o rechaza postulaciones.",
      icon: "clipboard-outline",
      fondo: "#fffbeb",
      color: "#b45309",
    },
    {
      ruta: "estudiantes",
      titulo: "Estudiantes",
      descripcion: "Administra a los estudiantes aprobados.",
      icon: "people-outline",
      fondo: "#ecfdf5",
      color: "#047857",
    },
    {
      ruta: "catalogo",
      titulo: "Catálogo académico",
      descripcion: "Organiza asignaturas por grado.",
      icon: "book-outline",
      fondo: "#eff6ff",
      color: "#1d4ed8",
    },
  ];

  const ir = (ruta) => {
    router.push("/(protected)/(rector)/(portal)/" + ruta);
  };

  return (
    <ScrollView style={styles.contenedor} contentContainerStyle={{ paddingBottom: 30 }}>
      {error !== "" && (
        <View style={styles.error}>
          <Text style={styles.errorTexto}>{error}</Text>
        </View>
      )}

      <View style={styles.hero}>
        <View style={styles.etiquetaHero}>
          <Ionicons name="business" size={14} color="#ede9fe" />
          <Text style={styles.etiquetaTexto}>Portal del rector</Text>
        </View>

        <Text style={styles.heroTitulo}>
          {data.institution
            ? "Bienvenido, " + data.institution.name
            : "Gestiona tu institución educativa"}
        </Text>

        <Text style={styles.heroDescripcion}>
          Administra postulaciones, estudiantes matriculados y oferta académica desde un solo lugar.
        </Text>

        {!data.institution && (
          <TouchableOpacity style={styles.botonHero} onPress={() => ir("institucion")}>
            <Ionicons name="add-circle-outline" size={18} color="#5b21b6" />
            <Text style={styles.botonHeroTexto}>Registrar institución</Text>
          </TouchableOpacity>
        )}
      </View>

      {metrics.map((metric) => (
        <View key={metric.label} style={styles.metrica}>
          <View style={[styles.icono, { backgroundColor: metric.fondo }]}>
            <Ionicons name={metric.icon} size={24} color={metric.color} />
          </View>
          <View>
            <Text style={styles.metricaEtiqueta}>{metric.label}</Text>
            <Text style={styles.metricaValor}>{metric.value}</Text>
          </View>
        </View>
      ))}

      <Text style={styles.seccion}>Accesos rápidos</Text>
      <Text style={styles.seccionDescripcion}>
        Continúa con la gestión de tu comunidad educativa.
      </Text>

      {accesos.map((item) => (
        <TouchableOpacity key={item.ruta} style={styles.acceso} onPress={() => ir(item.ruta)}>
          <View style={[styles.icono, { backgroundColor: item.fondo }]}>
            <Ionicons name={item.icon} size={22} color={item.color} />
          </View>
          <Text style={styles.accesoTitulo}>{item.titulo}</Text>
          <Text style={styles.accesoDescripcion}>{item.descripcion}</Text>
          <Text style={styles.abrir}>Abrir →</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#f6f8fb", padding: 16 },
  error: {
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  errorTexto: { color: "#b91c1c" },
  hero: {
    backgroundColor: "#4c1d95",
    borderRadius: 24,
    padding: 22,
    marginBottom: 16,
  },
  etiquetaHero: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  etiquetaTexto: { color: "#ede9fe", fontSize: 12, fontWeight: "bold", marginLeft: 6 },
  heroTitulo: { color: "#fff", fontSize: 24, fontWeight: "bold", marginTop: 14 },
  heroDescripcion: { color: "#ede9fe", marginTop: 8, lineHeight: 22 },
  botonHero: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 18,
  },
  botonHeroTexto: { color: "#5b21b6", fontWeight: "bold", marginLeft: 8 },
  metrica: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#eef1f6",
  },
  icono: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  metricaEtiqueta: { color: "#64748b", fontSize: 12 },
  metricaValor: { fontSize: 24, fontWeight: "bold", color: "#0f172a", marginTop: 2 },
  seccion: { fontSize: 20, fontWeight: "bold", color: "#0f172a", marginTop: 10 },
  seccionDescripcion: { color: "#64748b", marginTop: 4, marginBottom: 14 },
  acceso: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#eef1f6",
  },
  accesoTitulo: { fontSize: 16, fontWeight: "600", color: "#0f172a", marginTop: 12 },
  accesoDescripcion: { color: "#64748b", marginTop: 6 },
  abrir: { color: "#6d28d9", fontWeight: "bold", marginTop: 12 },
});