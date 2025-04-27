import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

import COLLECTIONS from '../collectionNames';
import { ProductType, Product, Category, Brand } from '../types';
import { uploadMultipleFilesToCloudinary } from './cloudinary/upload';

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

class ProductService {
  private getStockConstraints(
    stockStatus: StockFilterType,
    stockRange: { min?: number; target: number }
  ): (query: FirebaseFirestoreTypes.CollectionReference) => FirebaseFirestoreTypes.Query {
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
  }

  private getTimeRangeConstraints(
    field: string,
    timeFilter?: TimeFilter
  ): (query: FirebaseFirestoreTypes.CollectionReference) => FirebaseFirestoreTypes.Query {
    if (!timeFilter || timeFilter.type !== TimeRangeType.CUSTOM || !timeFilter.range) {
      return (query) => query;
    }

    return (query) =>
      query.where(field, '>=', timeFilter.range!.start).where(field, '<=', timeFilter.range!.end);
  }

  async filterProductsByUIOptions(options: InventoryFilterOptions): Promise<Product[]> {
    if (!options) {
      throw new Error('Filter options are required');
    }

    const collectionRef = firestore().collection(COLLECTIONS.PRODUCTS);
    let query: FirebaseFirestoreTypes.Query = collectionRef;

    if (options.stockStatus && options.stockStatus !== StockFilterType.ALL) {
      const stockRange = {
        target: options.customStockRange?.target ?? 0,
        min: options.customStockRange?.min,
      };
      const stockConstraint = this.getStockConstraints(options.stockStatus, stockRange);
      query = stockConstraint(collectionRef);
    }

    if (options.expectedOutOfStock) {
      const timeConstraint = this.getTimeRangeConstraints(
        'inventory.expectedOutDate',
        options.expectedOutOfStock
      );
      query = timeConstraint(collectionRef);
    }

    if (options.createdAt) {
      const timeConstraint = this.getTimeRangeConstraints('createdAt', options.createdAt);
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
  }

  async getAllProducts(): Promise<Product[]> {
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
  }

  async getProductById(productId: string): Promise<Product | null> {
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
  }

  async createProduct(productData: Omit<Product, 'id'>, fileUris?: string[]): Promise<string> {
    try {
      if (!productData) {
        throw new Error('Dữ liệu sản phẩm không được để trống');
      }
      let uploadedUrls: string[] = [];
      if (fileUris) {
        try {
          uploadedUrls = await uploadMultipleFilesToCloudinary(fileUris);
          if (!uploadedUrls.length) {
            throw new Error('Không thể upload ảnh sản phẩm');
          }
        } catch (error) {
          console.error('Lỗi khi upload ảnh:', error);
          throw new Error('Không thể upload ảnh sản phẩm');
        }
      }

      const docRef = firestore().collection(COLLECTIONS.PRODUCTS).doc();
      const newId = docRef.id;

      // Set data với ID được gắn vào trường _id
      await docRef.set({
        _id: newId,
        ...productData,
        imgs: uploadedUrls,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });

      return docRef.id;
    } catch (error) {
      console.error('Lỗi khi tạo sản phẩm:', error);
      throw error;
    }
  }

  async updateProduct(productId: string, productData: Partial<Product>): Promise<void> {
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
  }

  async deleteProduct(productId: string): Promise<void> {
    try {
      await firestore().collection(COLLECTIONS.CATEGORIES).doc(productId).delete();
    } catch (error) {
      console.error('Lỗi khi xóa sản phẩm:', error);
      throw error;
    }
  }

  async getAllProductCategories(): Promise<Category[]> {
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
  }

  async getProductCategoryById(categoryId: string): Promise<Category | null> {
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
  }

  async createProductCategory(categoryData: Omit<Category, 'id'>): Promise<string> {
    try {
      const docRef = firestore().collection(COLLECTIONS.CATEGORIES).doc();
      const newId = docRef.id;
      await docRef.set({
        _id: newId,
        ...categoryData,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Lỗi khi tạo danh mục sản phẩm:', error);
      throw error;
    }
  }

  async getAllBrands(): Promise<Brand[]> {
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
  }

  async getBrandById(brandId: string): Promise<Brand | null> {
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
  }

  async createBrand(brandData: Omit<Brand, 'id'>): Promise<string> {
    try {
      const docRef = firestore().collection(COLLECTIONS.BRANDS).doc();
      const newId = docRef.id;
      await docRef.set({
        _id: newId,
        ...brandData,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Lỗi khi tạo thương hiệu:', error);
      throw error;
    }
  }
}

export default new ProductService();
