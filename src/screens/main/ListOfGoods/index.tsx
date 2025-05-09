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
import { InventoryFilterOptions } from 'firebase/service/productService';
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

  const [selectedType, setSelectedType] = useState<string>('Hàng hóa');
  const [selectedStock, setSelectedStock] = useState<string>('Tất cả');
  const [customStockMin, setCustomStockMin] = useState<string>('');
  const [customStockTarget, setCustomStockTarget] = useState<string>('');
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [selectedDirectSale, setSelectedDirectSale] = useState<string>('Tất cả');
  const [brandModalVisible, setBrandModalVisible] = useState(false);
  const [showCreatedFromDatePicker, setShowCreatedFromDatePicker] = useState(false);
  const [showCreatedToDatePicker, setShowCreatedToDatePicker] = useState(false);
  const [createdFromDate, setCreatedFromDate] = useState<Date | null>(null);
  const [createdToDate, setCreatedToDate] = useState<Date | null>(null);
  const [selectedCreatedTime, setSelectedCreatedTime] = useState('Toàn thời gian');
  const [selectedLocation, setSelectedLocation] = useState<string>('Tất cả');
  const [selectedDisplayOption, setSelectedDisplayOption] = useState<string>('Tất cả');
  const [searchName, setSearchName] = useState<string>(''); // Thêm state cho tên sản phẩm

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
  }>({
    id: 'none',
    name: 'none',
    sellingPrice: 'none',
    star: 'none',
  });

  useEffect(() => {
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
        }));
        setProducts(validProducts);
        setOriginalProducts(validProducts);
      } catch (error) {
        console.error('Lỗi khi fetch sản phẩm:', error);
        setError('Lỗi khi lấy dữ liệu sản phẩm');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [branchId]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSort = (
    column: 'id' | 'name' | 'sellingPrice' | 'star',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => {
    setSortState((prev) => ({
      id: column === 'id' ? mode : 'none',
      name: column === 'name' ? mode : 'none',
      sellingPrice: column === 'sellingPrice' ? mode : 'none',
      star: column === 'star' ? mode : 'none',
    }));
  };

  const resetFilters = () => {
    setSelectedType('Hàng hóa');
    setSelectedStock('Tất cả');
    setCustomStockMin('');
    setCustomStockTarget('');
    setSelectedBrand('');
    setSelectedDirectSale('Tất cả');
    setSelectedCreatedTime('Toàn thời gian');
    setCreatedFromDate(null);
    setCreatedToDate(null);
    setSelectedLocation('Tất cả');
    setSelectedDisplayOption('Tất cả');
    setSearchName(''); // Reset tên sản phẩm
    setProducts(originalProducts);
  };

  const handleApplyFilters = async (options: InventoryFilterOptions) => {
    if (!branchId) {
      setError('Không tìm thấy branchId trong thông tin người dùng');
      return;
    }
    setLoading(true);
    try {
      // Chỉ áp dụng một bộ lọc phạm vi tại một thời điểm
      let filterOptions: InventoryFilterOptions = { ...options };

      // Nếu có bộ lọc tên, ưu tiên bộ lọc tên và bỏ các bộ lọc phạm vi khác
      if (options.name) {
        filterOptions = {
          name: options.name,
          productType: options.productType,
          brandId: options.brandId,
          locationId: options.locationId,
          directSales: options.directSales,
          isActive: options.isActive,
        };
      }
      // Nếu không có bộ lọc tên, nhưng có bộ lọc tồn kho, ưu tiên bộ lọc tồn kho
      else if (options.stockStatus && options.stockStatus !== 'all') {
        filterOptions = {
          stockStatus: options.stockStatus,
          customStockRange: options.customStockRange,
          productType: options.productType,
          brandId: options.brandId,
          locationId: options.locationId,
          directSales: options.directSales,
          isActive: options.isActive,
        };
      }
      // Nếu không có bộ lọc tên và tồn kho, nhưng có bộ lọc thời gian, ưu tiên bộ lọc thời gian
      else if (options.createdAt && options.createdAt.type === 'custom') {
        filterOptions = {
          createdAt: options.createdAt,
          productType: options.productType,
          brandId: options.brandId,
          locationId: options.locationId,
          directSales: options.directSales,
          isActive: options.isActive,
        };
      }

      const filteredProducts = await productService.filterProductsByUIOptions(
        branchId,
        filterOptions
      );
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
      }
      setError(null);
    } catch (error) {
      console.error('Lỗi khi áp dụng bộ lọc:', error);
      setError('Lỗi khi áp dụng bộ lọc');
    } finally {
      setLoading(false);
      setIsModalVisible(false);
    }
  };

  const applyDefault = () => {
    setProducts(originalProducts);
  };

  const sortedProducts = useMemo(() => {
    let updatedProducts = [...products];
    if (sortState.star === 'asc') updatedProducts.sort((a, b) => (a.star || 0) - (b.star || 0));
    else if (sortState.star === 'desc')
      updatedProducts.sort((a, b) => (b.star || 0) - (a.star || 0));
    else if (sortState.star === 'favoritesFirst')
      updatedProducts.sort((a, b) => {
        const aIsFavorite = favorites.includes(a.id || '') ? -1 : 1;
        const bIsFavorite = favorites.includes(b.id || '') ? -1 : 1;
        return aIsFavorite - bIsFavorite;
      });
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

  const renderRowDetail = (row: Product) => <ProductDetail row={row} />;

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
        headerRowClassName="bg-blue-100 mt-2 border-b border-gray-300 py-2"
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
        />
      </Block>
      <FilterModal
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

export default ListOfGoods;
