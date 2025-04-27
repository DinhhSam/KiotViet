import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface Branch {
  id?: string;
  name: string;
  email: string;
  address: string;
  phone1?: string;
  phone2?:string;
  area?: string;
  wards?: string;
  status?: 'ACTIVE' | 'INACTIVE';
  createdAt: FirebaseFirestoreTypes.Timestamp | Date;
  updatedAt: FirebaseFirestoreTypes.Timestamp | Date;
}
