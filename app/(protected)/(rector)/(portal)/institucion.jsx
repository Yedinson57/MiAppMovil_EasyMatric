import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import api from "../../../../store/services/api";
import { useRectorData } from "../../../../store/rectorStore";

const AZUL = "#14304f";
const cloudinaryCloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const cloudinaryUploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

const emptyForm = {
  name_institution: "",
  email_institution: "",
  phone_institution: "",
  address_institution: "",
  description_institution: "",
  nit: "",
  city: "",
  class_start_date: "",
  class_end_date: "",
};

const normalizeInstitution = (institution) => ({
  ...institution,
  name: institution.name_institution || institution.name || "",
  email: institution.email_institution || institution.email || "",
  phone: institution.phone_institution || institution.phone || "",
  address: institution.address_institution || institution.address || "",
  description: institution.description_institution || institution.description || "",
  city: institution.city || "",
  nit: institution.nit || "",
  imagen_url: institution.imagen_url || "",
  class_start_date: institution.class_start_date || "",
  class_end_date: institution.class_end_date || "",
});

const getInstitutions = (responseData) => {
  if (Array.isArray(responseData)) return responseData;
  if (Array.isArray(responseData?.data)) return responseData.data;
  if (Array.isArray(responseData?.institutions)) return responseData.institutions;
  if (responseData?.data && typeof responseData.data === "object") return [responseData.data];
  if (responseData?.institution) return [responseData.institution];

  throw new Error("El servidor devolvió una respuesta inesperada al consultar las instituciones.");
};

const requestInstitution = async () => {
  const response = await api.get("/institutions/list");
  const institutions = getInstitutions(response.data);
  return institutions[0] ? normalizeInstitution(institutions[0]) : null;
};

const getErrorMessage = (error, fallback) => {
  const validationErrors = error.response?.data?.errors;
  const firstValidationError = validationErrors && Object.values(validationErrors).flat()[0];

  return firstValidationError || error.response?.data?.message || error.message || fallback;
};

// Campo de texto con su etiqueta
function Campo({ etiqueta, ...propiedades }) {
  return (
    <View style={styles.campo}>
      <Text style={styles.label}>{etiqueta}</Text>
      <TextInput style={styles.input} placeholderTextColor="#94a3b8" {...propiedades} />
    </View>
  );
}

