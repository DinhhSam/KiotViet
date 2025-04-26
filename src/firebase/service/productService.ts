import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

import COLLECTIONS from '../collectionNames';
import { ProductType, Product, Category, Brand } from '../types';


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

// Helper functions to generate constraints
const getStockConstraints = (
  stockStatus: StockFilterType,
  stockRange: { min?: number; target: number }
): ((query: FirebaseFirestoreTypes.CollectionReference) => FirebaseFirestoreTypes.Query) => {
  const { target, min } = stockRange;

  switch (stockStatus) {
    case StockFilterType.BELOW_MIN:
      return (query) => query.where('inventory.current', '<=', target);
    case StockFilterType.ABOVE_MAX:
      return (query) => query.where('inventory.current', '>', target);
    case StockFilterType.OUT_OF_STOCK:
      return (query) => query.where('inventory.current', '==', 0);
    case StockFilterType.CUSTOM:
      if (min !== undefined) {
        return (query) =>
          query.where('inventory.current', '>=', min).where('inventory.current', '<=', target);
      }
      return (query) => query;
    default:
      return (query) => query;
  }
};

const getTimeRangeConstraints = (
  field: string,
  timeFilter?: TimeFilter
): ((query: FirebaseFirestoreTypes.CollectionReference) => FirebaseFirestoreTypes.Query) => {
  if (!timeFilter || timeFilter.type !== TimeRangeType.CUSTOM || !timeFilter.range) {
    return (query) => query;
  }

  return (query) =>
    query.where(field, '>=', timeFilter.range!.start).where(field, '<=', timeFilter.range!.end);
};

export const filterProductsByUIOptions = async (
  options: InventoryFilterOptions
): Promise<Product[]> => {
  if (!options) {
    throw new Error('Filter options are required');
  }

  const collectionRef = firestore().collection(COLLECTIONS.PRODUCTS);
  let query: FirebaseFirestoreTypes.Query = collectionRef;

  // Handle stock status
  if (options.stockStatus && options.stockStatus !== StockFilterType.ALL) {
    const stockRange = {
      target: options.customStockRange?.target ?? 0,
      min: options.customStockRange?.min,
    };
    const stockConstraint = getStockConstraints(options.stockStatus, stockRange);
    query = stockConstraint(collectionRef);
  }

  // Handle time-based filters
  if (options.expectedOutOfStock) {
    const timeConstraint = getTimeRangeConstraints(
      'inventory.expectedOutDate',
      options.expectedOutOfStock
    );
    query = timeConstraint(collectionRef);
  }

  if (options.createdAt) {
    const timeConstraint = getTimeRangeConstraints('createdAt', options.createdAt);
    query = timeConstraint(collectionRef);
  }

  // Handle simple equality filters
  if (options.brandId) {
    query = query.where('brandId', '==', options.brandId);
  }
  if (options.locationId) {
    query = query.where('inventory.locationId', '==', options.locationId);
  }
  if (options.productType) {
    query = query.where('type', '==', options.productType);
  }
  if (options.directSales && options.directSales !== DirectSalesStatus.ALL) {
    query = query.where(
      'isDirectSales',
      '==',
      options.directSales === DirectSalesStatus.HAS_DIRECT
    );
  }
  if (options.isActive !== undefined) {
    query = query.where('isActive', '==', options.isActive);
  }

  // Handle pagination
  if (options.limit) {
    query = query.limit(options.limit);
  }

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
};

// CRUD Operations for Product
// ======================

/**
 * Get all products
 * @returns Product[]
 * @throws Error if there is an issue
 */
export const getAllProducts = async (): Promise<Product[]> => {
  try {
    const snapshot = await firestore().collection(COLLECTIONS.PRODUCTS).get();
    return snapshot.docs.map((doc) => ({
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
    const doc = await firestore().collection(COLLECTIONS.PRODUCTS).doc(productId).get();
    if (doc.exists) {
      return {
        id: doc.id,
        ...doc.data(),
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
    const docRef = await firestore()
      .collection(COLLECTIONS.PRODUCTS)
      .add({
        ...productData,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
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
    await firestore()
      .collection(COLLECTIONS.PRODUCTS)
      .doc(productId)
      .update({
        ...productData,
        updatedAt: firestore.FieldValue.serverTimestamp(),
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
    await firestore().collection(COLLECTIONS.PRODUCTS).doc(productId).delete();
  } catch (error) {
    console.error('Lỗi khi xóa sản phẩm:', error);
    throw error;
  }
};

/**
 * Get all Product Categories
 * @returns Category[]
 * @throws Error if there is an issue
 */
export const getAllProductCategories = async (): Promise<Category[]> => {
  try {
    const snapshot = await firestore().collection(COLLECTIONS.CATEGORIES).get();
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Category[];
  } catch (error) {
    console.error('Lỗi khi lấy tất cả danh mục sản phẩm:', error);
    throw error;
  }
};

// =================================
// Product Category CRUD Operations
// =================================

/**
 * Get a Product Category by ID
 * @param categoryId
 * @returns Category | null if not found
 * @throws Error if there is an issue
 */
export const getProductCategoryById = async (categoryId: string): Promise<Category | null> => {
  try {
    const doc = await firestore().collection(COLLECTIONS.CATEGORIES).doc(categoryId).get();
    if (doc.exists) {
      return {
        id: doc.id,
        ...doc.data(),
      } as Category;
    }
    return null;
  } catch (error) {
    console.error('Lỗi khi lấy danh mục sản phẩm:', error);
    throw error;
  }
};

/**
 * Create a new Product Category
 * @param categoryData
 * @returns ID of the new Product Category
 * @throws Error if there is an issue
 */
export const createProductCategory = async (
  categoryData: Omit<Category, 'id'>
): Promise<string> => {
  try {
    const docRef = await firestore()
      .collection(COLLECTIONS.CATEGORIES)
      .add({
        ...categoryData,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
    return docRef.id;
  } catch (error) {
    console.error('Lỗi khi tạo danh mục sản phẩm:', error);
    throw error;
  }
};

// =================================
// Product Brand CRUD Operations
// =================================

/**
 * Get all Brand
 * @returns Brand[]
 * @throws Error if there is an issue
 */
export const getAllBrands = async (): Promise<Brand[]> => {
  try {
    const snapshot = await firestore().collection(COLLECTIONS.BRANDS).get();
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Brand[];
  } catch (error) {
    console.error('Lỗi khi lấy tất cả thương hiệu:', error);
    throw error;
  }
};

/**
 * Get a Brand by ID
 * @param brandId
 * @returns Brand | null if not found
 * @throws Error if there is an issue
 */
export const getBrandById = async (brandId: string): Promise<Brand | null> => {
  try {
    const doc = await firestore().collection(COLLECTIONS.BRANDS).doc(brandId).get();
    if (doc.exists) {
      return {
        id: doc.id,
        ...doc.data(),
      } as Brand;
    }
    return null;
  } catch (error) {
    console.error('Lỗi khi lấy thương hiệu:', error);
    throw error;
  }
};

/**
 * Create a new Brand
 * @param brandData
 * @returns ID of the new Brand
 * @throws Error if there is an issue
 */
export const createBrand = async (brandData: Omit<Brand, 'id'>): Promise<string> => {
  try {
    const docRef = await firestore()
      .collection(COLLECTIONS.BRANDS)
      .add({
        ...brandData,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
    return docRef.id;
  } catch (error) {
    console.error('Lỗi khi tạo thương hiệu:', error);
    throw error;
  }
};
