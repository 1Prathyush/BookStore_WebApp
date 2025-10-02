import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { LoginApiResponse, LoginRequest } from '../../models/security/auth.models';
import { jwtDecode } from 'jwt-decode';
import { Router } from '@angular/router';

interface JwtPayload {
  exp: number;
}

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private apiUrl = '/userApi/user/security';
  constructor(private http: HttpClient, private router: Router) {}

  login(credentials: LoginRequest): Observable<LoginApiResponse> {
    return this.http.post<LoginApiResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap((result: LoginApiResponse) => {
        if (result.isError || result.errors?.length) {
          return;
        }

        if (result.response?.token) {
          localStorage.setItem('token', result.response.token);
        }

        if (result.response?.user) {
          localStorage.setItem('user', JSON.stringify(result.response.user));
        }
      })
    );
  }
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    if (!token) return false;

    try {
      const decoded = jwtDecode<JwtPayload>(token);

      const now = Math.floor(Date.now() / 1000);

      return decoded.exp > now;
    } catch {
      return false;
    }
  }
}
