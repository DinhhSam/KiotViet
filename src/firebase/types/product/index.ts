/**
 * Data model này bao gồm cả
 * sản phẩm và dịch vụ và combo
 * được phân loại theo ProductType
 * */

import { Timestamp } from 'firebase/firestore';

export enum ProductType {
  GOODS = 'goods',
  SERVICE = 'service',
  COMBO = 'combo',
}

export interface Product {
  id: string;
  name: string;
  category: string;
  type: ProductType;
  brand?: string;
  costPrice: number;
  sellingPrice: number;

  inventory?: {
    current: number;
    minStock: number;
    maxStock: number;
  };

  itemDetails?: {
    id: string;
    quantity: number;
  }[];

  weight?: string;

  commission?: {
    type: 'percentage' | 'fixed';
    value: number;
  };

  description?: string;

  branchSpecific: string[];

  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;

  notes?: {
    description?: string;
    invoiceNote?: string;
  };
  isDirectSales: boolean;
  isActive: boolean;
}
