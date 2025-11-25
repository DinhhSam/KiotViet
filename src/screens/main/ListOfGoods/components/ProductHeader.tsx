import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { TextInput, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { Image } from '@components/base/Image';
import { filter, magnify, list } from '@config/images';
import ProductCreateModal from '../product-create/ProductCreateModal';
import ImportExcel from './ImportExcel';
import ExportExcel from './ExportExcel';
import FilterModal from '../Filter/FilterModal';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { ProductType } from 'firebase/types';
import { InventoryFilterOptions } from 'firebase/service/productService';
import productService from 'firebase/service/productService';
import { useAppSelector } from '@hooks';

interface ProductHeaderProps {
  products: any[];
  setProducts: (products: any[]) => void;
  openFilterModal: () => void;
  currentFilters: InventoryFilterOptions | null;
  setCurrentFilters: (filters: InventoryFilterOptions | null) => void;
}

// Helper function để xử lý createdAt và updatedAt
const processProductDates = (product: any) => ({
  ...product,
  sellingPrice: typeof product.sellingPrice === 'number' ? product.sellingPrice : 0,
  costPrice: typeof product.costPrice === 'number' ? product.costPrice : 0,
  createdAt: product.createdAt && typeof product.createdAt === 'object' && 'toDate' in product.createdAt
    ? product.createdAt.toDate().toISOString()
    : product.createdAt,
  updatedAt: product.updatedAt && typeof product.updatedAt === 'object' && 'toDate' in product.updatedAt
    ? product.updatedAt.toDate().toISOString()
    : product.updatedAt,
});

const ProductHeader = forwardRef(
  (
    {
      products,
      setProducts,
      openFilterModal,
      currentFilters,
      setCurrentFilters,
    }: ProductHeaderProps,
    ref
  ) => {
    const [showMenu, setShowMenu] = useState(false);
    const [showFile, setShowFile] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createType, setCreateType] = useState<ProductType>(ProductType.GOODS);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const filterModalRef = useRef<{ resetFilters: () => void } | null>(null);
    const [originalProducts, setOriginalProducts] = useState<any[]>([]);
    const authState = useAppSelector((state) => state.root?.auth);
    const branchId = authState?.user?.branch;

    useEffect(() => {
      if (products.length > 0 && originalProducts.length === 0) {
        setOriginalProducts([...products]);
      }
    }, [products]);

    useEffect(() => {
      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }, []);

    const handleProductSaved = (newProduct: any) => {
      const processedProduct = processProductDates(newProduct);
      setProducts([processedProduct, ...products]);
      setOriginalProducts([processedProduct, ...originalProducts]);
    };

    const handleSearch = async (value: string) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(async () => {
        if (!branchId) {
          console.error('BranchId is missing');
          return;
        }

        // If search is empty, apply current filters without name filter
        if (!value.trim()) {
          if (currentFilters) {
            const updatedFilters: InventoryFilterOptions = {
              ...currentFilters,
              name: undefined,
            };
            try {
              const filteredProducts = await productService.filterProductsByUIOptions(
                branchId,
                updatedFilters
              );
              const validProducts = filteredProducts.map((product) => processProductDates(product));
              setProducts(validProducts);
            } catch (error) {
              console.error('Error during search:', error);
            }
          } else {
            // If no filters, get all products
            try {
              const allProducts = await productService.getAllProducts(branchId);
              const validProducts = allProducts.map((product) => processProductDates(product));
              setProducts(validProducts);
            } catch (error) {
              console.error('Error getting all products:', error);
            }
          }
          return;
        }

        // Apply search with current filters
        const updatedFilters: InventoryFilterOptions = {
          ...(currentFilters || {}),
          name: value.trim() || undefined,
        };

        try {
          if (!branchId) {
            console.error('BranchId is missing');
            return;
          }
          const filteredProducts = await productService.filterProductsByUIOptions(
            branchId!,
            updatedFilters
          );
          
          // Xử lý createdAt giống như trong fetchProducts ban đầu
          const validProducts = filteredProducts.map((product) => processProductDates(product));
          
          setProducts(validProducts);
        } catch (error) {
          console.error('Error during search:', error);
        }
      }, 300);
    };

    const onSearchChange = (text: string) => {
      setSearchQuery(text);
      handleSearch(text);
    };

    const handleApplyDefault = async () => {
      if (!branchId) {
        console.error('BranchId is missing');
        return;
      }
      try {
        const allProducts = await productService.getAllProducts(branchId);
        
        // Xử lý createdAt giống như trong fetchProducts ban đầu
        const validProducts = allProducts.map((product) => processProductDates(product));
        
        setProducts(validProducts);
        setOriginalProducts([...validProducts]);
        setCurrentFilters(null);
        setSearchQuery('');
      } catch (error) {
        console.error('Error applying default:', error);
      }
    };

    React.useImperativeHandle(
      ref,
      () => ({
        resetFilters: () => {
          if (filterModalRef.current?.resetFilters) {
            filterModalRef.current.resetFilters();
          }
        },
        applyDefault: handleApplyDefault,
        openFilterModal,
      }),
      [filterModalRef, handleApplyDefault, openFilterModal]
    );

    return (
      <Block className="relative z-50 flex-row items-center bg-gray-100 px-4 py-3">
        <TouchableOpacity className="mr-3" onPress={openFilterModal}>
          <Image source={filter} className="h-5 w-5" />
        </TouchableOpacity>
        <Block className="mr-3 flex-1 flex-row items-center rounded border border-gray-300 bg-white px-3 py-2">
          <Image source={magnify} className="mr-2 h-4 w-4" />
          <TextInput
            placeholder="Theo mã, tên hàng"
            placeholderTextColor="#6b7280"
            className="flex-1 text-sm text-gray-800"
            value={searchQuery}
            onChangeText={onSearchChange}
          />
        </Block>
        <Block className="relative mr-2">
          <TouchableOpacity
            className="rounded bg-green-500 px-3 py-2"
            onPress={() => {
              setShowMenu(!showMenu);
              setShowFile(false);
            }}>
            <AntDesign name="plus" size={20} color="#fff" />
          </TouchableOpacity>
          {showMenu && (
            <Block className="absolute right-0 top-full z-[1001] w-64 rounded border border-gray-300 bg-white shadow">
              <TouchableOpacity
                className="border-b border-gray-200 px-4 py-3"
                onPress={() => {
                  setCreateType(ProductType.GOODS);
                  setShowCreateModal(true);
                  setShowMenu(false);
                }}>
                <Text className="text-sm text-gray-800" type={'regular14'}>
                  Thêm hàng hoá
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="border-b border-gray-200 px-4 py-3"
                onPress={() => {
                  setCreateType(ProductType.SERVICE);
                  setShowCreateModal(true);
                  setShowMenu(false);
                }}>
                <Text className="text-sm text-gray-800" type={'regular14'}>
                  Thêm dịch vụ
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="px-4 py-3"
                onPress={() => {
                  setCreateType(ProductType.COMBO);
                  setShowCreateModal(true);
                  setShowMenu(false);
                }}>
                <Text className="text-sm text-gray-800" type={'regular14'}>
                  Thêm combo - đóng gói
                </Text>
              </TouchableOpacity>
            </Block>
          )}
        </Block>
        <Block className="relative mr-2">
          <TouchableOpacity
            className="rounded bg-green-500 px-3 py-2"
            onPress={() => {
              setShowFile(!showFile);
              setShowMenu(false);
            }}>
            <FontAwesome name="file" size={20} color="#fff" />
          </TouchableOpacity>
          {showFile && (
            <Block className="absolute right-0 top-full z-[1001] w-64 rounded border border-gray-300 bg-white shadow">
              <ImportExcel
                branchId={branchId}
                existingProducts={products}
                onImportSuccess={async () => {
                  const newProducts = await productService.getAllProducts(branchId);
                  setProducts(newProducts);
                  setOriginalProducts([...newProducts]);
                }}
                updateProductList={(newProducts) => {
                  setProducts(newProducts);
                  setOriginalProducts([...newProducts]);
                }}
              />
              <ExportExcel
                renderAsDropdownItem={true}
                products={products}
                onExport={() => {
                  setShowFile(false);
                }}
              />
            </Block>
          )}
        </Block>
        {/* <TouchableOpacity className="rounded bg-green-500 px-3 py-2">
          <Image source={list} className="h-5 w-5" />
        </TouchableOpacity> */}
        <ProductCreateModal
          visible={showCreateModal}
          initialType={createType}
          onClose={() => setShowCreateModal(false)}
          onSaved={handleProductSaved}
        />
      </Block>
    );
  }
);

export default ProductHeader;
