export interface ApiResource<T> {
  data: T;
}

export interface ApiCollection<T> {
  data: T[];
  meta?: Record<string, unknown>;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PaginatedResource<T> {
  data: T[];
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: PaginationMeta;
}

export interface ApiErrorBody {
  message?: unknown;
  errors?: unknown;
}

export interface ApiFailure {
  message: string;
  fieldErrors: Record<string, string>;
}
