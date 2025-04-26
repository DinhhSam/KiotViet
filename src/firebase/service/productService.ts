import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

import COLLECTIONS from '../collectionNames';
import { Product } from '../types';


// Filter Enums
// ======================

export enum StockFilterType {
  ALL = 'all',
  BELOW_MIN = 'below_min',
  ABOVE_MAX = 'above_max',
  OUT_OF_STOCK = 'out_of_stock',
  CUSTOM = 'custom',
}

export enum TimeRangeType {
  ALL_TIME = 'all_time',
  CUSTOM = 'custom',
}

export enum ProductType {
  PRODUCT = 'product',
  SERVICE = 'serv',
  COMBO = 'combo',
}

export enum DirectSalesStatus {
  ALL = 'all',
  HAS_DIRECT = 'has_direct',
  NO_DIRECT = 'no_direct',
}

// Filter Interfaces
// ======================

interface CustomStockRange {
  min?: number;
  target?: number;
}

interface DateRange {
  start: Date;
  end: Date;
}

interface TimeFilter {
  type: TimeRangeType;
  range?: DateRange;
}

export interface InventoryFilterOptions {
  stockStatus?: StockFilterType;
  customStockRange?: CustomStockRange;

  expectedOutOfStock?: TimeFilter;
  createdAt?: TimeFilter;

  brandId?: string;
  locationId?: string;
  productType?: ProductType;

  directSales?: DirectSalesStatus;
  linkedToSalesChannel?: boolean;

  isActive?: boolean;

  limit?: number;
  offset?: number;
}

// Small filter functions for each UI field
const filterByStock = (
  query: FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>,
  stockStatus: StockFilterType,
  CustomStockRange: { min?: number; target: number }
) => {
  const { target, min } = CustomStockRange;
  switch (stockStatus) {
    case StockFilterType.BELOW_MIN:
      return query.where('inventory.current', '<=', target);
    case StockFilterType.ABOVE_MAX:
      return query.where('inventory.current', '>', target);
    case StockFilterType.OUT_OF_STOCK:
      return query.where('inventory.current', '==', 0);
    case StockFilterType.CUSTOM:
      if (min !== undefined) {
        let newQuery = query;
        newQuery = newQuery.where('inventory.current', '>=', min);
        newQuery = newQuery.where('inventory.current', '<=', target);
        return newQuery;
      }
      return query;
    default:
      return query;
  }
};

const filterByExpectedOutOfStock = (
  query: FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>,
  expectedOutOfStock?: { type: TimeRangeType; range?: { start: Date; end: Date } }
) => {
  if (
    !expectedOutOfStock ||
    expectedOutOfStock.type !== TimeRangeType.CUSTOM ||
    !expectedOutOfStock.range
  )
    return query;
  return query
    .where('inventory.expectedOutDate', '>=', expectedOutOfStock.range.start)
    .where('inventory.expectedOutDate', '<=', expectedOutOfStock.range.end);
};

const filterByCreatedAt = (
  query: FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>,
  createdAt?: { type: TimeRangeType; range?: { start: Date; end: Date } }
) => {
  if (!createdAt || createdAt.type !== TimeRangeType.CUSTOM || !createdAt.range) return query;
  return query
    .where('createdAt', '>=', createdAt.range.start)
    .where('createdAt', '<=', createdAt.range.end);
};

const filterByBrand = (
  query: FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>,
  brandId?: string
) => {
  if (!brandId) return query;
  return query.where('brandId', '==', brandId);
};

const filterByProductType = (
  query: FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>,
  productType?: ProductType
) => {
  if (!productType) return query;
  return query.where('type', '==', productType);
};

const filterByDirectSales = (
  query: FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>,
  directSales?: DirectSalesStatus
) => {
  if (!directSales || directSales === DirectSalesStatus.ALL) return query;
  return query.where('isDirectSales', '==', directSales === DirectSalesStatus.HAS_DIRECT);
};

const filterByStatus = (
  query: FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>,
  isActive?: boolean
) => {
  if (isActive === undefined) return query;
  return query.where('isActive', '==', isActive);
};

const filterByLocation = (
  query: FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>,
  locationId?: string
) => {
  if (!locationId) return query;
  return query.where('inventory.locationId', '==', locationId);
};

// Main filter function
export const filterProductsByUIOptions = async (
  options: InventoryFilterOptions
): Promise<Product[]> => {
  let query = firestore().collection(
    COLLECTIONS.PRODUCTS
  ) as FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>;

  // Apply each filter in sequence
  if (options.stockStatus) {
    const stockRange: { min?: number; target: number } = { target: 0 };
    if (options.stockStatus === StockFilterType.CUSTOM && options.customStockRange) {
      stockRange.target = options.customStockRange.target ?? Number.MAX_SAFE_INTEGER;
      if (options.customStockRange.min !== undefined) {
        stockRange.min = options.customStockRange.min;
      }
    } else if (
      options.stockStatus === StockFilterType.BELOW_MIN &&
      options.customStockRange?.target !== undefined
    ) {
      stockRange.target = options.customStockRange.target;
    } else if (
      options.stockStatus === StockFilterType.ABOVE_MAX &&
      options.customStockRange?.target !== undefined
    ) {
      stockRange.target = options.customStockRange.target;
    }
    query = filterByStock(query, options.stockStatus, stockRange);
  }
  query = filterByExpectedOutOfStock(query, options.expectedOutOfStock);
  query = filterByCreatedAt(query, options.createdAt);
  query = filterByBrand(query, options.brandId);
  query = filterByLocation(query, options.locationId);
  query = filterByProductType(query, options.productType);
  query = filterByDirectSales(query, options.directSales);
  query = filterByStatus(query, options.isActive);

  if (options.limit) {
    query = query.limit(options.limit);
  }

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
};
