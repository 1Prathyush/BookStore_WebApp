import { Routes } from '@angular/router';
import { authGuard } from './security/auth-guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: async () => {
      const m = await import('./home/home');
      return m.Home;
    },
    canActivate: [authGuard],
  },
  {
    path: 'login',
    pathMatch: 'full',
    loadComponent: async () => {
      const m = await import('./security/login/login');
      return m.Login;
    },
  },
  {
    path: 'order/myorders',
    pathMatch: 'full',
    loadComponent: async () => {
      const m = await import('./orders/myorders/myorders');
      return m.Myorders;
    },
    canActivate: [authGuard],
  },
  {
    path: 'checkout',
    pathMatch: 'full',
    loadComponent: async () => {
      const m = await import('./cart/cart');
      return m.Cart;
    },
    canActivate: [authGuard],
  },
  {
    path: 'placeorder/:id',
    pathMatch: 'full',
    loadComponent: async () => {
      const m = await import('./orders/placeorder/placeorder');
      return m.Placeorder;
    },
    canActivate: [authGuard],
  },
  {
    path: 'book/:id',
    pathMatch: 'full',
    loadComponent: async () => {
      const m = await import('./book/book');
      return m.Book;
    },
    canActivate: [authGuard],
  },
];
