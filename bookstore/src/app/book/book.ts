import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BookService } from '../services/book.service';
import { UserDetailsResponse } from '../models/security/auth.models';
import { CommonIdRequest } from '../models/common/common.models';
import { BookDetailsResponse, BookDetailsResult } from '../models/books/book.models';
import { Auth } from '../security/services/auth';
import { Sidebar } from '../components/sidebar/sidebar';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-book',
  imports: [Sidebar, CommonModule],
  templateUrl: './book.html',
  styleUrl: './book.css',
})
export class Book implements OnInit {
  userId = signal('');
  book = signal<BookDetailsResponse | null>(null);
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookService: BookService,
    private authService: Auth
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const userJson = localStorage.getItem('user');
      let user: UserDetailsResponse | null = null;

      if (userJson) {
        user = JSON.parse(userJson) as UserDetailsResponse;
      }
      this.userId.set(user?.userID ?? '');
      this.loadBookDeatils(+idParam);
    } else {
      alert('Invalid Checkout ID');
      this.router.navigate(['/cart']);
    }
  }

  loadBookDeatils(id: number) {
    const request: CommonIdRequest = {
      id: id,
    };
    this.bookService.GetBookDetailsById(request).subscribe({
      next: (res: BookDetailsResult) => {
        if (res.isError) {
          console.error('API returned errors:', res.errors);
          alert('Error loading checkout details. Please try again.');
          return;
        }
        this.book.set(res.response ?? null);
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
}
