import { create } from 'axios';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import { API_URL } from '@/config';

export const TOKEN_KEY = 'labsmart_auth_token';

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export function getAuthToken() {
  return authToken;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

export const api = create({
  baseURL: API_URL,
  headers: {
    Accept: 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  } else {
    delete config.headers.Authorization;
  }
  config.headers.Accept = 'application/json';
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      setAuthToken(null);
      if (Platform.OS !== 'web') {
        try {
          await SecureStore.deleteItemAsync(TOKEN_KEY);
        } catch (storageError) {
          console.error('Gagal menghapus token sesi:', storageError);
        }
      }
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);
