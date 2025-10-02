import { Component, OnInit, signal, NgModule } from '@angular/core';
import { Sidebar } from '../components/sidebar/sidebar';
import { BookSearchRequest, PagedBookResult } from '../models/books/book.models';
import { HomeService } from '../services/home.service';
import { Auth } from '../security/services/auth';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OrderService } from '../services/order.service';
import { UserDetailsResponse } from '../models/security/auth.models';
import { CommonStringIdRequest } from '../models/common/common.models';
import {
  CheckOutDetails,
  CheckOutDetailsResult,
  CheckOutRequest,
  ItemDetails,
  sucessResult,
} from '../models/order/order.models';
import { switchMap } from 'rxjs';

@Component({
  selector: 'app-home',
  imports: [Sidebar, FormsModule, CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  books = signal<PagedBookResult | null>(null);
  disableNext = signal(false);
  totalRecord = signal(0);
  page = 1;
  pageSize = 12;
  selectedBook: any = null;
  showCartModal = false;
  searchTerm = signal('');
  authorTerm = signal('');
  genreTerm = signal('');
  constructor(
    private homeService: HomeService,
    private authService: Auth,
    private router: Router,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    const request: BookSearchRequest = {
      skip: (this.page - 1) * this.pageSize,
      take: this.pageSize,
      bookName: this.searchTerm(),
      author: this.authorTerm(),
      genre: this.genreTerm(),
    };
    this.homeService.GetBooksByPaging(request).subscribe({
      next: (res: PagedBookResult) => {
        if (res.isError) {
          console.error('API returned errors:', res.errors);
          return;
        }
        this.books.set(res);
        this.totalRecord.set(res.totalCount ?? 0);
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

  nextPage(): void {
    const maxPage = Math.ceil(this.totalRecord() / this.pageSize);

    if (this.page < maxPage) {
      this.disableNext.set(false);
      this.page++;
      this.loadBooks();
    } else {
      this.disableNext.set(true);
    }
  }

  prevPage(): void {
    if (this.page > 1) {
      this.page--;
      this.loadBooks();
    }
    this.disableNext.set(false);
  }

  search(): void {
    this.page = 1;
    this.loadBooks();
  }

  increment(book: any) {
    if (!book.count) book.count = 0;
    book.count++;
  }

  decrement(book: any) {
    if (!book.count) book.count = 0;
    if (book.count > 0) book.count--;
  }

  openAddToCartModal(book: any) {
    this.selectedBook = book;
    this.showCartModal = true;
  }

  confirmAddToCart() {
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
          this.showCartModal = false;
          return;
        }
        if (!res.response || !res.response.items || res.response.items.length === 0) {
          this.addBookToCheckout(null, userId);
          this.showCartModal = false;
          return;
        }
        const bookExists = res.response.items.some((item) => item.bookId === this.selectedBook.id);

        if (bookExists) {
          this.showCartModal = false;
          this.router.navigate(['/checkout']);
        } else {
          this.addBookToCheckout(res.response, userId);
        }
        this.showCartModal = false;
      },
      error: (err) => {
        console.error('HTTP Error:', err);

        if (err.status === 401) {
          alert('Session expired. Please login again.');
          this.authService.logout();
          this.router.navigate(['/login']);
        }
        alert('Generic Error');
        this.showCartModal = false;
      },
    });
  }
  cancelAddToCart() {
    this.showCartModal = false;
    this.selectedBook = null;
  }

  addBookToCheckout(checkoutData: CheckOutDetails | null, userId: string) {
    const newItem: ItemDetails = {
      bookId: this.selectedBook.id,
      bookName: this.selectedBook.name,
      quantity: 1,
      unitPrice: this.selectedBook.price,
      totalPrice: (this.selectedBook.count || 1) * this.selectedBook.price,
    };

    let addToCartRequest: CheckOutRequest;

    if (!checkoutData) {
      // New checkout entry - no existing data
      addToCartRequest = {
        userId: userId,
        items: [newItem],
        checkOutId: null,
      };
    } else {
      // Existing checkout - append new item to existing items
      const existingItems: ItemDetails[] =
        checkoutData.items?.map((item) => ({
          bookId: item.bookId!,
          bookName: item.bookName!,
          quantity: item.quantity!,
          unitPrice: item.unitPrice!,
          totalPrice: item.totalPrice!,
        })) || [];

      const updatedItems = [...existingItems, newItem];

      addToCartRequest = {
        checkOutId: checkoutData.checkOutId,
        userId: userId,
        items: updatedItems,
      };
    }

    this.orderService.CheckOutBooks(addToCartRequest).subscribe({
      next: (response: sucessResult) => {
        if (response.isError) {
          console.error('Error adding to cart:', response.errors);
          alert('Error adding to cart. Please try again.');
          this.showCartModal = false;
          return;
        }

        console.log('Book added to cart successfully');
        this.showCartModal = false;
        this.selectedBook = null;
        this.router.navigate(['/checkout']);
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