export default function RegistrarIns() {
  const { data } = useRectorData();
  const [institution, setInstitution] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [logo, setLogo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const pendientes = data.applications.filter((a) => a.status === "Pendiente").length;
  const aprobadas = data.applications.filter((a) => a.status === "Aprobada").length;

  const loadInstitution = async () => {
    setLoading(true);
    setError("");

    try {
      setInstitution(await requestInstitution());
    } catch (loadError) {
      console.error("Error al consultar las instituciones:", loadError);
      setError(getErrorMessage(loadError, "No se pudieron cargar las instituciones."));
    }

    setLoading(false);
  };

  useEffect(() => {
    loadInstitution();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      setInstitution(await requestInstitution());
      setError("");
    } catch (refreshError) {
      setError(getErrorMessage(refreshError, "No se pudo actualizar la información."));
    }

    setRefreshing(false);
  };

  const cambiar = (nombre, valor) => {
    setForm({ ...form, [nombre]: valor });
  };

  const elegirLogo = async () => {
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });

    if (!resultado.canceled) {
      setLogo(resultado.assets[0]);
    }
  };

  const handleSubmit = async () => {
    setError("");

    if (!cloudinaryCloudName || !cloudinaryUploadPreset) {
      setError("Configura EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME y EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET para subir el logo.");
      return;
    }

    const hayCamposVacios = Object.values(form).some((valor) => valor.trim() === "");
    if (hayCamposVacios) {
      setError("Completa todos los campos de la institución.");
      return;
    }

    if (!logo) {
      setError("Selecciona el logo de la institución.");
      return;
    }

    setSubmitting(true);

    try {
      const uploadData = new FormData();
      uploadData.append("file", {
        uri: logo.uri,
        type: logo.mimeType || "image/jpeg",
        name: logo.fileName || "logo.jpg",
      });
      uploadData.append("upload_preset", cloudinaryUploadPreset);

      const uploadResponse = await fetch(
        "https://api.cloudinary.com/v1_1/" + encodeURIComponent(cloudinaryCloudName) + "/image/upload",
        { method: "POST", body: uploadData }
      );
      const uploadResult = await uploadResponse.json();

      if (!uploadResponse.ok || !uploadResult.secure_url || !uploadResult.public_id) {
        throw new Error(uploadResult.error?.message || "Cloudinary no pudo subir el logo.");
      }

      const payload = {
        ...form,
        imagen_url: uploadResult.secure_url,
        imagen_public_id: uploadResult.public_id,
      };
      const response = await api.post("/institutions/store", payload);
      const createdInstitution = response.data?.institution || response.data?.data || payload;

      setInstitution(normalizeInstitution(createdInstitution));
    } catch (submitError) {
      console.error("Error al registrar la institución:", submitError);
      setError(getErrorMessage(submitError, "No se pudo registrar la institución."));
    }

    setSubmitting(false);
  };

  const campos = institution
    ? [
        ["NIT", institution.nit],
        ["Teléfono", institution.phone],
        ["Correo institucional", institution.email],
        ["Descripción", institution.description],
        ["Inicio de clases", institution.class_start_date],
        ["Fin de clases", institution.class_end_date],
      ]
    : [];

  return (
    <ScrollView
      style={styles.contenedor}
      contentContainerStyle={{ paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.titulo}>
        {institution ? "Mi institución" : "Registrar institución"}
      </Text>
      <Text style={styles.subtitulo}>
        {institution
          ? "La institución asociada a tu cuenta y sus datos registrados."
          : "Registra una sola institución para habilitar la gestión de matrículas y estudiantes."}
      </Text>

      {error !== "" && (
        <View style={styles.error}>
          <Text style={styles.errorTexto}>{error}</Text>
        </View>
      )}

      {loading ? (
        <View style={styles.tarjeta}>
          <View style={styles.cargando}>
            <ActivityIndicator color={AZUL} />
            <Text style={styles.cargandoTexto}>Cargando información de instituciones...</Text>
          </View>
        </View>
      ) : error !== "" && !institution ? (
        <TouchableOpacity style={styles.boton} onPress={loadInstitution}>
          <Text style={styles.botonTexto}>Reintentar consulta</Text>
        </TouchableOpacity>
      ) : institution ? (
        <View>
          <View style={styles.tarjeta}>
            <View style={styles.cabecera}>
              <View style={styles.insignia}>
                <Ionicons name="checkmark-circle" size={14} color="#fff" />
                <Text style={styles.insigniaTexto}>Institución registrada</Text>
              </View>

              <View style={styles.filaLogo}>
                {institution.imagen_url !== "" && (
                  <Image source={{ uri: institution.imagen_url }} style={styles.logoGrande} />
                )}
                <Text style={styles.nombreInstitucion}>{institution.name}</Text>
              </View>

              <View style={styles.filaDireccion}>
                <Ionicons name="location" size={14} color="#cbd5e1" />
                <Text style={styles.direccion}>
                  {institution.address}
                  {institution.city ? ", " + institution.city : ""}
                </Text>
              </View>
            </View>

            <View style={styles.datos}>
              {campos.map(([etiqueta, valor]) => (
                <View key={etiqueta} style={styles.dato}>
                  <Text style={styles.datoEtiqueta}>{etiqueta.toUpperCase()}</Text>
                  <Text style={styles.datoValor}>{valor || "—"}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.resumen}>
            <Text style={styles.resumenTitulo}>Resumen de gestión</Text>

            <View style={styles.resumenFila}>
              <View style={styles.resumenItem}>
                <Text style={styles.resumenNumero}>{pendientes}</Text>
                <Text style={styles.resumenEtiqueta}>Pendientes</Text>
              </View>
              <View style={styles.resumenItem}>
                <Text style={styles.resumenNumero}>{aprobadas}</Text>
                <Text style={styles.resumenEtiqueta}>Aprobadas</Text>
              </View>
              <View style={styles.resumenItem}>
                <Text style={styles.resumenNumero}>{data.catalog.length}</Text>
                <Text style={styles.resumenEtiqueta}>Grados</Text>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.tarjeta}>
          <View style={styles.formulario}>
            <View style={styles.formCabecera}>
              <View style={styles.formIcono}>
                <Ionicons name="business-outline" size={22} color={AZUL} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.formTitulo}>Datos institucionales</Text>
                <Text style={styles.formSubtitulo}>
                  Completa la información oficial de tu institución.
                </Text>
              </View>
            </View>

            <Campo
              etiqueta="Nombre de la institución"
              placeholder="Institución Educativa"
              value={form.name_institution}
              onChangeText={(v) => cambiar("name_institution", v)}
            />
            <Campo
              etiqueta="NIT"
              placeholder="900.123.456-7"
              value={form.nit}
              onChangeText={(v) => cambiar("nit", v)}
            />
            <Campo
              etiqueta="Correo institucional"
              placeholder="contacto@institucion.edu.co"
              keyboardType="email-address"
              autoCapitalize="none"
              value={form.email_institution}
              onChangeText={(v) => cambiar("email_institution", v)}
            />
            <Campo
              etiqueta="Teléfono"
              placeholder="602 000 0000"
              keyboardType="phone-pad"
              value={form.phone_institution}
              onChangeText={(v) => cambiar("phone_institution", v)}
            />
            <Campo
              etiqueta="Ciudad"
              placeholder="Ciudad"
              value={form.city}
              onChangeText={(v) => cambiar("city", v)}
            />
            <Campo
              etiqueta="Dirección"
              placeholder="Dirección de la institución"
              value={form.address_institution}
              onChangeText={(v) => cambiar("address_institution", v)}
            />
            <Campo
              etiqueta="Fecha de inicio de clases"
              placeholder="AAAA-MM-DD (ej: 2026-02-01)"
              value={form.class_start_date}
              onChangeText={(v) => cambiar("class_start_date", v)}
            />
            <Campo
              etiqueta="Fecha de fin de clases"
              placeholder="AAAA-MM-DD (ej: 2026-11-30)"
              value={form.class_end_date}
              onChangeText={(v) => cambiar("class_end_date", v)}
            />
            <Campo
              etiqueta="Descripción institucional"
              placeholder="Reseña, enfoque educativo y niveles ofrecidos"
              multiline
              style={{ height: 100, textAlignVertical: "top" }}
              value={form.description_institution}
              onChangeText={(v) => cambiar("description_institution", v)}
            />

            <Text style={styles.label}>Logo de la institución</Text>
            <TouchableOpacity style={styles.botonLogo} onPress={elegirLogo}>
              <Ionicons name="image-outline" size={20} color={AZUL} />
              <Text style={styles.botonLogoTexto}>
                {logo ? "Cambiar logo" : "Elegir logo de la galería"}
              </Text>
            </TouchableOpacity>

            {logo && <Image source={{ uri: logo.uri }} style={styles.vistaPrevia} />}

            <Text style={styles.nota}>
              El logo se subirá a Cloudinary y los datos de la institución se guardarán en Laravel.
            </Text>

            <TouchableOpacity
              style={[styles.boton, submitting && { opacity: 0.6 }]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              <Text style={styles.botonTexto}>
                {submitting ? "Subiendo y registrando..." : "Registrar institución"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#f6f8fb", padding: 20 },
  titulo: { fontSize: 26, fontWeight: "bold", color: AZUL },
  subtitulo: { color: "#64748b", marginTop: 4, marginBottom: 18, lineHeight: 20 },
  error: {
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  errorTexto: { color: "#b91c1c" },
  tarjeta: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e5e9f0",
    overflow: "hidden",
  },
  cargando: { alignItems: "center", padding: 28 },
  cargandoTexto: { color: "#64748b", marginTop: 10 },
  cabecera: { backgroundColor: AZUL, padding: 20 },
  insignia: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  insigniaTexto: { color: "#fff", fontSize: 12, fontWeight: "600", marginLeft: 6 },
  filaLogo: { flexDirection: "row", alignItems: "center", marginTop: 14 },
  logoGrande: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.5)",
    marginRight: 14,
  },
  nombreInstitucion: { flex: 1, color: "#fff", fontSize: 22, fontWeight: "bold" },
  filaDireccion: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  direccion: { color: "#cbd5e1", marginLeft: 6, flex: 1 },
  datos: { padding: 16 },
  dato: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#eef1f6",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  datoEtiqueta: { color: "#94a3b8", fontSize: 11, fontWeight: "500" },
  datoValor: { color: "#1e293b", fontWeight: "600", marginTop: 6 },
  resumen: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e5e9f0",
    padding: 18,
    marginTop: 16,
  },
  resumenTitulo: { fontSize: 17, fontWeight: "600", color: AZUL, marginBottom: 14 },
  resumenFila: { flexDirection: "row", justifyContent: "space-between" },
  resumenItem: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    paddingVertical: 14,
    marginHorizontal: 4,
  },
  resumenNumero: { fontSize: 24, fontWeight: "bold", color: AZUL },
  resumenEtiqueta: { color: "#64748b", fontSize: 12, marginTop: 2 },
  formulario: { padding: 18 },
  formCabecera: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  formIcono: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#eef2f7",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  formTitulo: { fontSize: 17, fontWeight: "600", color: AZUL },
  formSubtitulo: { color: "#64748b", marginTop: 2, lineHeight: 18 },
  campo: { marginTop: 4 },
  label: { fontWeight: "600", color: "#334155", marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 12,
    color: "#1e293b",
  },
  botonLogo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eef2f7",
    borderRadius: 12,
    padding: 12,
  },
  botonLogoTexto: { color: AZUL, fontWeight: "600", marginLeft: 8 },
  vistaPrevia: {
    width: 96,
    height: 96,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginTop: 12,
  },
  nota: { color: "#64748b", fontSize: 12, marginTop: 18, lineHeight: 18 },
  boton: {
    backgroundColor: AZUL,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginTop: 14,
  },
  botonTexto: { color: "#fff", fontWeight: "bold" },
});