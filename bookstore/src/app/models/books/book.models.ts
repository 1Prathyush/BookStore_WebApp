import { PagedResult, Result } from '../common/common.models';

export interface BookSearchRequest {
  bookName?: string;
  author?: string;
  genre?: string;
  orderBy?: string;
  skip?: number;
  take?: number;
}

export interface BookDetailsResponse {
  id: number;
  name?: string;
  description?: string;
  author?: string;
  price?: number;
  genre?: string;
  rating?: number;
  publisher?: string;
  publishedDate?: string;
  stockQuantity?: number;
  language?: string;
}

export type PagedBookResult = PagedResult<BookDetailsResponse[]>;

export type BookDetailsResult = Result<BookDetailsResponse>;
