import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import * as FileSystem from 'expo-file-system';
import { PriceSheet } from 'firebase/types/PriceSheet';
import * as XLSX from 'xlsx';

import COLLECTIONS from '../collectionNames';
import { Product, Category, Brand } from '../types';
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

// Product Type Enum
// ======================
export enum ProductType {
  ALL = 'Tất cả',
  GOODS = 'Hàng hóa',
  SERVICE = 'Dịch vụ',
  COMBO = 'Combo',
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
  async filterProductsByUIOptions(
    branchId: string,
    options: InventoryFilterOptions
  ): Promise<Product[]> {
    if (!options) {
      throw new Error('Filter options are required');
    }

    const collectionRef = firestore()
      .collection(COLLECTIONS.PRODUCTS)
      .doc(branchId)
      .collection(COLLECTIONS.PRODUCTS);

    let query: FirebaseFirestoreTypes.Query = collectionRef;

    // Áp dụng các equality filters
    if (options.brandId && typeof options.brandId === 'string') {
      query = query.where('brandId', '==', options.brandId);
    }

    if (options.locationId && typeof options.locationId === 'string') {
      query = query.where('inventory.locationId', '==', options.locationId);
    }

    if (
      options.productType &&
      options.productType !== ProductType.ALL &&
      Object.values(ProductType).includes(options.productType)
    ) {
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

    if (options.linkedToSalesChannel !== undefined) {
      query = query.where('linkedToSalesChannel', '==', options.linkedToSalesChannel);
    }

    // Lấy dữ liệu từ Firestore
    let products: Product[] = [];
    try {
      const snapshot = await query.get();
      products = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[];
    } catch (error) {
      console.error('filterProductsByUIOptions - Error fetching data:', error);
      throw error;
    }

    // Lọc phía client để bao gồm tất cả sản phẩm khi typeFilter là ALL
    let filteredProducts = [...products];

    // Lọc theo name
    if (options.name) {
      const searchTerm = options.name.toLowerCase();
      filteredProducts = filteredProducts.filter((product) => {
        const idMatch =
          product.id &&
          typeof product.id === 'string' &&
          product.id.toLowerCase().includes(searchTerm);
        const nameMatch =
          product.name &&
          typeof product.name === 'string' &&
          product.name.toLowerCase().includes(searchTerm);
        return idMatch || nameMatch;
      });
    }

    // Lọc theo stockStatus
    if (options.stockStatus && options.stockStatus !== StockFilterType.ALL) {
      const stockRange = {
        target: options.customStockRange?.target ?? Infinity,
        min: options.customStockRange?.min ?? 0,
      };
      filteredProducts = filteredProducts.filter((product) => {
        if (!product.inventory || product.inventory.current === undefined) {
          console.warn(`Sản phẩm ${product.id} không có dữ liệu tồn kho hợp lệ.`);
          return false;
        }
        const currentStock = product.inventory.current;
        const minStock = product.inventory?.min ?? 0;
        const targetStock = product.inventory?.max ?? stockRange.target;

        switch (options.stockStatus) {
          case StockFilterType.BELOW_MIN:
            return currentStock < minStock;
          case StockFilterType.ABOVE_MAX:
            return currentStock > targetStock;
          case StockFilterType.OUT_OF_STOCK:
            return currentStock === 0;
          case StockFilterType.CUSTOM:
            const customMin = stockRange.min ?? 0;
            const customTarget = stockRange.target ?? Infinity;
            return currentStock >= customMin && currentStock <= customTarget;
          default:
            return true;
        }
      });
    }

    // Lọc theo createdAt
    if (options.createdAt && options.createdAt.type === TimeRangeType.CUSTOM) {
      const { start, end } = options.createdAt.range;
      filteredProducts = filteredProducts.filter((product) => {
        const createdAt = product.createdAt?.toDate
          ? product.createdAt.toDate()
          : new Date(product.createdAt || 0);
        return createdAt >= start && createdAt <= end;
      });
    }

    // Lọc theo expectedOutOfStock
    if (options.expectedOutOfStock && options.expectedOutOfStock.type === TimeRangeType.CUSTOM) {
      const { start, end } = options.expectedOutOfStock.range;
      filteredProducts = filteredProducts.filter((product) => {
        if (!product.inventory?.expectedOutDate) return false;
        const expectedOutDate = product.inventory.expectedOutDate?.toDate
          ? product.inventory.expectedOutDate.toDate()
          : new Date(product.inventory.expectedOutDate || 0);
        return expectedOutDate >= start && expectedOutDate <= end;
      });
    }

    // Áp dụng limit và offset
    if (options.offset) {
      filteredProducts = filteredProducts.slice(options.offset);
    }
    if (options.limit) {
      filteredProducts = filteredProducts.slice(0, options.limit);
    }

    return filteredProducts;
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
      const snapshot = await productsRef.collection('products').where('isActive', '==', true).get();

      // Duyệt qua từng document trong collection
      snapshot.forEach((doc) => {
        if (doc.exists) {
          products.push({ id: doc.id, ...(doc.data() as Product) });
        }
      });

      return products;
    } catch (error) {
      console.error('Lỗi khi lấy tất cả sản phẩm:', error);
      throw error;
    }
  }

