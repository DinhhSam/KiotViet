import React, { useState, useMemo } from 'react';
import { Block, Table } from '@components';
import { TableColumns } from './components/colums';
import ProductHeader from './components/ProductHeader';
import ProductDetail from './components/renderRowDetail';

// Hàm tạo dữ liệu sản phẩm mẫu§
const generateProducts = (count: number) => {
  const products = [];
  for (let i = 120; i <= count; i++) {
    products.push({
      id: `SP1251152${i}`,
      name: `PRODUCT ${i}`,
      salePrice: 50000 + i * 1000,
      capitalPrice: 50000 + i * 500,
      costPrice: 0,
      stock: 0,
      createdAt: `11/04/2025 07:${i < 10 ? '0' + i : i}`,
      outOfStockDate: '---',
      image: 'https://cdn-app.kiotviet.vn/retailler/Content/img/default-product.png',
      group: 'PHÂN BÓN LÁ',
      type: 'Hàng hóa',
      note: `note${i}`,
      stockLimit: '0 > 999,999,999',
      weight: `${i}kg`,
      supplier: `shoppe${i}`,
      position: `${i}`,
      brand: `Thuong hieu ${i}`,
      description: `Mo ta ${i}`,
      isDirectSale: true,
      isPointAccumulated: false,
    });
  }
  return products;
};

// Tạo products ban đầu
let initialProducts = generateProducts(1000);

export const ListOfGoods = () => {
  const [selected, setSelected] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sortState, setSortState] = useState({
    id: 'none',
    name: 'none',
    salePrice: 'none',
    star: 'none',
  });
  const [products, setProducts] = useState(initialProducts);

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSort = (
    column: 'id' | 'name' | 'salePrice' | 'star',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => {
    setSortState((prev) => ({
      id: column === 'id' ? mode : 'none',
      name: column === 'name' ? mode : 'none',
      salePrice: column === 'salePrice' ? mode : 'none',
      star: column === 'star' ? mode : 'none',
    }));
  };

  const sortedProducts = useMemo(() => {
    let updatedProducts = [...products];

    if (sortState.star === 'asc') {
      updatedProducts.sort((a, b) => a.id.localeCompare(b.id));
    } else if (sortState.star === 'desc') {
      updatedProducts.sort((a, b) => b.id.localeCompare(b.id));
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
      updatedProducts.sort((a, b) => b.id.localeCompare(b.id));
    }

    if (sortState.name === 'asc') {
      updatedProducts.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortState.name === 'desc') {
      updatedProducts.sort((a, b) => b.name.localeCompare(b.name));
    }

    if (sortState.salePrice === 'desc') {
      updatedProducts.sort((a, b) => b.salePrice - a.salePrice);
    } else if (sortState.salePrice === 'asc') {
      updatedProducts.sort((a, b) => a.salePrice - b.salePrice);
    }

    return updatedProducts;
  }, [sortState, favorites, products]);

  const columns = TableColumns({
    products: products,
    selected,
    favorites,
    toggleSelect,
    toggleFavorite,
    handleSort,
    sortState,
  });

  const renderRowDetail = (row: any) => {
    return <ProductDetail row={row} />;
  };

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
