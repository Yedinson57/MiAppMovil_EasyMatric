import { Drawer } from "expo-router/drawer";
import InstitutionalDrawer, { BRAND } from "../../../../components/RoleDrawer";

const SCREEN_TITLES = {
  index: "Rector",
  institucion: "Institución",
  revisar: "Revisar matrículas",
  estudiantes: "Estudiantes",
  catalogo: "Catálogo académico",
  perfil: "Mi perfil",
};

const SCREEN_META = {
  index: { label: "Inicio", icon: "home-outline" },
  institucion: { label: "Institución", icon: "business-outline" },
  revisar: { label: "Revisar matrículas", icon: "clipboard-outline" },
  estudiantes: { label: "Estudiantes", icon: "people-outline" },
  catalogo: { label: "Catálogo académico", icon: "book-outline" },
  perfil: { label: "Mi perfil", icon: "person-outline" },
};

export default function RectorPortalLayout() {
  return (
    <Drawer
      drawerContent={(props) => (
        <InstitutionalDrawer {...props} screenMeta={SCREEN_META} />
      )}
      screenOptions={({ route }) => ({
        headerShown: true,
        drawerType: "front",
        headerStyle: { backgroundColor: BRAND },
        headerTintColor: "#fff",
        drawerStyle: { backgroundColor: "#FFFFFF", width: 300 },
        title: SCREEN_TITLES[route.name] ?? "Rector",
      })}
    >
      <Drawer.Screen
        name="index"
        options={{
          headerTitle: "Rector",
          title: "Rector",
          drawerLabel: "Inicio",
        }}
      />
      <Drawer.Screen name="institucion" options={{ title: "Institución" }} />
      <Drawer.Screen name="revisar" options={{ title: "Revisar matrículas" }} />
      <Drawer.Screen name="estudiantes" options={{ title: "Estudiantes" }} />
      <Drawer.Screen name="catalogo" options={{ title: "Catálogo académico" }} />
      <Drawer.Screen name="perfil" options={{ title: "Mi perfil" }} />
    </Drawer>
  );
}