import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Auth } from '../../security/services/auth';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  IconDefinition,
  faBook,
  faFile,
  faCartShopping,
  faSignOut,
} from '@fortawesome/free-solid-svg-icons';

interface MenuItem {
  label: string;
  icon?: IconDefinition;
  route?: string;
  subItems?: MenuItem[];
  expanded?: boolean;
}

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, RouterLink, FontAwesomeModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  faSignOut = faSignOut;
  menuItems: MenuItem[] = [
    {
      label: 'Home',
      icon: faBook,
      route: '/',
      expanded: true,
    },
    {
      label: 'My Orders',
      icon: faFile,
      route: '/order/myorders',
      expanded: true,
    },
    {
      label: 'My Cart',
      icon: faCartShopping,
      route: '/checkout',
      expanded: true,
    },
  ];

  toggleSubmenu(item: MenuItem) {
    item.expanded = !item.expanded;
  }
  constructor(private authService: Auth) {}

  LogOut() {
    this.authService.logout();
  }
}
