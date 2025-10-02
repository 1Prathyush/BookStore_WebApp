import { Result } from '../common/common.models';

export enum PaymentMethod {
  Cash,
  CreditCard,
  DebitCard,
  NetBanking,
  UPI,
}

export enum OrderStatus {
  OrderPlaced,
  Shipped,
  OutForDelivery,
  Delivered,
  Cancelled,
  Returned,
  Refunded,
}

export interface ItemDetails {
  bookId: number;
  bookName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface CheckOutRequest {
  checkOutId?: number | null;
  userId: string;
  items?: ItemDetails[];
}

export interface OrderItemRequest {
  orderId: number;
  orderDate: Date;
}

export interface PlaceOrderRequest {
  checkOutId: number;
  userId: string;
  custName: string;
  custEmail: string;
  custPhone: string;
  custAddress: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  items: ItemDetails[];
}

export interface CheckOutDetails {
  checkOutId?: number | null;
  userId: string;
  items?: ItemDetails[];
}

export interface OrderItems {
  bookId?: number;
  bookName?: string;
  quantity?: number;
  unitPrice?: number;
  totalPrice?: number;
}

export interface OrderDetails {
  checkOutId: number;
  userId?: string;
  custName?: string;
  custEmail?: string;
  custPhone?: string;
  custAddress?: string;
  totalAmount?: number;
  orderId?: number;
  OrderDate?: string;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  items?: OrderItems[];
}

export type CheckOutDetailsResult = Result<CheckOutDetails>;
export type OrderListDetailsResult = Result<OrderDetails[]>;
export type OrderDetailsResult = Result<OrderDetails>;
export type sucessResult = Result<boolean>;