  async getProductById(branchId: string, productId: string): Promise<Product> {
    try {
      const doc = await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(branchId)
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productId)
        .get();
      return doc.data() as Product;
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

  async updateProduct(
    productId: string,
    productData: Partial<Product>,
    fileUris?: string[]
  ): Promise<void> {
    try {
      if (!productData.branchSpecific) {
        throw new Error('Chi nhánh sản phẩm không hợp lệ');
      }

      // Remove any undefined fields recursively to satisfy Firestore constraints
      const removeUndefinedDeep = (value: any): any => {
        if (Array.isArray(value)) {
          return value.map((v) => removeUndefinedDeep(v)).filter((v) => v !== undefined);
        }
        if (value && typeof value === 'object') {
          const result: any = {};
          Object.keys(value).forEach((key) => {
            const sanitized = removeUndefinedDeep((value as any)[key]);
            if (sanitized !== undefined) {
              result[key] = sanitized;
            }
          });
          return result;
        }
        return value === undefined ? undefined : value;
      };

      const sanitizedProductData = removeUndefinedDeep(productData) as Partial<Product>;

      let updatedImgs = productData.imgs || [];
      if (fileUris && fileUris.length > 0) {
        try {
          const uploadedUrls = await uploadMultipleFilesToCloudinary(fileUris);
          if (!uploadedUrls.length) {
            throw new Error('Không thể upload ảnh sản phẩm');
          }
          updatedImgs = [...updatedImgs, ...uploadedUrls];
        } catch (error) {
          console.error('Lỗi khi upload ảnh:', error);
          throw new Error('Không thể upload ảnh sản phẩm');
        }
      }

      await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(sanitizedProductData.branchSpecific)
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productId)
        .update({
          ...sanitizedProductData,
          imgs: updatedImgs,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
    } catch (error) {
      console.error('Lỗi khi cập nhật sản phẩm:', error);
      throw error;
    }
  }

  async deleteProduct(branchId: string, productId: string): Promise<string> {
    try {
      await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(branchId)
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productId)
        .update('isActive', false);
      const res = await this.getProductById(branchId, productId);
      return res.id ?? 'Lỗi';
      // return 'Success';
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

  async importExcel(branchId: string, jsonData: any[]): Promise<string> {
    try {
      if (!branchId) throw new Error('branchId không được để trống');
      if (!jsonData || !Array.isArray(jsonData) || jsonData.length === 0) {
        throw new Error('Dữ liệu JSON không hợp lệ hoặc trống');
      }

      // 🟠 **Validate và ánh xạ dữ liệu**
      const validatedProducts: any[] = [];
      const invalidRows: { row: number; errors: string[] }[] = [];

      jsonData.forEach((product: any, index: number) => {
        const errors: string[] = [];

        // Kiểm tra các cột bắt buộc
        if (!product['Mã hàng']) errors.push('Mã hàng không được để trống');
        if (!product['Tên hàng']) errors.push('Tên hàng không được để trống');
        if (product['Giá bán'] === undefined || product['Giá bán'] === null) {
          errors.push('Giá bán không được để trống');
        }

        // Nếu có lỗi, ghi nhận dòng lỗi và bỏ qua sản phẩm này
        if (errors.length > 0) {
          invalidRows.push({ row: index + 2, errors }); // +2 vì có header và index bắt đầu từ 0
          return;
        }

        // Ánh xạ dữ liệu từ Excel sang Product
        const imageUrls = product['Hình ảnh (url1,url2...)']
          ? product['Hình ảnh (url1,url2...)'].split(',').map((url: string) => url.trim())
          : [];

        const categoryHierarchy = product['Nhóm hàng']
          ? product['Nhóm hàng'].split('>').map((cat: string) => cat.trim())
          : [];

        const mappedProduct = {
          id: product['Mã hàng'],
          name: product['Tên hàng'],
          category:
            categoryHierarchy.length > 0
              ? { name: categoryHierarchy[categoryHierarchy.length - 1] }
              : null,
          type: product['Loại hàng']
            ? product['Loại hàng'] === 'Hàng hóa'
              ? ProductType.GOODS
              : product['Loại hàng'] === 'Dịch vụ'
                ? ProductType.SERVICE
                : product['Loại hàng'] === 'Combo - Đóng gói'
                  ? ProductType.COMBO
                  : ProductType.GOODS
            : ProductType.GOODS,
          brand: product['Thương hiệu'] ? { name: product['Thương hiệu'] } : null,
          costPrice: Number(product['Giá vốn']) || 0,
          sellingPrice: Number(product['Giá bán']) || 0,
          imgs: imageUrls.length > 0 ? imageUrls : null,
          inventory: {
            current: Number(product['Tồn kho']) || 0,
            minStock: Number(product['Tồn nhỏ nhất']) || 0,
            maxStock: Number(product['Tồn lớn nhất']) || 0,
          },
          customerOrders: Number(product['KH đặt']) || 0, // Ánh xạ KH đặt
          expectedOutOfStock: product['Dự kiến hết hàng'] || '--', // Ánh xạ Dự kiến hết hàng
          unit: product['ĐVT'] || null,
          itemDetails: product['Hàng thành phần']
            ? product['Hàng thành phần']
                .split(',')
                .map((comp: string) => ({ id: comp.trim(), quantity: 1 }))
            : null,
          weight: Number(product['Trọng lượng']) || 0,
          branchSpecific: branchId,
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

        validatedProducts.push(mappedProduct);
      });

      // 🟠 **Báo cáo các dòng không hợp lệ**
      if (invalidRows.length > 0) {
        const errorMessage = invalidRows
          .map((row) => `Dòng ${row.row}: ${row.errors.join(', ')}`)
          .join('\n');
        console.warn(`Các dòng không hợp lệ:\n${errorMessage}`);
        // Có thể thông báo cho người dùng nếu muốn
        // Alert.alert('Cảnh báo', `Các dòng không hợp lệ:\n${errorMessage}`);
      }

      if (validatedProducts.length === 0) {
        throw new Error('Không có sản phẩm hợp lệ để import');
      }

      // 🟢 **Lưu vào Firebase theo từng chunk**
      const BATCH_SIZE = 500; // Giới hạn batch của Firestore
      for (let i = 0; i < validatedProducts.length; i += BATCH_SIZE) {
        const batch = firestore().batch();
        const chunk = validatedProducts.slice(i, i + BATCH_SIZE);

        chunk.forEach((product) => {
          const productRef = firestore()
            .collection(COLLECTIONS.PRODUCTS)
            .doc(branchId)
            .collection(COLLECTIONS.PRODUCTS)
            .doc(product.id);
          batch.set(productRef, product);
        });

        await batch.commit();
      }

      return `Đã import thành công ${validatedProducts.length} sản phẩm${
        invalidRows.length > 0 ? ` (${invalidRows.length} dòng không hợp lệ)` : ''
      }`;
    } catch (error: any) {
      if (error.message.includes('branchId')) {
        throw new Error('branchId không được để trống');
      } else if (error.message.includes('JSON')) {
        throw new Error('Dữ liệu đầu vào không hợp lệ');
      } else if (error.message.includes('sản phẩm hợp lệ')) {
        throw new Error('Không có dữ liệu hợp lệ để import');
      } else {
        throw new Error('Lỗi khi lưu dữ liệu vào Firebase: ' + error.message);
      }
    }
  }

  // hàm của thiết lấp giá

  async createPriceSheet(priceSheetData: PriceSheet): Promise<string> {
    try {
      if (!priceSheetData.branchId) {
        throw new Error('Chi nhánh không được để trống');
      }

      if (!priceSheetData.name) {
        throw new Error('Tên bảng giá không được để trống');
      }

      const priceSheetId = firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(priceSheetData.branchId)
        .collection(COLLECTIONS.PRICE_SHEETS)
        .doc().id;

      const newPriceSheet = {
        id: priceSheetId,
        ...priceSheetData,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };

      await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(priceSheetData.branchId)
        .collection(COLLECTIONS.PRICE_SHEETS)
        .doc(priceSheetId)
        .set(newPriceSheet);

      return priceSheetId || 'Tạo bảng giá thành công';
    } catch (error: any) {
      throw new Error('Lỗi khi tạo bảng giá: ' + error.message);
    }
  }
  // Thêm hàm queryPriceSheets để kiểm tra trùng lặp
  async queryPriceSheets({
    branchId,
    name,
  }: {
    branchId: string;
    name: string;
  }): Promise<FirebaseFirestoreTypes.QuerySnapshot> {
    try {
      if (!branchId) {
        throw new Error('branchId không được để trống');
      }
      if (!name) {
        throw new Error('Tên bảng giá không được để trống');
      }

      const priceSheetRef = firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(branchId)
        .collection(COLLECTIONS.PRICE_SHEETS);

      return await priceSheetRef.where('name', '==', name).get();
    } catch (error: any) {
      throw new Error('Lỗi khi kiểm tra bảng giá: ' + error.message);
    }
  }
  async deletePriceSheet(branchId: string, priceSheetId: string): Promise<string> {
    try {
      if (!branchId) {
        throw new Error('branchId không được để trống');
      }
      if (!priceSheetId) {
        throw new Error('priceSheetId không được để trống');
      }
      await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(branchId)
        .collection(COLLECTIONS.PRICE_SHEETS)
        .doc(priceSheetId)
        .delete();
      return `Xoá bảng giá ${priceSheetId} thành công`;
    } catch (error: any) {
      throw new Error('Lỗi khi xóa bảng giá:', error.message);
    }
  }
  async updatePriceSheet(branchId: string, priceSheetData: Partial<PriceSheet>): Promise<string> {
    try {
      if (!branchId) {
        throw new Error('branchId không được để trống');
      }
      if (!priceSheetData.id) {
        throw new Error('priceSheetId không được để trống');
      }
      if (!priceSheetData.updatedBy) {
        throw new Error('updatedBy không được để trống');
      }
      await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(branchId)
        .collection(COLLECTIONS.PRICE_SHEETS)
        .doc(priceSheetData.id)
        .update({
          ...priceSheetData,
          updateBy: priceSheetData.updatedBy,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      return `Cập nhật bảng giá ${priceSheetData.id} thành công`;
    } catch (error: any) {
      throw new Error('Lỗi khi cập nhật bảng giá:', error.message);
    }
  }
  async getAllPriceSheets(branchId: string): Promise<PriceSheet[]> {
    try {
      if (!branchId) {
        throw new Error('branchId không được để trống');
      }
      const priceSheetSnapshot = await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(branchId)
        .collection(COLLECTIONS.PRICE_SHEETS)
        .get();
      const priceSheets: PriceSheet[] = [];
      priceSheetSnapshot.forEach((doc) => {
        if (doc.exists) {
          priceSheets.push(doc.data() as PriceSheet);
        }
      });
      return priceSheets;
    } catch (error: any) {
      throw new Error('Lỗi khi lấy tất cả bảng giá:', error.message);
    }
  }
  async getPriceSheetById(branchId: string, priceSheetId: string): Promise<PriceSheet> {
    try {
      if (!branchId) {
        throw new Error('branchId không được để trống');
      }
      if (!priceSheetId) {
        throw new Error('priceSheetId không được để trống');
      }
      const priceSheetSnapshot = await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(branchId)
        .collection(COLLECTIONS.PRICE_SHEETS)
        .doc(priceSheetId)
        .get();
      if (!priceSheetSnapshot.exists) {
        throw new Error('Bảng giá không tồn tại');
      }
      return priceSheetSnapshot.data() as PriceSheet;
    } catch (error: any) {
      throw new Error('Lỗi khi lấy bảng giá:', error.message);
    }
  }

  async filterPriceSheet(
    branchId: string,
    filterData: {
      priceSheet: string[];
      categories?: string[];
      inventory?: 'over_stock' | 'under_stock' | 'out_of_stock' | 'in_stock';
      price?: 'lessThanEqual' | 'equal' | 'greatThanEqual' | 'lessThan' | 'greatThan';
      comparePrice?: number;
      compareType?: string;
    }
  ): Promise<{ id: string; name: string; costPrice: number; sellingPrice: number }[]> {
    try {
      if (!branchId) {
        throw new Error('branchId không được để trống');
      }
      if (!filterData.priceSheet) {
        throw new Error('priceSheet không được để trống');
      }

      // Lấy tất cả sản phẩm từ branch
      const products = await this.getAllProducts(branchId);

      // Lọc sản phẩm theo các điều kiện
      let filteredProducts = [...products];

      // Lọc theo danh mục
      if (filterData.categories && filterData.categories.length > 0) {
        filteredProducts = filteredProducts.filter(
          (product) =>
            product.category && filterData.categories?.includes(product.category.id || '')
        );
      }

      // Lọc theo tồn kho
      if (filterData.inventory) {
        filteredProducts = filteredProducts.filter((product) => {
          const current = product.inventory?.current || 0;
          const minStock = product.inventory?.minStock || 0;
          const maxStock = product.inventory?.maxStock || 0;

          switch (filterData.inventory) {
            case 'over_stock':
              return current > maxStock;
            case 'under_stock':
              return current < minStock;
            case 'out_of_stock':
              return current === 0;
            case 'in_stock':
              return current > 0;
            default:
              return true;
          }
        });
      }

      // Lọc theo giá
      if (filterData.price && filterData.compareType) {
        filteredProducts = filteredProducts.filter((product) => {
          let basePrice: number;
          switch (filterData.compareType) {
            case 'cost':
              basePrice = product.costPrice;
              break;
            case 'importPrice':
              basePrice = product.importPrice || product.costPrice;
              break;
            case 'general':
              basePrice = product.generalPrice || product.sellingPrice;
              break;
            default:
              return false;
          }

          const compareValue = filterData.comparePrice || 0;
          switch (filterData.price) {
            case 'lessThan':
              return product.sellingPrice < compareValue;
            case 'lessThanEqual':
              return product.sellingPrice <= compareValue;
            case 'equal':
              return product.sellingPrice === compareValue;
            case 'greatThan':
              return product.sellingPrice > compareValue;
            case 'greatThanEqual':
              return product.sellingPrice >= compareValue;
            default:
              return false;
          }
        });
      }

      if (filterData.priceSheet && filterData.priceSheet.length > 0) {
        filteredProducts = filteredProducts.filter((product) =>
          filterData.priceSheet?.includes(product.priceSheet!)
        );
      }

      return filteredProducts.map((product) => ({
        id: product.id!,
        name: product.name,
        costPrice: product.costPrice,
        sellingPrice: product.sellingPrice,
      }));
    } catch (error: any) {
      throw new Error('Lỗi khi lọc sản phẩm: ' + error.message);
    }
  }
}

export default new ProductService();
