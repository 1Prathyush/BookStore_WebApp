import { Component, OnInit, signal, WritableSignal } from '@angular/core';
import { OrderService } from '../services/order.service';
import { Auth } from '../security/services/auth';
import { UserDetailsResponse } from '../models/security/auth.models';
import { CommonStringIdRequest } from '../models/common/common.models';
import { Router } from '@angular/router';
import { CheckOutDetailsResult, OrderItems } from '../models/order/order.models';
import { Sidebar } from '../components/sidebar/sidebar';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cart',
  imports: [Sidebar, CommonModule, FormsModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit {
  checkoutId: WritableSignal<number | null> = signal(null);
  cartItems: WritableSignal<OrderItems[]> = signal([]);
  totalAmount: WritableSignal<number> = signal(0);

  constructor(
    private orderService: OrderService,
    private authService: Auth,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCartItems();
  }

  loadCartItems(): void {
    const userJson = localStorage.getItem('user');
    let user: UserDetailsResponse | null = null;

    if (userJson) {
      user = JSON.parse(userJson) as UserDetailsResponse;
    }
    const userId = user?.userID ?? '';
    const request: CommonStringIdRequest = {
      id: user?.userID ?? '',
    };
    this.orderService.GetCheckOutDeatilsbyUserId(request).subscribe({
      next: (res: CheckOutDetailsResult) => {
        if (res.isError) {
          console.error('API returned errors:', res.errors);
          alert('Error loading checkout details. Please try again.');
          return;
        }
        this.checkoutId.set(res.response?.checkOutId ?? null);
        this.cartItems.set(res.response?.items ?? []);
        this.calculateTotal();
      },
      error: (err) => {
        console.error('HTTP Error:', err);

        if (err.status === 401) {
          alert('Session expired. Please login again.');
          this.authService.logout();
          this.router.navigate(['/login']);
        }
        alert('Generic Error');
      },
    });
  }

  calculateTotal() {
    const total = this.cartItems().reduce((sum, item) => sum + (item.totalPrice ?? 0), 0);
    this.totalAmount.set(total);
  }

  placeOrder() {
    const checkoutIdValue = this.checkoutId();
    if (checkoutIdValue) {
      this.router.navigate(['/placeorder', checkoutIdValue]);
    } else {
      alert('No checkout found.');
    }
  }
}
