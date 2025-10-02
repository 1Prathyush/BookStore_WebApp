import { Component, OnInit, signal, NgModule } from '@angular/core';
import { Sidebar } from '../components/sidebar/sidebar';
import { BookSearchRequest, PagedBookResult } from '../models/books/book.models';
import { HomeService } from '../services/home.service';
import { Auth } from '../security/services/auth';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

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
  pageSize = 12; // number of books per page
  searchTerm = signal('');
  authorTerm = signal('');
  genreTerm = signal('');
  constructor(
    private homeService: HomeService,
    private authService: Auth,
    private router: Router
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
}
