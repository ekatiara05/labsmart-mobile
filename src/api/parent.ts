import { api } from '@/api/client';
import { ApiCollection, ApiResource, PaginatedResource } from '@/types/api';
import { Child } from '@/types/parent';
import { Logbook } from '@/types/teacher';

export async function getChildren(): Promise<ApiCollection<Child>> {
  const response = await api.get<ApiCollection<Child>>('/parent/children');
  return response.data;
}

export async function getChildLogbooks(
  studentId: number,
  page = 1,
  perPage = 15,
): Promise<PaginatedResource<Logbook>> {
  const response = await api.get<PaginatedResource<Logbook>>(
    `/parent/children/${studentId}/logbooks`,
    { params: { page, per_page: perPage } },
  );

  return response.data;
}

export async function getChildLogbook(id: number): Promise<Logbook> {
  const response = await api.get<ApiResource<Logbook>>(`/parent/logbooks/${id}`);
  return response.data.data;
}