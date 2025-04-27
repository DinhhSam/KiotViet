import { Block, Table, Text } from '@components';
import { TableColumns } from './components/colums';
import ProductHeader from './components/ProductHeader';
import ProductDetail from './components/renderRowDetail';
import productService from 'firebase/service/productService';
import { Product } from 'firebase/types';
import { useState, useEffect, useMemo } from 'react';

export const ListOfGoods = () => {
  const [selected, setSelected] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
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
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const fetchedProducts = await productService.getAllProducts();
        console.log('>>>>>>>>>>>>>>:', fetchedProducts);

        // Đảm bảo tất cả sản phẩm có sellingPrice và costPrice
        const validProducts = fetchedProducts.map((product) => ({
          ...product,
          sellingPrice: typeof product.sellingPrice === 'number' ? product.sellingPrice : 0, // Giá trị mặc định nếu thiếu
          costPrice: typeof product.costPrice === 'number' ? product.costPrice : 0, // Giá trị mặc định nếu thiếu
        }));

        setProducts(validProducts);
      } catch (error) {
        console.error('Lỗi khi fetch sản phẩm trong ListOfGoods:', error);
        setError('Lỗi khi lấy dữ liệu sản phẩm');
      } finally {
        setLoading(false);
        console.log('Hoàn tất fetch sản phẩm, loading:', false);
      }
    };
    fetchProducts();
  }, []);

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
      updatedProducts.sort((a, b) => a.id.localeCompare(b.id));
    } else if (sortState.star === 'desc') {
      updatedProducts.sort((a, b) => b.id.localeCompare(a.id));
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
      updatedProducts.sort((a, b) => b.name.localeCompare(b.name));
    }

    if (sortState.sellingPrice === 'desc') {
      updatedProducts.sort((a, b) => b.sellingPrice - a.sellingPrice);
    } else if (sortState.sellingPrice === 'asc') {
      updatedProducts.sort((a, b) => a.sellingPrice - b.sellingPrice);
    }

    console.log('Danh sách sản phẩm sau khi sắp xếp (sau):', updatedProducts);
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
    console.log('Hiển thị chi tiết sản phẩm:', row.id);
    return <ProductDetail row={row} />;
  };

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
