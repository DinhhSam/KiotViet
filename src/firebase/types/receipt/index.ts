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
  CANCELLED = 'cancelled',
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
    discount?: Discount; // giảm giá hóa đơn
    total: number; // tổng tiền hàng (trước khi trừ giảm giá hóa đơn)
    amountDue?: number; // số tiền khách phải trả (sau khi trừ giảm giá hóa đơn)
    paymentMethod: PaymentMethod; // phương thức thanh toán
  };

  noted?: string;
  createdAt?: Date | Timestamp | FieldValue;
  updatedAt?: Date | Timestamp | FieldValue;
  createdBy?: string; // tên người bán
  updatedBy?: string;
  returnedAt?: Date | Timestamp | FieldValue;
  staffId?: string; // mã người bán
  chanelId: string;
  chanelSaleName: string;
  status?: ReceiptStatus;
}

export interface ReturnReceipt extends Receipt {
  receiptId: string;
}
