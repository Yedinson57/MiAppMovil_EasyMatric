import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "easymatric.rector";

const initialData = {
  institution: null,
  applications: [
    { id: 1, user: "ana.rodriguez", name: "Ana Rodríguez", grade: "Preescolar", document: "documento-ana.pdf", submittedAt: "2026-04-27", status: "Pendiente", age: 5, gender: "Femenino" },
    { id: 2, user: "breiner.perez", name: "Breiner Pérez", grade: "6°", document: "documento-breiner.pdf", submittedAt: "2026-04-26", status: "Pendiente", age: 11, gender: "Masculino" },
    { id: 3, user: "valentina.ospina", name: "Valentina Ospina", grade: "8°", document: "documento-valentina.pdf", submittedAt: "2026-04-26", status: "Pendiente", age: 13, gender: "Femenino" },
    { id: 4, user: "carlos.mendoza", name: "Carlos Andrés Mendoza", grade: "3°", document: "documento-carlos.pdf", submittedAt: "2026-04-25", status: "Pendiente", age: 8, gender: "Masculino" },
    { id: 5, user: "angie.ortiz", name: "Angie Marcela Ortiz", grade: "Preescolar", document: "documento-angie.pdf", submittedAt: "2026-04-24", status: "Pendiente", age: 5, gender: "Femenino" },
  ],
  students: [],
  catalog: [],
};

const getInitialData = () => ({
  ...initialData,
  applications: initialData.applications.map((application) => ({ ...application })),
});

export const readRectorData = async () => {
  const savedData = await AsyncStorage.getItem(STORAGE_KEY);
  if (savedData) {
    return { ...getInitialData(), ...JSON.parse(savedData) };
  }
  return getInitialData();
};

export const updateRectorData = async (update) => {
  const currentData = await readRectorData();
  const nextData = update(currentData);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
  return nextData;
};

export const useRectorData = () => {
  const [data, setData] = useState(getInitialData());
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Carga los datos cada vez que la pantalla se abre
  useFocusEffect(
    useCallback(() => {
      const cargar = async () => {
        try {
          const guardados = await readRectorData();
          setData(guardados);
          setError("");
        } catch (storageError) {
          console.error("No se pudieron cargar los datos del rector.", storageError);
          setData(getInitialData());
          setError("No se pudieron cargar los datos guardados. Inténtalo de nuevo.");
        }
        setLoading(false);
      };
      cargar();
    }, [])
  );

  const updateData = useCallback(async (update) => {
    try {
      const nuevos = await updateRectorData(update);
      setData(nuevos);
      setError("");
      return true;
    } catch (storageError) {
      console.error("No se pudieron guardar los datos del rector.", storageError);
      setError("No se pudieron guardar los cambios. Inténtalo de nuevo.");
      return false;
    }
  }, []);

  return { data, error, loading, updateData, setError };
};

export const schoolGrades = [
  "Preescolar",
  "1°",
  "2°",
  "3°",
  "4°",
  "5°",
  "6°",
  "7°",
  "8°",
  "9°",
  "10°",
  "11°",
];