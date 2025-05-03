import { FirebaseFirestoreTypes } from "@react-native-firebase/firestore";
import { UserRole } from "firebase/constants/roles";
import { FieldValue } from "firebase/firestore";

export interface User {
    fullName: string;
    email: string;
    username: string;
    address?: string;
    password?: string;
    area?: string;
    ward?: string;
    city?: string;
    district?: string;
    role: UserRole;
    branch: string;
    note?: string;
    dob?: Date;
    isFullSystem: boolean;
    phone: string;
    status?: UserStatus; 
    createdAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
    updatedAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
    createdBy: string;
    updatedBy: string;
  }
  
  export interface UserFilter {
    role?: UserRole;
    status?: UserStatus;
  }
export enum UserStatus {
    ALL = 'all',
    ACTIVE = 'active', 
    INACTIVE = 'inactive',
  }