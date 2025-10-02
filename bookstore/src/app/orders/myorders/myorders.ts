import { Component, OnInit, signal } from '@angular/core';
import { Sidebar } from '../../components/sidebar/sidebar';
import { OrderService } from '../../services/order.service';
import { Auth } from '../../security/services/auth';
import { Router, RouterModule } from '@angular/router';
import { OrderDetails, OrderListDetailsResult } from '../../models/order/order.models';
import { CommonStringIdRequest } from '../../models/common/common.models';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-myorders',
  imports: [Sidebar, CommonModule, RouterModule],
  templateUrl: './myorders.html',
  styleUrl: './myorders.css',
})
export class Myorders implements OnInit {
  userId = signal('');
  orders = signal<OrderListDetailsResult | null>(null);
  loading = signal(false);
  errorMessage = signal('');
  showModal = signal(false);
  selectedOrder = signal<OrderDetails | null>(null);
  constructor(
    private orderService: OrderService,
    private authService: Auth,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Get user from localStorage
    const userJson = localStorage.getItem('user');
    let userId = '';
    if (userJson) {
      const user = JSON.parse(userJson) as { userID: string };
      userId = user?.userID ?? '';
      this.userId.set(userId);
    }

    if (!userId) {
      alert('Please login first.');
      this.router.navigate(['/login']);
      return;
    }

    this.loadOrders();
  }

  loadOrders() {
    this.loading.set(true);
    this.errorMessage.set('');
    const request: CommonStringIdRequest = {
      id: this.userId() ?? '',
    };

    this.orderService.GetOrdersByUserId(request).subscribe({
      next: (res: OrderListDetailsResult) => {
        if (res.isError) {
          console.error('API returned errors:', res.errors);
          alert(`${res.errors?.join(', ')}`);
          this.orders.set(null);
          this.loading.set(false);
          return;
        }
        this.loading.set(false);
        this.orders.set(res);
      },
      error: (err) => {
        console.error('HTTP Error:', err);

        if (err.status === 401) {
          alert('Session expired. Please login again.');
          this.authService.logout();
          this.router.navigate(['/login']);
        }
      },
    });
  }

  viewOrderDetails(orderId: number) {
    // Find order from existing list
    const order =
      this.orders()?.response?.find((o) => (o.orderId ?? o.checkOutId) === orderId) ?? null;
    if (order) {
      this.selectedOrder.set(order);
      this.showModal.set(true);
    }
  }

  closeModal() {
    this.showModal.set(false);
    this.selectedOrder.set(null);
  }
}
