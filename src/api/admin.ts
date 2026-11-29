import { api } from '@/api/client';
import { AdminSummary } from '@/types/admin';

export async function getSummary(): Promise<AdminSummary> {
  const response = await api.get<AdminSummary>('/admin/summary');
  return response.data;
}
