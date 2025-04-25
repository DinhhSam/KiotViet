import {
  collection,
  query,
  where,
  getDocs,
  Query,
  DocumentData,
  limit as firestoreLimit,
  getFirestore,
  QueryConstraint,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
} from 'firebase/firestore';

import COLLECTIONS from '../collectionNames';
import app from '../config/firebaseConfig';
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

const db = collection(getFirestore(app), COLLECTIONS.PRODUCTS);

// Small filter functions for each UI field
const filterByStock = (
  baseQuery: Query<DocumentData>,
  stockStatus: StockFilterType,
  CustomStockRange: { min?: number; target: number }
): Query<DocumentData> => {
  if (stockStatus === StockFilterType.ALL) {
    return baseQuery;
  }

  const { target, min } = CustomStockRange;
  switch (stockStatus) {
    case StockFilterType.BELOW_MIN:
      return query(baseQuery, where('inventory.current', '<=', target));
    case StockFilterType.ABOVE_MAX:
      return query(baseQuery, where('inventory.current', '>', target));
    case StockFilterType.OUT_OF_STOCK:
      return query(baseQuery, where('inventory.current', '==', 0));
    case StockFilterType.CUSTOM:
      if (min !== undefined) {
        return query(
          baseQuery,
          where('inventory.current', '>=', min),
          where('inventory.current', '<=', target)
        );
      }
      return baseQuery;
    default:
      return baseQuery;
  }
};

const filterByExpectedOutOfStock = (
  baseQuery: Query<DocumentData>,
  expectedOutOfStock?: { type: TimeRangeType; range?: { start: Date; end: Date } }
): Query<DocumentData> => {
  if (
    !expectedOutOfStock ||
    expectedOutOfStock.type !== TimeRangeType.CUSTOM ||
    !expectedOutOfStock.range ||
    !expectedOutOfStock.range.start ||
    !expectedOutOfStock.range.end
  ) {
    return baseQuery;
  }

  return query(
    baseQuery,
    where('inventory.expectedOutDate', '>=', expectedOutOfStock.range.start),
    where('inventory.expectedOutDate', '<=', expectedOutOfStock.range.end)
  );
};

// Main filter function
// Helper functions to generate constraints
const getStockConstraints = (
  stockStatus: StockFilterType,
  stockRange: { min?: number; target: number }
): QueryConstraint[] => {
  const { target, min } = stockRange;
  switch (stockStatus) {
    case StockFilterType.BELOW_MIN:
      return [where('inventory.current', '<=', target)];
    case StockFilterType.ABOVE_MAX:
      return [where('inventory.current', '>', target)];
    case StockFilterType.OUT_OF_STOCK:
      return [where('inventory.current', '==', 0)];
    case StockFilterType.CUSTOM:
      if (min !== undefined) {
        return [where('inventory.current', '>=', min), where('inventory.current', '<=', target)];
      }
      return [];
    default:
      return [];
  }
};

const getTimeRangeConstraints = (field: string, timeFilter?: TimeFilter): QueryConstraint[] => {
  if (!timeFilter || timeFilter.type !== TimeRangeType.CUSTOM || !timeFilter.range) {
    return [];
  }
  return [where(field, '>=', timeFilter.range.start), where(field, '<=', timeFilter.range.end)];
};

export const filterProductsByUIOptions = async (
  options: InventoryFilterOptions
): Promise<Product[]> => {
  if (!options) {
    throw new Error('Filter options are required');
  }

  const constraints: QueryConstraint[] = [];

  // Handle stock status
  if (options.stockStatus && options.stockStatus !== StockFilterType.ALL) {
    const stockRange = {
      target: options.customStockRange?.target ?? 0,
      min: options.customStockRange?.min,
    };
    constraints.push(...getStockConstraints(options.stockStatus, stockRange));
  }

  // Handle time-based filters
  if (options.expectedOutOfStock) {
    constraints.push(
      ...getTimeRangeConstraints('inventory.expectedOutDate', options.expectedOutOfStock)
    );
  }

  if (options.createdAt) {
    constraints.push(...getTimeRangeConstraints('createdAt', options.createdAt));
  }

  // Handle simple equality filters
  if (options.brandId) {
    constraints.push(where('brandId', '==', options.brandId));
  }
  if (options.locationId) {
    constraints.push(where('inventory.locationId', '==', options.locationId));
  }
  if (options.productType) {
    constraints.push(where('type', '==', options.productType));
  }
  if (options.directSales && options.directSales !== DirectSalesStatus.ALL) {
    constraints.push(
      where('isDirectSales', '==', options.directSales === DirectSalesStatus.HAS_DIRECT)
    );
  }
  if (options.isActive !== undefined) {
    constraints.push(where('isActive', '==', options.isActive));
  }

  // Handle pagination
  if (options.limit) {
    constraints.push(firestoreLimit(options.limit));
  }

  const finalQuery = query(db, ...constraints);
  const snapshot = await getDocs(finalQuery);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
};

// CRUD Operations cho Product
// ======================

/**
 * Get all products
 * @returns Product[]
 * @throws Error if there is an issue
 */
export const getAllProducts = async (): Promise<Product[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, COLLECTIONS.PRODUCTS));
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Product[];
  } catch (error) {
    console.error('Lỗi khi lấy tất cả sản phẩm:', error);
    throw error;
  }
};

/**
 * Get a product by ID
 * @param productId
 * @returns Product | null if not found
 * @throws Error if there is an issue
 */
export const getProductById = async (productId: string): Promise<Product | null> => {
  try {
    const docRef = doc(db, COLLECTIONS.PRODUCTS, productId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
      } as Product;
    }
    return null;
  } catch (error) {
    console.error('Lỗi khi lấy sản phẩm:', error);
    throw error;
  }
};

/**
 * Create a new product
 * @param productData
 * @returns ID of the new product
 * @throws Error if there is an issue
 */
export const createProduct = async (productData: Omit<Product, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, COLLECTIONS.PRODUCTS), {
      ...productData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Lỗi khi tạo sản phẩm:', error);
    throw error;
  }
};

/**
 * Update a product by ID
 */
export const updateProduct = async (
  productId: string,
  productData: Partial<Product>
): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTIONS.PRODUCTS, productId);
    await updateDoc(docRef, {
      ...productData,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Lỗi khi cập nhật sản phẩm:', error);
    throw error;
  }
};

/**
 * Delete a product by ID
 * @param productId
 * @throws Error if there is an issue
 */
export const deleteProduct = async (productId: string): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTIONS.PRODUCTS, productId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Lỗi khi xóa sản phẩm:', error);
    throw error;
  }
};
