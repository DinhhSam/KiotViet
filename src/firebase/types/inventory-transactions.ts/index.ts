export enum InventoryTransactionStatus {
  DRAFT = 'draft',               // Phiếu tạm
  BALANCED = 'balanced',         // Đã cân bằng kho
  TRANSFERING = 'transfering',   // Đang chuyển (TRANSFER)
  RECEIVED = 'received',         // Đã nhận (TRANSFER)
  COMPLETED = 'completed',       // Hoàn thành (CHECK, DESTROY)
  CANCELLED = 'cancelled',       // Đã hủy (CHECK, DESTROY)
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
  branchId: string; // Branch performing the transaction
  staffId?: string; // Người tạo
  destroyerId?: string; // Người xuất hủy (DESTROY) - Optional, nếu cần phân biệt
  relatedBranchIds: string[];
  status: InventoryTransactionStatus;
  matchStatus?: 'ALL' | 'MISMATCH' | 'MATCH';
  createdBy?: string;
  updatedBy?: string;
}

export interface InventoryTransactionDraft {
  productId: string;
  quantity: number;
  unitCost: number;
  stockBefore?: number;
  stockAfter?: number;
  reason?: string;
  createdBy: string;
}

export interface ExcelRow {
  [key: string]: string;
}