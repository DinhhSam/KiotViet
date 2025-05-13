import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import * as FileSystem from 'expo-file-system';
import * as XLSX from 'xlsx';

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
  name?: string;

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

  async filterProductsByUIOptions(
    branchId: string,
    options: InventoryFilterOptions
  ): Promise<Product[]> {
    if (!options) {
      throw new Error('Filter options are required');
    }

    // Sửa lại để truy vấn đúng collection con "products"
    const collectionRef = firestore()
      .collection(COLLECTIONS.PRODUCTS)
      .doc(branchId)
      .collection(COLLECTIONS.PRODUCTS);

    let query: FirebaseFirestoreTypes.Query = collectionRef;

    // Thêm điều kiện tìm kiếm theo tên
    if (options.name) {
      query = query.where('name', '>=', options.name).where('name', '<=', options.name + '\uf8ff');
    }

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

  async getAllProducts(branchId: string): Promise<Product[]> {
    try {
      if (!branchId) {
        throw new Error('branchId không được để trống');
      }

      const productsRef = firestore().collection(COLLECTIONS.PRODUCTS).doc(branchId);

      // Lấy tất cả subcollections bằng cách sử dụng collection() thay vì getCollections()
      const products: Product[] = [];

      // Lấy danh sách tất cả các subcollections
      const snapshot = await productsRef.collection('products').get();

      // Duyệt qua từng document trong collection
      snapshot.forEach((doc) => {
        if (doc.exists) {
          products.push(doc.data() as Product);
        }
      });

      return products;
    } catch (error) {
      console.error('Lỗi khi lấy tất cả sản phẩm:', error);
      throw error;
    }
  }

  async getProductById(branchId: string, productId: string): Promise<Product | null> {
    try {
      const doc = await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(branchId)
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productId)
        .get();
      if (doc.exists) {
        return doc.data() as Product;
      }
      return null;
    } catch (error) {
      console.error('Lỗi khi lấy sản phẩm:', error);
      throw error;
    }
  }

  async createProduct(
    productData: Omit<Product, 'id'> & { branchSpecific: string },
    fileUris?: string[]
  ): Promise<string> {
    try {
      // Validate input data
      if (!productData) {
        throw new Error('Dữ liệu sản phẩm không được để trống');
      }

      if (!productData.branchSpecific || typeof productData.branchSpecific !== 'string') {
        throw new Error('Chi nhánh sản phẩm không hợp lệ');
      }

      // Upload images if provided
      let uploadedUrls: string[] = [];
      if (fileUris && fileUris.length > 0) {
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

      // Generate a new product ID
      const productId = firestore().collection(COLLECTIONS.PRODUCTS).doc().id;

      const productDataWithId = {
        id: productId,
        ...productData,
        imgs: uploadedUrls,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };

      // Create product document in the specified branch
      const productRef = firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productData.branchSpecific)
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productId);

      await productRef.set(productDataWithId);

      return productId;
    } catch (error) {
      console.error('Lỗi khi tạo sản phẩm:', error);
      throw error;
    }
  }

  async updateProduct(productId: string, productData: Partial<Product>): Promise<void> {
    try {
      await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productData.branchSpecific)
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

  async deleteProduct(branchId: string, productId: string): Promise<void> {
    try {
      await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(branchId)
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productId)
        .delete();
    } catch (error) {
      console.error('Lỗi khi xóa sản phẩm:', error);
      throw error;
    }
  }

  async getAllProductCategories(branchId: string): Promise<Category[]> {
    try {
      const snapshot = await firestore()
        .collection(COLLECTIONS.CATEGORIES)
        .doc(branchId)
        .collection(COLLECTIONS.CATEGORIES)
        .get();
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Category[];
    } catch (error) {
      console.error('Lỗi khi lấy tất cả danh mục sản phẩm:', error);
      throw error;
    }
  }

  async getProductCategoryById(mCategory: Category): Promise<Category | null> {
    try {
      const doc = await firestore()
        .collection(COLLECTIONS.CATEGORIES)
        .doc(mCategory.branchId)
        .collection(COLLECTIONS.CATEGORIES)
        .doc(mCategory.id)
        .get();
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
      const docRef = firestore()
        .collection(COLLECTIONS.CATEGORIES)
        .doc(categoryData.branchId)
        .collection(COLLECTIONS.CATEGORIES)
        .doc();
      const newId = docRef.id;
      await docRef.set({
        id: newId,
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

  async getAllBrands(branchId: string): Promise<Brand[]> {
    try {
      const snapshot = await firestore()
        .collection(COLLECTIONS.BRANDS)
        .doc(branchId)
        .collection(COLLECTIONS.BRANDS)
        .get();
      return snapshot.docs.map((doc) => doc.data()) as Brand[];
    } catch (error) {
      console.error('Lỗi khi lấy tất cả thương hiệu:', error);
      throw error;
    }
  }

  async getBrandById(mBrand: Brand): Promise<Brand | null> {
    try {
      const doc = await firestore()
        .collection(COLLECTIONS.BRANDS)
        .doc(mBrand.branchId)
        .collection(COLLECTIONS.BRANDS)
        .doc(mBrand.id)
        .get();

      if (doc.exists) {
        return doc.data() as Brand;
      }
      return null;
    } catch (error) {
      console.error('Lỗi khi lấy thương hiệu:', error);
      throw error;
    }
  }

  async createBrand(brandData: Omit<Brand, 'id'>): Promise<string> {
    try {
      const docRef = firestore()
        .collection(COLLECTIONS.BRANDS)
        .doc(brandData.branchId)
        .collection(COLLECTIONS.BRANDS)
        .doc();
      const newId = docRef.id;
      await docRef.set({
        id: newId,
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

  async importExcel(branchId: string, fileUri: string): Promise<string> {
    try {
      if (!branchId) throw new Error('branchId không được để trống');
      if (!fileUri) throw new Error('File Excel không được để trống');

      const base64Data = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const workbook = XLSX.read(base64Data, { type: 'base64' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const products = XLSX.utils.sheet_to_json(firstSheet);

      const validatedProducts = products.map((product: any) => {
        if (!product['Mã hàng'] || !product['Tên hàng'] || !product['Giá bán']) {
          throw new Error('Dữ liệu sản phẩm không hợp lệ: Mã hàng, Tên và Giá bán là bắt buộc');
        }

        const imageUrls = product['Hình ảnh']
          ? product['Hình ảnh'].split(',').map((url: string) => url.trim())
          : [];

        const categoryHierarchy = product['Nhóm hàng']
          ? product['Nhóm hàng'].split('>').map((cat: string) => cat.trim())
          : [];

        return {
          id: product['Mã hàng'] || null,
          name: product['Tên hàng'] || null,
          category:
            categoryHierarchy.length > 0
              ? { name: categoryHierarchy[categoryHierarchy.length - 1] }
              : null,
          type: product['Loại hàng'] || ProductType.GOODS,
          brand: product['Thương hiệu'] ? { name: product['Thương hiệu'] } : null,
          costPrice: Number(product['Giá vốn']) || null,
          sellingPrice: Number(product['Giá bán']) || null,
          imgs: imageUrls.length > 0 ? imageUrls : null,
          inventory: {
            current: Number(product['Tồn kho']) || null,
            minStock: Number(product['Tồn nhỏ nhất']) || null,
            maxStock: Number(product['Tồn lớn nhất']) || null,
          },
          itemDetails: product['Hàng thành phần']
            ? product['Hàng thành phần']
                .split(',')
                .map((comp: string) => ({ id: comp.trim(), quantity: 1 }))
            : null,
          weight: product['Trọng lượng'] || null,
          branchSpecific: branchId || null,
          locate: product['Vị trí'] || null,
          createdAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
          notes: {
            description: product['Mô tả'] || null,
            invoiceNote: product['Mẫu ghi chú'] || null,
          },
          isDirectSales: Number(product['Được bán trực tiếp']) === 1,
          isActive: Number(product['Đang kinh doanh']) === 1,
        };
      });

      const batch = firestore().batch();
      validatedProducts.forEach((product) => {
        const productRef = firestore()
          .collection(COLLECTIONS.PRODUCTS)
          .doc(branchId)
          .collection(COLLECTIONS.PRODUCTS)
          .doc(product.id);
        batch.set(productRef, product);
      });

      await batch.commit();

      return `Đã import thành công ${validatedProducts.length} sản phẩm`;
    } catch (error: any) {
      throw new Error('Lỗi khi import file Excel: ' + error.message);
    }
  }
}

export default new ProductService();
