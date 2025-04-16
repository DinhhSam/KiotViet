import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import COLLECTIONS from 'firebase/collectionNames';
import { Product } from 'firebase/types';

export enum StockFilterType {
  ALL = 'all',
  BELOW = 'below',
  IN_STOCK = 'in_stock',
  OUT_OF_STOCK = 'out_of_stock',
  CUSTOM_RANGE = 'custom_range',
}

export enum DirectSalesFilter {
  ALL = 'all',
  HAS_DIRECT_SALES = 'has_direct_sales',
  NO_DIRECT_SALES = 'no_direct_sales',
}

export enum ProductStatusFilter {
  ALL = 'all',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

interface InventoryFilterOptions {
  filterType: StockFilterType;
  customRange?: {
    min?: number;
    max?: number;
  };
}

interface DateFilterOptions {
  startDate?: Date;
  endDate?: Date;
  period?: 'today' | 'this_week' | 'this_month' | 'this_year';
}

interface BrandFilterOptions {
  brandId?: string;
}

// Filter By Inventory
export const filterProductsByInventory = async (
  options: InventoryFilterOptions
): Promise<Product[]> => {
  let query = firestore().collection(
    COLLECTIONS.PRODUCTS
  ) as FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>;

  switch (options.filterType) {
    case StockFilterType.BELOW:
      query = query.where('inventory', '<', 0);
      break;

    case StockFilterType.IN_STOCK:
      query = query.where('inventory', '>', 0);
      break;

    case StockFilterType.OUT_OF_STOCK:
      query = query.where('inventory', '==', 0);
      break;

    case StockFilterType.CUSTOM_RANGE:
      if (options.customRange) {
        if (options.customRange.min !== undefined) {
          query = query.where('inventory', '>=', options.customRange.min);
        }
        if (options.customRange.max !== undefined) {
          query = query.where('inventory', '<=', options.customRange.max);
        }
      }
      break;

    case StockFilterType.ALL:
    default:
      break;
  }

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
};

// Filter Products by Created Date or period
export const filterProductsByCreationDate = async (
  options: DateFilterOptions
): Promise<Product[]> => {
  let query: FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
    firestore().collection(COLLECTIONS.PRODUCTS);

  if (options.period) {
    const now = new Date();
    const startDate = new Date();

    switch (options.period) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'this_week':
        startDate.setDate(now.getDate() - now.getDay());
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'this_month':
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'this_year':
        startDate.setMonth(0, 1);
        startDate.setHours(0, 0, 0, 0);
        break;
    }
    query = query.where('createdAt', '>=', startDate).where('createdAt', '<=', now);
  } else if (options.startDate || options.endDate) {
    if (options.startDate) {
      query = query.where('createdAt', '>=', options.startDate);
    }
    if (options.endDate) {
      const endOfDay = new Date(options.endDate);
      endOfDay.setHours(23, 59, 59, 999);
      query = query.where('createdAt', '<=', endOfDay);
    }
  }

  query = query.orderBy('createdAt', 'desc');

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
};

// Filter By Brand
export const filterProductsByBrand = async (options: BrandFilterOptions): Promise<Product[]> => {
  let query: FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
    firestore().collection(COLLECTIONS.PRODUCTS);

  if (options.brandId) {
    query = query.where('brand', '==', options.brandId);
  }

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
};

// Find product has Direct Sales
export const filterProductsByDirectSales = async (
  filterType: DirectSalesFilter,
  branchId?: string
): Promise<Product[]> => {
  let query: FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
    firestore().collection(COLLECTIONS.PRODUCTS);

  if (branchId) {
    query = query.where('branchSpecific', 'array-contains', branchId);
  }

  switch (filterType) {
    case DirectSalesFilter.HAS_DIRECT_SALES:
      query = query.where('directSales', '==', true);
      break;
    case DirectSalesFilter.NO_DIRECT_SALES:
      query = query.where('directSales', '==', false);
      break;
    case DirectSalesFilter.ALL:
    default:
      break;
  }

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
};

// Find Product by Status
export const filterProductsByStatus = async (
  filterType: ProductStatusFilter,
): Promise<Product[]> => {
  let query: FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
    firestore().collection(COLLECTIONS.PRODUCTS);

  switch (filterType) {
    case ProductStatusFilter.ACTIVE:
      query = query.where('isActive', '==', true);
      break;
    case ProductStatusFilter.INACTIVE:
      query = query.where('isActive', '==', false);
      break;
    case ProductStatusFilter.ALL:
    default:
      break;
  }

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
};
