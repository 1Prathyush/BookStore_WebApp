export interface Result<T> {
  errors?: string[] | null;
  response?: T | null;
  isError?: boolean;
}

export interface PagedResult<T> extends Result<T> {
  totalCount?: number;
}

export interface CommonIdRequest {
  id: number | null;
}

export interface CommonStringIdRequest {
  id: string;
}
