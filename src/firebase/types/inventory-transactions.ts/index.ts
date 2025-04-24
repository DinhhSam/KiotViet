export enum InventoryTransactionStatus {
    DRAFT = 'draft',
    COMPLETED = 'completed',
  }
  export enum InventoryTransactionType {
    TRANSFER = 'TRANSFER',
    CHECK = 'CHECK',
    DESTROY = 'DESTROY',
    EXPORT = 'EXPORT',
    IMPORT = 'IMPORT', 
  }
  
  export interface InventoryTransaction {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    productId: string;
    quantity: number;
    unitCost: number;
    type: InventoryTransactionType;
    sourceBranchId?: string; 
    destinationBranchId?: string; // For TRANSFER
    stockBefore?: number; // For CHECK
    stockAfter?: number; // For CHECK
    discrepancy?: number; // For CHECK
    reason?: string; // For DESTROY, CHECK
    branchId?: string; // Branch performing the transaction
    staffId?: string;
    relatedBranchIds: string[];
    status: InventoryTransactionStatus; // Trạng thái: Tạm hoặc Hoàn thành
  }

  export interface InventoryTransactionDraft {
    productId: string;
    quantity: number;
    unitCost: number;
    stockBefore?: number;
    stockAfter?: number;
    reason?: string;
  }