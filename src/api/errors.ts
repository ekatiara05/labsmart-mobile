import { isAxiosError } from 'axios';

import { ApiErrorBody, ApiFailure } from '@/types/api';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getFieldErrors(errors: unknown): Record<string, string> {
  if (!isRecord(errors)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(errors).flatMap(([field, messages]) => {
      if (!Array.isArray(messages)) {
        return [];
      }

      const message = messages.find((item): item is string => typeof item === 'string');
      return message ? [[field, message]] : [];
    }),
  );
}

export function getApiFailure(error: unknown, fallback: string): ApiFailure {
  if (isAxiosError<ApiErrorBody>(error)) {
    const body = error.response?.data;
    const fieldErrors = getFieldErrors(body?.errors);
    const responseMessage =
      typeof body?.message === 'string' ? body.message : undefined;

    if (responseMessage) {
      return { message: responseMessage, fieldErrors };
    }

    if (Object.keys(fieldErrors).length > 0) {
      return {
        message: Object.values(fieldErrors)[0],
        fieldErrors,
      };
    }

    if (!error.response) {
      return {
        message: 'Tidak dapat terhubung ke server. Periksa jaringan dan alamat API.',
        fieldErrors,
      };
    }
  }

  return { message: fallback, fieldErrors: {} };
}
