import React from 'react';
import { Block, Table, Text } from '@components';
import { TableColumns } from './components/colums';
import ProductHeader from './components/ProductHeader';
import ProductDetail from './components/renderRowDetail';
import { Product } from 'firebase/types';
import { useState, useEffect, useMemo, useRef } from 'react';
import productService from 'firebase/service/productService';
import { useAppSelector } from '@hooks';
import FilterModal from './Filter/FilterModal';
import { TouchableOpacity } from 'react-native';
import { InventoryFilterOptions, ProductType } from 'firebase/service/productService';
import { Alert } from 'react-native';

export const ListOfGoods = () => {
  const authState = useAppSelector((state) => state.root?.auth);
  const branchId = authState?.user?.branch;

  const [selected, setSelected] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [originalProducts, setOriginalProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentFilters, setCurrentFilters] = useState<InventoryFilterOptions | null>(null);

  // Fix initial state values to match ProductType enum
  const [selectedType, setSelectedType] = useState<string>(ProductType.ALL);
  const [selectedStock, setSelectedStock] = useState<string>('Tất cả');
  const [customStockMin, setCustomStockMin] = useState<string>('');
  const [customStockTarget, setCustomStockTarget] = useState<string>('');
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [selectedDirectSale, setSelectedDirectSale] = useState<string>('Tất cả');
  const [selectedInspection, setSelectedInspection] = useState<string>('Tất cả');
  const [brandModalVisible, setBrandModalVisible] = useState(false);
  const [showCreatedFromDatePicker, setShowCreatedFromDatePicker] = useState(false);
  const [showCreatedToDatePicker, setShowCreatedToDatePicker] = useState(false);
  const [createdFromDate, setCreatedFromDate] = useState<Date | null>(null);
  const [createdToDate, setCreatedToDate] = useState<Date | null>(null);
  const [selectedCreatedTime, setSelectedCreatedTime] = useState('Toàn thời gian');
  const [selectedLocation, setSelectedLocation] = useState<string>('Tất cả');
  const [selectedDisplayOption, setSelectedDisplayOption] = useState<string>('Tất cả');
  const [searchName, setSearchName] = useState<string>('');

  const productHeaderRef = useRef<{
    resetFilters: () => void;
    applyDefault: () => void;
    openFilterModal: () => void;
  } | null>(null);

  const [sortState, setSortState] = useState<{
    id: 'asc' | 'desc' | 'none';
    name: 'asc' | 'desc' | 'none';
    sellingPrice: 'asc' | 'desc' | 'none';
    star: 'asc' | 'desc' | 'favoritesFirst' | 'none';
    createdAt: 'asc' | 'desc' | 'none';
  }>({
    id: 'none',
    name: 'none',
    sellingPrice: 'none',
    star: 'none',
    createdAt: 'none',
  });

  const fetchProducts = async () => {
    if (!branchId) {
      setError('Không tìm thấy branchId trong thông tin người dùng');
      return;
    }
    setLoading(true);
    try {
      const fetchedProducts = await productService.getAllProducts(branchId);
      const validProducts = fetchedProducts.map((product) => ({
        ...product,
        sellingPrice: typeof product.sellingPrice === 'number' ? product.sellingPrice : 0,
        costPrice: typeof product.costPrice === 'number' ? product.costPrice : 0,
        createdAt: product.createdAt && typeof product.createdAt === 'object' && 'toDate' in product.createdAt
          ? product.createdAt.toDate()
          : product.createdAt,
        updatedAt: product.updatedAt && typeof product.updatedAt === 'object' && 'toDate' in product.updatedAt
          ? product.updatedAt.toDate()
          : product.updatedAt,
      }));

      setProducts(validProducts);
      setOriginalProducts(validProducts);
    } catch (error) {
      setError('Lỗi khi lấy dữ liệu sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [branchId]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSort = (
    column: 'id' | 'name' | 'sellingPrice' | 'star' | 'createdAt',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => {
    setSortState((prev) => ({
      id: column === 'id' ? (mode === 'favoritesFirst' ? 'none' : mode) : 'none',
      name: column === 'name' ? (mode === 'favoritesFirst' ? 'none' : mode) : 'none',
      sellingPrice: column === 'sellingPrice' ? (mode === 'favoritesFirst' ? 'none' : mode) : 'none',
      star: column === 'star' ? mode : 'none',
      createdAt: column === 'createdAt' ? (mode === 'favoritesFirst' ? 'none' : mode) : 'none',
    }));
  };

  const resetFilters = () => {
    setSelectedType(ProductType.ALL);
    setSelectedStock('Tất cả');
    setCustomStockMin('');
    setCustomStockTarget('');
    setSelectedBrand('');
    setSelectedDirectSale('Tất cả');
    setSelectedInspection('Tất cả');
    setSelectedCreatedTime('Toàn thời gian');
    setCreatedFromDate(null);
    setCreatedToDate(null);
    setSelectedLocation('Tất cả');
    setSelectedDisplayOption('Tất cả');
    setSearchName('');
    setCurrentFilters(null);
    // Khôi phục lại danh sách sản phẩm về ban đầu
    setProducts(originalProducts);
  };

  const handleApplyFilters = async (options: InventoryFilterOptions) => {
    if (!branchId) {
      setError('Không tìm thấy branchId trong thông tin người dùng');
      return;
    }
    setLoading(true);
    try {
      // Remove the early return condition - allow filtering even without productType
      const filterOptions: InventoryFilterOptions = {
        name: options.name || undefined,
        stockStatus: options.stockStatus,
        customStockRange: options.customStockRange,
        expectedOutOfStock: options.expectedOutOfStock,
        createdAt: options.createdAt,
        brandId: options.brandId,
        locationId: options.locationId,
        productType: options.productType,
        directSales: options.directSales,
        isActive: options.isActive,
        limit: options.limit,
      };

      const filteredProducts = await productService.filterProductsByUIOptions(
        branchId,
        filterOptions
      );

      const validProducts = filteredProducts.map((product) => ({
        ...product,
        sellingPrice: typeof product.sellingPrice === 'number' ? product.sellingPrice : 0,
        costPrice: typeof product.costPrice === 'number' ? product.costPrice : 0,
        createdAt: product.createdAt && typeof product.createdAt === 'object' && 'toDate' in product.createdAt
          ? product.createdAt.toDate()
          : product.createdAt,
        updatedAt: product.updatedAt && typeof product.updatedAt === 'object' && 'toDate' in product.updatedAt
          ? product.updatedAt.toDate()
          : product.updatedAt,
      }));

      if (validProducts.length === 0) {
        Alert.alert(
          'Không tìm thấy sản phẩm',
          'Không có sản phẩm nào khớp với bộ lọc bạn đã chọn.'
        );
      } else {
        setProducts(validProducts);
        setCurrentFilters(filterOptions);
      }
      setError(null);
    } catch (error) {
      Alert.alert('Thông báo', 'Không tìm thấy sản phẩm');
    } finally {
      setLoading(false);
      setIsModalVisible(false);
    }
  };

  const applyDefault = () => {
    setProducts(originalProducts);
    setCurrentFilters(null);
    resetFilters();
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!branchId) {
      setError('Không tìm thấy branchId trong thông tin người dùng');
      return;
    }
    Alert.alert('Xác nhận xóa', 'Bạn có chắc chắn muốn xóa sản phẩm này không?', [
      {
        text: 'Hủy',
        style: 'cancel',
      },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            await productService.deleteProduct(branchId, productId);
            setProducts(products.filter((product) => product.id !== productId));
            setOriginalProducts(originalProducts.filter((product) => product.id !== productId));
            Alert.alert('Thành công', 'Sản phẩm đã được xóa.');
          } catch (error) {
            Alert.alert('Lỗi', 'Không thể xóa sản phẩm. Vui lòng thử lại.');
          }
        },
      },
    ]);
  };

  const handleUpdateProduct = async (
    productId: string,
    updatedData: Partial<Product>,
    fileUris?: string[]
  ) => {
    if (!branchId) {
      setError('Không tìm thấy branchId trong thông tin người dùng');
      return;
    }
    try {
      const payload: Partial<Product> = {
        ...updatedData,
        branchSpecific: updatedData.branchSpecific || branchId,
      };
      await productService.updateProduct(productId, payload, fileUris);

      await fetchProducts();
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật sản phẩm: ' + (error as Error).message);
    }
  };

  const sortedProducts = useMemo(() => {
    let updatedProducts = [...products];
    
    // Handle favorites sorting (only for star column)
    if (sortState.star === 'favoritesFirst')
      updatedProducts.sort((a, b) => {
        const aIsFavorite = favorites.includes(a.id || '') ? -1 : 1;
        const bIsFavorite = favorites.includes(b.id || '') ? -1 : 1;
        return aIsFavorite - bIsFavorite;
      });
    
    // Handle other sorting
    if (sortState.id === 'asc')
      updatedProducts.sort((a, b) => (a.id || '').localeCompare(b.id || ''));
    else if (sortState.id === 'desc')
      updatedProducts.sort((a, b) => (b.id || '').localeCompare(a.id || ''));
    if (sortState.name === 'asc')
      updatedProducts.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    else if (sortState.name === 'desc')
      updatedProducts.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
    if (sortState.sellingPrice === 'desc')
      updatedProducts.sort((a, b) => b.sellingPrice - a.sellingPrice);
    else if (sortState.sellingPrice === 'asc')
      updatedProducts.sort((a, b) => a.sellingPrice - b.sellingPrice);
    if (sortState.createdAt === 'asc')
      updatedProducts.sort((a, b) => {
        const aDate = typeof a.createdAt === 'object' && a.createdAt && 'toDate' in a.createdAt 
          ? a.createdAt.toDate() 
          : new Date(a.createdAt || 0);
        const bDate = typeof b.createdAt === 'object' && b.createdAt && 'toDate' in b.createdAt 
          ? b.createdAt.toDate() 
          : new Date(b.createdAt || 0);
        return aDate.getTime() - bDate.getTime();
      });
    else if (sortState.createdAt === 'desc')
      updatedProducts.sort((a, b) => {
        const aDate = typeof a.createdAt === 'object' && a.createdAt && 'toDate' in a.createdAt 
          ? a.createdAt.toDate() 
          : new Date(a.createdAt || 0);
        const bDate = typeof b.createdAt === 'object' && b.createdAt && 'toDate' in b.createdAt 
          ? b.createdAt.toDate() 
          : new Date(b.createdAt || 0);
        return bDate.getTime() - aDate.getTime();
      });

    return updatedProducts;
  }, [sortState, favorites, products]);

  const columns = TableColumns({
    products: sortedProducts,
    selected,
    favorites,
    toggleSelect,
    toggleFavorite,
    handleSort,
    sortState,
  });

  const renderRowDetail = (row: Product) => (
    <ProductDetail
      row={row}
      onDelete={() => handleDeleteProduct(row.id || '')}
      onUpdate={(
        updatedData: Partial<Product>,
        productId: string,
        branchSpecific: string,
        fileUris?: string[]
      ) => handleUpdateProduct(row.id || '', updatedData, fileUris)}
    />
  );

  if (!branchId) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14" className="text-red-500">
          Không tìm thấy branchId trong thông tin người dùng
        </Text>
      </Block>
    );
  }

  if (loading) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14">Đang tải dữ liệu...</Text>
      </Block>
    );
  }

  if (error) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14" className="text-red-500">
          {error}
        </Text>
      </Block>
    );
  }

  return (
    <Block className="mt-14 flex-1 bg-white">
      <Table
        columns={columns}
        data={sortedProducts}
        containerClassName="px-2 z-0"
        headerRowClassName="bg-blue-100 mt-6 border-b border-gray-300 py-2"
        headerCellClassName="text-xs font-bold text-gray-700 px-2"
        rowClassName="border-b border-gray-200 py-2"
        cellClassName="text-xs text-gray-800 px-2"
        itemsPerPage={15}
        renderRowDetail={renderRowDetail}
      />
      <Block className="absolute left-0 right-0 top-[-50] items-center justify-between px-4">
        <ProductHeader
          ref={productHeaderRef}
          products={products}
          setProducts={setProducts}
          openFilterModal={() => setIsModalVisible(true)}
          currentFilters={currentFilters}
          setCurrentFilters={setCurrentFilters}
        />
      </Block>
      <FilterModal
        branchId={branchId}
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onApplyFilters={handleApplyFilters}
        onApplyDefault={applyDefault}
        onResetFilters={resetFilters}
        selectedType={selectedType}
        setSelectedType={setSelectedType}
        selectedStock={selectedStock}
        setSelectedStock={setSelectedStock}
        customStockMin={customStockMin}
        setCustomStockMin={setCustomStockMin}
        customStockTarget={customStockTarget}
        setCustomStockTarget={setCustomStockTarget}
        selectedBrand={selectedBrand}
        setSelectedBrand={setSelectedBrand}
        selectedDirectSale={selectedDirectSale}
        setSelectedDirectSale={setSelectedDirectSale}
        selectedInspection={selectedInspection}
        setSelectedInspection={setSelectedInspection}
        brandModalVisible={brandModalVisible}
        setBrandModalVisible={setBrandModalVisible}
        showCreatedFromDatePicker={showCreatedFromDatePicker}
        setShowCreatedFromDatePicker={setShowCreatedFromDatePicker}
        showCreatedToDatePicker={showCreatedToDatePicker}
        setShowCreatedToDatePicker={setShowCreatedToDatePicker}
        createdFromDate={createdFromDate}
        setCreatedFromDate={setCreatedFromDate}
        createdToDate={createdToDate}
        setCreatedToDate={setCreatedToDate}
        selectedCreatedTime={selectedCreatedTime}
        setSelectedCreatedTime={setSelectedCreatedTime}
        selectedLocation={selectedLocation}
        setSelectedLocation={setSelectedLocation}
        selectedDisplayOption={selectedDisplayOption}
        setSelectedDisplayOption={setSelectedDisplayOption}
        searchName={searchName}
        setSearchName={setSearchName}
      />
    </Block>
  );
};
