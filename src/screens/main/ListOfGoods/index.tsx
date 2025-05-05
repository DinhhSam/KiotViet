import { Block, Table, Text } from '@components';
import { TableColumns } from './components/colums';
import ProductHeader from './components/ProductHeader';
import ProductDetail from './components/renderRowDetail';
import { Product } from 'firebase/types';
import { useState, useEffect, useMemo } from 'react';
import productService from 'firebase/service/productService';
import { useAppSelector } from '@hooks';

export const ListOfGoods = () => {
  const authState = useAppSelector((state) => state.root?.auth);
  const branchId = authState?.user?.branch; // Lấy branchId từ auth reducer

  const [selected, setSelected] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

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

      console.log('Giá trị branchId từ auth reducer:', branchId); // Log giá trị branchId

      setLoading(true);
      try {
        const fetchedProducts = await productService.getAllProducts(branchId);
        console.log('Danh sách sản phẩm:', fetchedProducts);

        if (fetchedProducts.length === 0) {
          setError(`Không tìm thấy sản phẩm cho chi nhánh: ${branchId}`);
          setProducts([]);
          return;
        }

        const validProducts = fetchedProducts.map((product) => ({
          ...product,
          sellingPrice: typeof product.sellingPrice === 'number' ? product.sellingPrice : 0,
          costPrice: typeof product.costPrice === 'number' ? product.costPrice : 0,
        }));

        setProducts(validProducts);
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

  const sortedProducts = useMemo(() => {
    let updatedProducts = [...products];

    if (sortState.star === 'asc') {
      updatedProducts.sort((a, b) => (a.star || 0) - (b.star || 0));
    } else if (sortState.star === 'desc') {
      updatedProducts.sort((a, b) => (b.star || 0) - (a.star || 0));
    } else if (sortState.star === 'favoritesFirst') {
      updatedProducts.sort((a, b) => {
        const aIsFavorite = favorites.includes(a.id) ? -1 : 1;
        const bIsFavorite = favorites.includes(b.id) ? -1 : 1;
        return aIsFavorite - bIsFavorite;
      });
    }

    if (sortState.id === 'asc') {
      updatedProducts.sort((a, b) => a.id.localeCompare(b.id));
    } else if (sortState.id === 'desc') {
      updatedProducts.sort((a, b) => b.id.localeCompare(a.id));
    }

    if (sortState.name === 'asc') {
      updatedProducts.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortState.name === 'desc') {
      updatedProducts.sort((a, b) => b.name.localeCompare(a.name));
    }

    if (sortState.sellingPrice === 'desc') {
      updatedProducts.sort((a, b) => b.sellingPrice - a.sellingPrice);
    } else if (sortState.sellingPrice === 'asc') {
      updatedProducts.sort((a, b) => a.sellingPrice - b.sellingPrice);
    }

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

  const renderRowDetail = (row: Product) => {
    console.log('Chi tiết sản phẩm:', row.id);
    return <ProductDetail row={row} />;
  };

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

  if (!loading && !error && sortedProducts.length === 0) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14" className="text-gray-600">
          Không có sản phẩm nào để hiển thị.
        </Text>
      </Block>
    );
  }

  return (
    <Block className="flex-1 bg-white">
      <Block className="mt-2 flex-1">
        <ProductHeader products={sortedProducts} setProducts={setProducts} />
        <Table
          columns={columns}
          data={sortedProducts}
          containerClassName="px-2"
          headerRowClassName="bg-blue-100 border-b border-gray-300 py-2"
          headerCellClassName="text-xs font-bold text-gray-700 px-2"
          rowClassName="border-b border-gray-200 py-2"
          cellClassName="text-xs text-gray-800 px-2"
          itemsPerPage={15}
          renderRowDetail={renderRowDetail}
        />
      </Block>
    </Block>
  );
};
