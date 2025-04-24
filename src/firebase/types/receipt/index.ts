export enum DiscoundType {
    VND = 'VND',
    PERCENTANCE = 'PERCENT',
  }
  
  export enum PaymentMethod {
    CASH = 'cash',
    CARD = 'card',
    TRANSFER = 'transfer',
    E_WALLET = 'e-wallet',
  }
  
  export enum SaleType {
    QUICK = 'quick',
    NORMAL = 'normal',
  }
  
  export enum DiscountType {
    PERCENT = 'percent',
    VND = 'VND',
  }
  
  export interface Discount {
    type: DiscoundType;
    value: number;
  }
  
  export interface ReceiptItem {
    productId: string;
    quantity: number;
    totalPrice: number;
    notes?: string;
    discount?: Discount;
  }
  
  export interface Receipt {
    id: string;
    storeId: string;
  
    customerId?: string;
  
    items: ReceiptItem[];
  
    paymentInfo: {
      discount?: Discount;
      total: number;
      amountInWords: string;
      paymentMethod: PaymentMethod;
    };
  
    noted?: string;
    createdAt: Date;
    updatedAt: Date;
    staffId: string;
  }