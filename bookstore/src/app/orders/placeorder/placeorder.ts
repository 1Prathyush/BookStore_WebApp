import { Component, OnInit, signal } from '@angular/core';
import { Sidebar } from '../../components/sidebar/sidebar';
import {
  CheckOutDetailsResult,
  ItemDetails,
  OrderItems,
  PaymentMethod,
  PlaceOrderRequest,
  sucessResult,
} from '../../models/order/order.models';
import { ActivatedRoute, Router } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { UserDetailsResponse } from '../../models/security/auth.models';
import { CommonStringIdRequest } from '../../models/common/common.models';
import { Auth } from '../../security/services/auth';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

@Component({
  selector: 'app-placeorder',
  imports: [Sidebar, CommonModule, ReactiveFormsModule],
  templateUrl: './placeorder.html',
  styleUrl: './placeorder.css',
})
export class Placeorder implements OnInit {
  checkoutId = signal<number | null>(null);
  cartItems = signal<OrderItems[]>([]);
  totalAmount = signal<number>(0);
  PlaceOrderForm: FormGroup;
  userId = signal('');
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private orderService: OrderService,
    private authService: Auth,
    private fb: FormBuilder
  ) {
    this.PlaceOrderForm = this.fb.group({
      custName: ['', [Validators.required]],
      custEmail: ['', [Validators.required, Validators.email]],
      custPhone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      custAddress: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const userJson = localStorage.getItem('user');
      let user: UserDetailsResponse | null = null;

      if (userJson) {
        user = JSON.parse(userJson) as UserDetailsResponse;
      }
      this.userId.set(user?.userID ?? '');

      this.checkoutId.set(+idParam);
      this.loadCheckoutDetails(+idParam);
    } else {
      alert('Invalid Checkout ID');
      this.router.navigate(['/cart']);
    }
  }

  loadCheckoutDetails(id: number) {
    const request: CommonStringIdRequest = {
      id: this.userId() ?? '',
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
  get f() {
    return this.PlaceOrderForm.controls;
  }

  continueOrder() {
    if (this.PlaceOrderForm.invalid) {
      this.PlaceOrderForm.markAllAsTouched();
      return;
    }

    const orderPayload = {
      checkOutId: this.checkoutId(),
      ...this.PlaceOrderForm.value,
      totalAmount: this.totalAmount(),
      items: this.cartItems(),
    };

    const bkitems: ItemDetails[] = this.cartItems().map((item) => ({
      bookId: item.bookId ?? 0,
      bookName: item.bookName ?? '',
      quantity: item.quantity ?? 1,
      unitPrice: item.unitPrice ?? 0,
      totalPrice: item.totalPrice ?? 0,
    }));

    const request: PlaceOrderRequest = {
      checkOutId: this.checkoutId() ?? 0,
      custName: orderPayload.custName,
      custEmail: orderPayload.custEmail,
      custPhone: orderPayload.custPhone,
      custAddress: orderPayload.custAddress,
      totalAmount: this.totalAmount(),
      items: bkitems,
      userId: this.userId(),
      paymentMethod: PaymentMethod.UPI,
    };

    this.orderService.Placeorder(request).subscribe({
      next: (response: sucessResult) => {
        if (response.isError) {
          console.error('Error adding to cart:', response.errors);
          alert('Error adding to cart. Please try again.');
          return;
        }

        console.log('Book added to cart successfully');
        this.router.navigate(['/order/myorders']);
      },
      error: (err) => {
        console.error('Error adding book to cart:', err);
        if (err.status === 401) {
          alert('Session expired. Please login again.');
          this.authService.logout();
          this.router.navigate(['/login']);
        }
      },
    });
  }
}
