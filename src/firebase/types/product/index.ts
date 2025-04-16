import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface Product {
  id: string;
  name: string;
  category: string;
  brand?: string;
  costPrice: number;
  sellingPrice: number;

  inventory: {
    current: number;
    minStock: number;
    maxStock: number;
  };

  location?: string;
  weight?: number;

  commission?: {
    type: 'percentage' | 'fixed';
    value: number;
  };

  description?: string;

  branchSpecific: string[];

  createdAt: FirebaseFirestoreTypes.Timestamp | Date;
  updatedAt: FirebaseFirestoreTypes.Timestamp | Date;
  notes?: {
    invoiceNote?: string;
    orderNote?: string;
  };
  isDirectSales: boolean;
  isActive: boolean;
}
