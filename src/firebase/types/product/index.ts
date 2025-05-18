/**
 * Data model này bao gồm cả
 * sản phẩm và dịch vụ và combo
 * được phân loại theo ProductType
 * */

import { Timestamp } from 'firebase/firestore';

import { Brand } from '../brand';
import { Category } from '../category';

export enum ProductType {
  GOODS = 'goods',
  SERVICE = 'service',
  COMBO = 'combo',
}

export interface Product {
  id?: string; // id của sản phẩm
  name: string; // tên sản phẩm
  category: Category; // nhóm sản phẩm
  type: ProductType; // loại sản phẩm
  brand?: Brand; // thương hiệu sản phẩm
  costPrice: number; // giá nhập
  sellingPrice: number; // giá bán
  imgs?: string[]; // ảnh sản phẩm
  priceSheet?: string; // id bảng giá

  inventory?: {
    current: number; // số lượng hiện tại
    minStock: number; // số lượng tối thiểu
    maxStock: number; // số lượng tối đa
  }; // kho hàng

  itemDetails?: {
    id: string;
    quantity: number;
  }[]; // chi tiết sản phẩm cho combo

  weight?: string; // trọng lượng sản phẩm

  commission?: {
    type: 'percentage' | 'fixed';
    value: number;
  }; // hoa hồng

  branchSpecific: string; // chi nhánh bán sản phẩm
  locate?: string; // vị trí sản phẩm

  createdAt: Timestamp | Date; // thời gian tạo sản phẩm
  updatedAt: Timestamp | Date; // thời gian cập nhật sản phẩm

  notes?: {
    description?: string; // mô tả sản phẩm và
    invoiceNote?: string; // ghi chú cho hóa đơn
  };
  isDirectSales: boolean; // có bán trực tiếp không
  isActive: boolean; // có đang hoạt động không
}
