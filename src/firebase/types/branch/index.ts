import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface Branch {
  id?: string;
  name: string;
  address?: string;
  phone?: string;
  status?: 'ACTIVE' | 'INACTIVE';
  createdAt: FirebaseFirestoreTypes.Timestamp | Date;
  updatedAt: FirebaseFirestoreTypes.Timestamp | Date;
}
