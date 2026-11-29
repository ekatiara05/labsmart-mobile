import { api } from '@/api/client';
import { ApiCollection, ApiResource, PaginatedResource } from '@/types/api';
import { Logbook, TeacherProfileResponse, TeacherStudent } from '@/types/teacher';

export interface LogbookFilters {
  tanggal?: string;
  student_id?: number;
  per_page?: number;
  page?: number;
}

export interface LogbookNotes {
  catatan_kegiatan: string | null;
  catatan_praktik_ibadah: string | null;
  catatan_ekskul: string | null;
  catatan_anak: string | null;
}

export interface CreateLogbookInput extends LogbookNotes {
  student_id: number;
  tanggal: string;
}

export async function getStudents(tanggal?: string): Promise<ApiCollection<TeacherStudent>> {
  const response = await api.get<ApiCollection<TeacherStudent>>('/teacher/students', {
    params: tanggal ? { tanggal } : undefined,
  });

  return response.data;
}

export async function getProfile(): Promise<TeacherProfileResponse> {
  const response = await api.get<TeacherProfileResponse>('/me');
  return response.data;
}

export async function getLogbooks(
  filters: LogbookFilters = {},
): Promise<PaginatedResource<Logbook>> {
  const response = await api.get<PaginatedResource<Logbook>>('/teacher/logbooks', {
    params: filters,
  });

  return response.data;
}

export async function createLogbook(input: CreateLogbookInput): Promise<Logbook> {
  const response = await api.post<ApiResource<Logbook>>('/teacher/logbooks', input);
  return response.data.data;
}

export async function updateLogbook(
  id: number,
  notes: LogbookNotes,
): Promise<Logbook> {
  const response = await api.put<ApiResource<Logbook>>(`/teacher/logbooks/${id}`, notes);
  return response.data.data;
}

export async function getLogbook(id: number): Promise<Logbook> {
  const response = await api.get<ApiResource<Logbook>>(`/teacher/logbooks/${id}`);
  return response.data.data;
}