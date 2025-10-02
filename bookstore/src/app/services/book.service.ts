import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Auth } from '../security/services/auth';
import { CommonIdRequest, CommonStringIdRequest } from '../models/common/common.models';
import { Observable, tap } from 'rxjs';
import { BookDetailsResult } from '../models/books/book.models';

@Injectable({
  providedIn: 'root',
})
export class BookService {
  private apiUrl = '/bookApi/Books';
  constructor(private http: HttpClient, private authService: Auth) {}

  GetBookDetailsById(credentials: CommonIdRequest): Observable<BookDetailsResult> {
    const token = this.authService.getToken();

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });

    return this.http
      .post<BookDetailsResult>(`${this.apiUrl}/getDetailsById`, credentials, { headers })
      .pipe(
        tap((result: BookDetailsResult) => {
          if (result.isError || result.errors?.length) {
            console.error('API returned errors:', result.errors);
          }
        })
      );
  }
}
