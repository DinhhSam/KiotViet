const COLLECTIONS = {
  USERS: 'users',
  PRODUCTS: 'products',
  CATEGORY: 'category',
  BRAND: 'brand',
  SERVE: 'service',
  COMBO: 'combo',
  TRANSACTIONS: 'transactions',
  EMPLOYEES: 'employees'
} as const;

export type CollectionName = typeof COLLECTIONS[keyof typeof COLLECTIONS];

export default COLLECTIONS;
