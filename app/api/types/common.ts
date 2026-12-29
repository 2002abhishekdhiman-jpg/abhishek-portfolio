export type AdminRole = "admin" | "editor";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  tokenVersion?: number;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type PaginatedResult<T> = {
  items: T[];
  meta: PaginationMeta;
};
