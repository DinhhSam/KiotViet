import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { FieldValue } from 'firebase/firestore';

export enum PaymentMethod { // phương thức thanh toán
  CASH = 'cash',
  CARD = 'card',
  TRANSFER = 'transfer',
  E_WALLET = 'e-wallet',
}

export enum SaleType { // loại hoá đơn
  QUICK = 'quick',
  NORMAL = 'normal',
}

export enum DiscountType { // loại giảm giá
  PERCENT = 'percent',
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
  createdAt?: Date | FirebaseFirestoreTypes.Timestamp | FieldValue;
  updatedAt?: Date | FirebaseFirestoreTypes.Timestamp | FieldValue;
  returnedAt?: Date | FirebaseFirestoreTypes.Timestamp | FieldValue;
  staffId: string;
  chanelId: string;
  status?: ReceiptStatus;
}
