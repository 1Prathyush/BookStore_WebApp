import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Auth } from '../security/services/auth';
import { CommonStringIdRequest } from '../models/common/common.models';
import { Observable, tap } from 'rxjs';
import {
  CheckOutDetailsResult,
  CheckOutRequest,
  OrderDetailsResult,
  OrderItemRequest,
  OrderListDetailsResult,
  PlaceOrderRequest,
  sucessResult,
} from '../models/order/order.models';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private apiUrl = '/orderApi/order';
  constructor(private http: HttpClient, private authService: Auth) {}

  GetCheckOutDeatilsbyUserId(
    credentials: CommonStringIdRequest
  ): Observable<CheckOutDetailsResult> {
    const token = this.authService.getToken();

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });

    return this.http
      .post<CheckOutDetailsResult>(`${this.apiUrl}/getcheckOutbyId`, credentials, { headers })
      .pipe(
        tap((result: CheckOutDetailsResult) => {
          if (result.isError || result.errors?.length) {
            console.error('API returned errors:', result.errors);
          }
        })
      );
  }

  CheckOutBooks(credentials: CheckOutRequest): Observable<sucessResult> {
    const token = this.authService.getToken();

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });
    return this.http.put<sucessResult>(`${this.apiUrl}/checkout`, credentials, { headers }).pipe(
      tap((result: sucessResult) => {
        if (result.isError || result.errors?.length) {
          console.error('API returned errors:', result.errors);
        }
      })
    );
  }

  Placeorder(credentials: PlaceOrderRequest): Observable<sucessResult> {
    const token = this.authService.getToken();

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });

    return this.http.post<sucessResult>(`${this.apiUrl}/placeorder`, credentials, { headers }).pipe(
      tap((result: sucessResult) => {
        if (result.isError || result.errors?.length) {
          console.error('API returned errors:', result.errors);
        }
      })
    );
  }

  GetOrdersByUserId(credentials: CommonStringIdRequest): Observable<OrderListDetailsResult> {
    const token = this.authService.getToken();

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });

    return this.http
      .post<OrderListDetailsResult>(`${this.apiUrl}/getOrdersbyUserId`, credentials, { headers })
      .pipe(
        tap((result: OrderListDetailsResult) => {
          if (result.isError || result.errors?.length) {
            console.error('API returned errors:', result.errors);
          }
        })
      );
  }

  GetOrderDetails(credentials: OrderItemRequest): Observable<OrderDetailsResult> {
    const token = this.authService.getToken();

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });

    return this.http
      .post<OrderDetailsResult>(`${this.apiUrl}/getOrdersbyUserId`, credentials, { headers })
      .pipe(
        tap((result: OrderDetailsResult) => {
          if (result.isError || result.errors?.length) {
            console.error('API returned errors:', result.errors);
          }
        })
      );
  }
}
