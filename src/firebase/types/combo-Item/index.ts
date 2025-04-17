import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface ComboItem {
  id: string;
  name: string;
  categoryId: string;
  brandId?: string;
  images?: string[];

  itemDetails: [
    {
      id: string;
      quantity: number;
    },
  ];

  sellingPrice: number;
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
