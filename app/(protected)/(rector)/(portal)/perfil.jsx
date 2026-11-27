import { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Switch, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useRectorData } from "../../../../store/rectorStore";

// Representa una preferencia de notificación configurable por el rector.
function ProfilePreference({ label, enabled, onToggle }) {
  return (
    <View style={styles.preferencia}>
      <Text style={styles.preferenciaTexto}>{label}</Text>
      <Switch
        value={enabled}
        onValueChange={onToggle}
        trackColor={{ false: "#cbd5e1", true: "#7c3aed" }}
        thumbColor="#fff"
      />
    </View>
  );
}

// Agrupa información institucional o personal en una sección de perfil.
function DetailSection({ title, description, icon, details }) {
  return (
    <View style={styles.seccion}>
      <View style={styles.seccionCabecera}>
        <View style={styles.icono}>
          <Ionicons name={icon} size={22} color="#7c3aed" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.seccionTitulo}>{title}</Text>
          <Text style={styles.seccionDescripcion}>{description}</Text>
        </View>
      </View>

      {details.map((detail) => (
        <View key={detail.label} style={styles.dato}>
          <Text style={styles.datoEtiqueta}>{detail.label.toUpperCase()}</Text>
          <Text style={styles.datoValor}>{detail.value || "No registrado"}</Text>
        </View>
      ))}
    </View>
  );
}

