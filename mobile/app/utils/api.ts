

import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE = process.env.EXPO_PUBLIC_API_URL;

export const apiFetch = async (
  url: string,
  options: RequestInit = {},
  token?: string | null
) => {
  const authToken = token ?? await AsyncStorage.getItem("driverToken");

  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(!isFormData && { "Content-Type": "application/json" }),
    ...(authToken && { Authorization: `Bearer ${authToken}` }),
    ...(options.headers as Record<string, string>),
  };

  console.log(`📡 API Call: ${API_BASE}${url}`);
  console.log(`🎫 Token: ${authToken ? authToken.substring(0, 20) + "..." : "none"}`);

  return fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });
};