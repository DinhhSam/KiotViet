import { Timestamp } from '@react-native-firebase/firestore';
import { FieldValue } from 'firebase/firestore';

export enum PaymentMethod { // phương thức thanh toán
  CASH = 'cash',
  CARD = 'card',
  TRANSFER = 'transfer',
  E_WALLET = 'e-wallet',
  POINTS = 'points',
  VOUCHER = 'voucher',
}

export enum SaleType { // loại hoá đơn
  QUICK = 'quick',
  NORMAL = 'normal',
}

export enum DiscountType { // loại giảm giá
  PERCENTANCE = 'percent',
  VND = 'VND',
}

export interface Discount {
  // giảm giá
  type: DiscountType;
  value: number;
}

export enum ReceiptStatus { // trạng thái hoá đơn
  PENDING = 'pending',
  PAID = 'paid',
  RETURNED = 'returned',
}

export interface ReceiptItem {
  // thông tin sản phẩm
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  notes?: string;
  discount?: Discount;
}

export interface Receipt {
  customerId?: string;
  id?: string; // auto generated
  branchId: string; // chi nhánh

  items: ReceiptItem[]; // danh sách sản phẩm

  // thông tin thanh toán
  paymentInfo: {
    discount?: Discount; // giảm giá
    total: number; // tổng tiền
    paymentMethod: PaymentMethod; // phương thức thanh toán
  };

  noted?: string;
  createdAt?: Date | Timestamp | FieldValue;
  updatedAt?: Date | Timestamp | FieldValue;
  createdBy?: string;
  updatedBy?: string;
  returnedAt?: Date | Timestamp | FieldValue;
  staffId: string;
  chanelId: string;
  status?: ReceiptStatus;
}

export interface ReturnReceipt extends Receipt {
  receiptId: string;
}