// Resume los datos del rector, su institución y el estado de las matrículas.
export default function PerfilRec() {
  const router = useRouter();
  const { data, error } = useRectorData();
  const [applicationAlerts, setApplicationAlerts] = useState(true);
  const [weeklyReports, setWeeklyReports] = useState(false);

  const institution = data.institution;
  const approvedApplications = data.applications.filter((a) => a.status === "Aprobada").length;
  const pendingApplications = data.applications.filter((a) => a.status === "Pendiente").length;

  const rectorDetails = [
    { label: "Nombre del rector", value: "No registrado" },
    { label: "Cargo", value: "Rector institucional" },
    { label: "Documento de identidad", value: "No registrado" },
    { label: "Correo de contacto", value: institution?.email },
    { label: "Teléfono de contacto", value: institution?.phone },
  ];

  const institutionDetails = [
    { label: "Institución educativa", value: institution?.name },
    { label: "NIT institucional", value: institution?.nit },
    { label: "Teléfono de oficina", value: institution?.phone },
    { label: "Correo institucional", value: institution?.email },
    { label: "Dirección", value: institution?.address },
  ];

  const cerrarSesion = () => {
    // Si en tu login guardas la sesión, bórrala aquí igual que en el perfil del admin
    router.replace("/(auth)/login");
  };

  return (
    <ScrollView style={styles.contenedor} contentContainerStyle={{ paddingBottom: 40 }}>
      {error !== "" && (
        <View style={styles.error}>
          <Text style={styles.errorTexto}>{error}</Text>
        </View>
      )}

      <View style={styles.cabecera}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={64} color="#7c3aed" />
        </View>

        <View style={styles.activa}>
          <View style={styles.punto} />
          <Text style={styles.activaTexto}>Cuenta activa</Text>
        </View>

        <View style={styles.etiqueta}>
          <Ionicons name="business" size={14} color="#6d28d9" />
          <Text style={styles.etiquetaTexto}>Perfil rector</Text>
        </View>

        <Text style={styles.titulo}>Rector institucional</Text>
        <Text style={styles.nombreInstitucion}>
          {institution?.name || "Institución sin registrar"}
        </Text>

        <View style={styles.filaDireccion}>
          <Ionicons name="location" size={16} color="#8b5cf6" />
          <Text style={styles.direccion}>
            {institution?.address || "Dirección pendiente"}
          </Text>
        </View>
      </View>

      <DetailSection
        title="Datos del rector"
        description="Información de contacto y cargo asociada a esta cuenta."
        icon="card-outline"
        details={rectorDetails}
      />

      <DetailSection
        title="Institución vinculada"
        description="Datos institucionales registrados para tu gestión."
        icon="business-outline"
        details={institutionDetails}
      />

      <View style={styles.seccion}>
        <View style={styles.seccionCabecera}>
          <View style={styles.icono}>
            <Ionicons name="stats-chart-outline" size={22} color="#7c3aed" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.seccionTitulo}>Mi actividad</Text>
            <Text style={styles.seccionDescripcion}>Resumen de la gestión de matrículas.</Text>
          </View>
        </View>

        <View style={styles.actividad}>
          <Text style={styles.actividadTexto}>Matrículas pendientes</Text>
          <Text style={styles.actividadNumero}>{pendingApplications}</Text>
        </View>

        <View style={styles.actividad}>
          <Text style={styles.actividadTexto}>Matrículas aprobadas</Text>
          <Text style={styles.actividadNumero}>{approvedApplications}</Text>
        </View>

        <TouchableOpacity
          style={styles.enlaceMorado}
          onPress={() => router.push("/(protected)/(rector)/(portal)/revisar")}
        >
          <Text style={styles.enlaceMoradoTexto}>Revisar solicitudes</Text>
          <Ionicons name="arrow-up-outline" size={16} color="#5b21b6" />
        </TouchableOpacity>
      </View>

      <View style={styles.seccion}>
        <View style={styles.seccionCabecera}>
          <View style={[styles.icono, { backgroundColor: "#ecfdf5" }]}>
            <Ionicons name="shield-checkmark-outline" size={22} color="#059669" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.seccionTitulo}>Seguridad</Text>
            <Text style={styles.seccionDescripcion}>Mantén protegida tu cuenta.</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.enlaceGris}
          onPress={() => router.push("/(auth)/forgot_password")}
        >
          <Text style={styles.enlaceGrisTexto}>Cambiar contraseña</Text>
          <Ionicons name="chevron-forward" size={16} color="#334155" />
        </TouchableOpacity>
      </View>

      <View style={styles.seccion}>
        <View style={styles.seccionCabecera}>
          <View style={[styles.icono, { backgroundColor: "#fffbeb" }]}>
            <Ionicons name="options-outline" size={22} color="#d97706" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.seccionTitulo}>Preferencias</Text>
            <Text style={styles.seccionDescripcion}>Configura tus avisos de gestión.</Text>
          </View>
        </View>

        <ProfilePreference
          label="Alertas de nuevas postulaciones"
          enabled={applicationAlerts}
          onToggle={() => setApplicationAlerts(!applicationAlerts)}
        />
        <ProfilePreference
          label="Resumen semanal"
          enabled={weeklyReports}
          onToggle={() => setWeeklyReports(!weeklyReports)}
        />
      </View>

      <TouchableOpacity style={styles.cerrarSesion} onPress={cerrarSesion}>
        <Ionicons name="log-out-outline" size={20} color="#fff" />
        <Text style={styles.cerrarSesionTexto}>Cerrar sesión</Text>
      </TouchableOpacity>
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
  cabecera: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
  },
  avatar: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "#ede9fe",
    borderWidth: 4,
    borderColor: "#f5f3ff",
    justifyContent: "center",
    alignItems: "center",
  },
  activa: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginTop: 14,
  },
  punto: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#10b981", marginRight: 6 },
  activaTexto: { color: "#334155", fontSize: 12, fontWeight: "600" },
  etiqueta: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f3ff",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginTop: 16,
  },
  etiquetaTexto: { color: "#6d28d9", fontSize: 12, fontWeight: "600", marginLeft: 6 },
  titulo: { fontSize: 26, fontWeight: "600", color: "#0f172a", marginTop: 12, textAlign: "center" },
  nombreInstitucion: { color: "#6d28d9", fontWeight: "600", marginTop: 8, textAlign: "center" },
  filaDireccion: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  direccion: { color: "#64748b", marginLeft: 6 },
  seccion: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
  },
  seccionCabecera: { flexDirection: "row", alignItems: "flex-start", marginBottom: 16 },
  icono: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#f5f3ff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  seccionTitulo: { fontSize: 17, fontWeight: "600", color: "#0f172a" },
  seccionDescripcion: { color: "#64748b", marginTop: 4, lineHeight: 18 },
  dato: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#eef1f6",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  datoEtiqueta: { color: "#94a3b8", fontSize: 11, fontWeight: "500" },
  datoValor: { color: "#334155", fontWeight: "600", marginTop: 6 },
  actividad: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#eef1f6",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  actividadTexto: { color: "#475569" },
  actividadNumero: { fontSize: 18, fontWeight: "bold", color: "#0f172a" },
  enlaceMorado: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f5f3ff",
    borderWidth: 1,
    borderColor: "#ddd6fe",
    borderRadius: 12,
    padding: 14,
  },
  enlaceMoradoTexto: { color: "#5b21b6", fontWeight: "600" },
  enlaceGris: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 14,
  },
  enlaceGrisTexto: { color: "#334155", fontWeight: "600" },
  preferencia: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  preferenciaTexto: { flex: 1, color: "#475569", marginRight: 12 },
  cerrarSesion: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#dc2626",
    borderRadius: 14,
    padding: 14,
  },
  cerrarSesionTexto: { color: "#fff", fontWeight: "bold", marginLeft: 8 },
});