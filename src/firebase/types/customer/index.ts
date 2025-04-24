export enum CustomerType {
    PERSONAL = 'Personal',
    CORPORATE = 'Corporate',
  }
  
  export enum Sexual {
    MALE = 'male',
    FEMALE = 'female',
  }
  
  export interface Customer {
    id: string;
    fullName: string;
    cardId?: string;
    taxCode?: string;
    customerSegment: {
      type: CustomerType;
      companyName?: string;
    };
  
    // Contact info
    phone?: string[];
    email?: string;
    facebook?: string;
    address?: {
      street: string;
      ward?: string; 
      district?: string;
      city?: string;
      country?: string;
    };
    noted?: string;
  
    dob?: Date; // Date of birth
    customerGroup?: string;
    gender?: Sexual;
  
    // Metadata
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
    updatedBy?: string;
  
    totalPurchases?: number;
  }
