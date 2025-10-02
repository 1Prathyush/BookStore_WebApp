import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface MenuItem {
  label: string;
  icon?: string;
  route?: string;
  subItems?: MenuItem[];
  expanded?: boolean;
}

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, RouterLink],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  menuItems: MenuItem[] = [
    {
      label: 'Home',
      icon: '',
      route: '/',
      expanded: true,
    },
    {
      label: 'Orders',
      icon: '',
      expanded: false,
      subItems: [
        {
          label: 'My Orders',
          icon: '',
          route: '/order/myorders',
        },
      ],
    },
  ];

  toggleSubmenu(item: MenuItem) {
    item.expanded = !item.expanded;
  }
}
