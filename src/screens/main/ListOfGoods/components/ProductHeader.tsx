import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { TextInput, TouchableOpacity, Alert, Modal } from 'react-native';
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
import FeatureInProgress from '@components/common/FeatureInProgress';
import Fontisto from '@expo/vector-icons/Fontisto';

const ProductHeader = forwardRef(({ products, setProducts, openFilterModal }: any, ref) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showFile, setShowFile] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createType, setCreateType] = useState<ProductType>(ProductType.GOODS);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const filterModalRef = useRef<{ resetFilters: () => void } | null>(null);
  const [originalProducts, setOriginalProducts] = useState<any[]>([]);
  const [showFeatureNotice, setShowFeatureNotice] = useState(false);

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
    setProducts((prev: any[]) => [newProduct, ...prev]);
    setOriginalProducts((prev: any[]) => [newProduct, ...prev]);
  };

  const handleCloseFeatureNotice = () => {
    setShowFeatureNotice(false);
  };

  const handleSearch = (value: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      if (!value.trim()) {
        setProducts([...originalProducts]);
        return;
      }
      const filteredProducts = originalProducts.filter((product: any) => {
        const idMatch =
          product.id &&
          typeof product.id === 'string' &&
          product.id.toLowerCase().includes(value.toLowerCase());
        const nameMatch =
          product.name &&
          typeof product.name === 'string' &&
          product.name.toLowerCase().includes(value.toLowerCase());
        return idMatch || nameMatch;
      });
      if (filteredProducts.length === 0) {
        setProducts([]);
      } else {
        setProducts(filteredProducts);
      }
    }, 300);
  };

  const onSearchChange = (text: string) => {
    setSearchQuery(text);
    handleSearch(text);
  };

  const handleApplyFilters = async (options: InventoryFilterOptions) => {
    try {
      const branchId = products[0]?.branchSpecific;
      if (!branchId) {
        Alert.alert('Lỗi', 'Không tìm thấy branchId trong dữ liệu sản phẩm.');
        return;
      }
      const filteredProducts = await productService.filterProductsByUIOptions(branchId, options);
      const validProducts = filteredProducts.map((product) => ({
        ...product,
        sellingPrice: typeof product.sellingPrice === 'number' ? product.sellingPrice : 0,
        costPrice: typeof product.costPrice === 'number' ? product.costPrice : 0,
      }));
      if (validProducts.length === 0) {
        Alert.alert(
          'Không tìm thấy sản phẩm',
          'Không có sản phẩm nào khớp với bộ lọc bạn đã chọn.',
          [
            {
              text: 'OK',
              onPress: () => {
                setProducts(originalProducts);
              },
            },
          ]
        );
      } else {
        setProducts(validProducts);
        setOriginalProducts([...validProducts]);
      }
    } catch (error) {
      console.error('Lỗi khi áp dụng bộ lọc:', error);
      Alert.alert('Lỗi', 'Đã có lỗi xảy ra khi áp dụng bộ lọc. Vui lòng thử lại.');
    }
  };

  const handleApplyDefault = () => {
    setProducts(originalProducts);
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
      <TouchableOpacity className="mr-3" onPress={() => setShowFeatureNotice(true)}>
        <Image source={filter} className="h-5 w-5" />
      </TouchableOpacity>
      <Block className="mr-3 flex-1 flex-row items-center rounded border border-gray-300 bg-white px-3 py-2">
        <Image source={magnify} className="mr-2 h-4 w-4" />
        <TextInput
          placeholder="Theo mã"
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
              <Text
                className="text-sm text-gray-800"
                type={'regular14'}
                onPress={() => setShowFeatureNotice(true)}>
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
              <Text
                className="text-sm text-gray-800"
                type={'regular14'}
                onPress={() => setShowFeatureNotice(true)}>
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
          <Block className="absolute right-0 top-full z-[1001] w-64 rounded border border-gray-300 bg-white p-4 shadow">
            {/* <ImportExcel
              renderAsDropdownItem={true}
              setProducts={setProducts}
              onImport={() => {
                setShowFile(false);
              }}
            /> */}
            <TouchableOpacity className="ml-4 flex-row" onPress={() => setShowFeatureNotice(true)}>
              <Text type="medium14">ImportExcel</Text>
              <Fontisto name="import" size={18} color="black" />
            </TouchableOpacity>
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
      <TouchableOpacity
        className="rounded bg-green-500 px-3 py-2"
        onPress={() => setShowFeatureNotice(true)}>
        <Image source={list} className="h-5 w-5" />
      </TouchableOpacity>
      <ProductCreateModal
        visible={showCreateModal}
        initialType={createType}
        onClose={() => setShowCreateModal(false)}
        onSaved={handleProductSaved}
      />
      <FilterModal
        visible={false}
        onClose={() => {}}
        onApplyFilters={handleApplyFilters}
        onApplyDefault={handleApplyDefault}
        onResetFilters={() => {
          if (filterModalRef.current?.resetFilters) {
            filterModalRef.current.resetFilters();
          }
        }}
        ref={filterModalRef}
        selectedType={''}
        setSelectedType={() => {}}
        selectedStock={''}
        setSelectedStock={() => {}}
        customStockMin={''}
        setCustomStockMin={() => {}}
        customStockTarget={''}
        setCustomStockTarget={() => {}}
        selectedBrand={''}
        setSelectedBrand={() => {}}
        selectedDirectSale={''}
        setSelectedDirectSale={() => {}}
        brandModalVisible={false}
        setBrandModalVisible={() => {}}
        showCreatedFromDatePicker={false}
        setShowCreatedFromDatePicker={() => {}}
        showCreatedToDatePicker={false}
        setShowCreatedToDatePicker={() => {}}
        createdFromDate={null}
        setCreatedFromDate={() => {}}
        createdToDate={null}
        setCreatedToDate={() => {}}
        selectedCreatedTime={''}
        setSelectedCreatedTime={() => {}}
        selectedLocation={''}
        setSelectedLocation={() => {}}
        selectedDisplayOption={''}
        setSelectedDisplayOption={() => {}}
      />
      <Modal visible={showFeatureNotice} transparent animationType="fade">
        <FeatureInProgress onClose={handleCloseFeatureNotice} />
      </Modal>
    </Block>
  );
});

export default ProductHeader;
