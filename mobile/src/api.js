import * as SecureStore from 'expo-secure-store';

const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3000').replace(/\/$/, '');

export async function saveToken(token) {
  if (token) await SecureStore.setItemAsync('roomcart_token', token);
}

export async function clearToken() {
  await SecureStore.deleteItemAsync('roomcart_token');
}

export async function request(path, options = {}) {
  const token = await SecureStore.getItemAsync('roomcart_token');
  const headers = {
    'Content-Type': 'application/json',
    'X-Client-Type': 'mobile',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error(`Cannot reach the backend at ${API_URL}. Check that the server is running and the phone/emulator can reach your computer.`);
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || payload.detail || `Request failed (${response.status})`);
  return payload;
}
