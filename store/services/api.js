import axios from 'axios';
import { Platform } from 'react-native';

const API_PORT = 8000;

const getApiBaseURL = () => {
  // Expo Web
  if (Platform.OS === 'web') {
    return `http://127.0.0.1:${API_PORT}/v1`;
  }

  // Android Emulator
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${API_PORT}/v1`;
  }

  // iOS Simulator
  return `http://127.0.0.1:${API_PORT}/v1`;
};

const api = axios.create({
  baseURL: getApiBaseURL(),
  timeout: 15000,
});

export default api;