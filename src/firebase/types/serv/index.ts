import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface Serve {
  id: string;
  name: string;
  category: string;
  brand?: string;
  costPrice: number;
  sellingPrice: number;

  commission?: {
    type: 'percentage' | 'fixed';
    value: number;
  };

  notes?: {
    description?: string;
    invoiceNote?: string;
  };

  branchSpecific: string[];

  createdAt: FirebaseFirestoreTypes.Timestamp | Date;
  updatedAt: FirebaseFirestoreTypes.Timestamp | Date;

  isDirectSales: boolean;
  isActive: boolean;
}
