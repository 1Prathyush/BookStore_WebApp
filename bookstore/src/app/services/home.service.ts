import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BookSearchRequest, PagedBookResult } from '../models/books/book.models';
import { Observable, tap } from 'rxjs';
import { Auth } from '../security/services/auth';

@Injectable({
  providedIn: 'root',
})
export class HomeService {
  private apiUrl = '/bookApi/Books';
  constructor(private http: HttpClient, private auth: Auth) {}

  GetBooksByPaging(credentials: BookSearchRequest): Observable<PagedBookResult> {
    const token = this.auth.getToken();

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });

    return this.http
      .post<PagedBookResult>(`${this.apiUrl}/getlistsbyPaging`, credentials, { headers })
      .pipe(
        tap((result: PagedBookResult) => {
          if (result.isError || result.errors?.length) {
            console.error('API returned errors:', result.errors);
          }
        })
      );
  }
}
