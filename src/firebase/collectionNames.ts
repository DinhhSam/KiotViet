const COLLECTIONS = {
  USERS: 'users',
  PRODUCTS: 'products',
  CATEGORY: 'category',
  BRANCHES: 'branches',
  SERVE: 'service',
  COMBO: 'combo',
  TRANSACTIONS: 'transactions', 
  BRANCH_INVENTORIES: 'branchInventories',
  INVENTORY_TRANSACTIONS: 'inventoryTransactions',
  RECEIPTS: 'receipts',
  RETURNS: 'returns',
  CUSTOMERS: 'customers',
  EMPLOYEES: 'employees'
} as const;

export type CollectionName = typeof COLLECTIONS[keyof typeof COLLECTIONS];

export default COLLECTIONS;
