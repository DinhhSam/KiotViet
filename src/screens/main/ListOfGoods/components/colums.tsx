import React from 'react';
import { TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Text } from '@components/base/Text';
import { CheckBox } from '@components';
import { Product } from 'firebase/types';

type Column = {
  key: string;
  title: string | React.ReactNode;
  render?: (val: any, row?: Product) => React.ReactNode;
};

type TableColumnsProps = {
  products: Product[];
  selected: string[];
  favorites: string[];
  toggleSelect: (id: string) => void;
  toggleFavorite: (id: string) => void;
  handleSort: (
    column: 'id' | 'name' | 'sellingPrice' | 'star',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => void;
  sortState: {
    id: 'asc' | 'desc' | 'none';
    name: 'asc' | 'desc' | 'none';
    sellingPrice: 'desc' | 'asc' | 'none';
    star: 'asc' | 'desc' | 'favoritesFirst' | 'none';
  };
};

export const TableColumns = ({
  products,
  selected,
  favorites,
  toggleSelect,
  toggleFavorite,
  handleSort,
  sortState,
}: TableColumnsProps): Column[] => {
  console.log('Dữ liệu sản phẩm trong TableColumns:', products);

  const getStarIcon = () => {
    if (sortState.star === 'asc') return 'arrowup';
    if (sortState.star === 'desc') return 'arrowdown';
    if (sortState.star === 'favoritesFirst') return 'star';
    return 'staro';
  };

  const getStarColor = () =>
    sortState.star === 'asc' || sortState.star === 'desc' || sortState.star === 'favoritesFirst'
      ? '#facc15'
      : 'gray';

  const handleStarPress = () => {
    if (sortState.star === 'none') handleSort('star', 'asc');
    else if (sortState.star === 'asc') handleSort('star', 'desc');
    else if (sortState.star === 'desc') handleSort('star', 'favoritesFirst');
    else if (sortState.star === 'favoritesFirst') handleSort('star', 'none');
  };

  const handleIdSort = () => {
    if (sortState.id === 'none') handleSort('id', 'asc');
    else if (sortState.id === 'asc') handleSort('id', 'desc');
    else if (sortState.id === 'desc') handleSort('id', 'none');
  };

  const handleNameSort = () => {
    if (sortState.name === 'none') handleSort('name', 'asc');
    else if (sortState.name === 'asc') handleSort('name', 'desc');
    else if (sortState.name === 'desc') handleSort('name', 'none');
  };

  const handleSellingPriceSort = () => {
    if (sortState.sellingPrice === 'none') handleSort('sellingPrice', 'desc');
    else if (sortState.sellingPrice === 'desc') handleSort('sellingPrice', 'asc');
    else if (sortState.sellingPrice === 'asc') handleSort('sellingPrice', 'none');
  };

  return [
    {
      key: 'checkbox',
      title: (
        <CheckBox
          value={selected.length === products.length}
          onValueChange={() => {
            if (selected.length === products.length) {
              selected.forEach((id) => toggleSelect(id));
            } else {
              products.forEach((p) => {
                if (!selected.includes(p.id)) toggleSelect(p.id);
              });
            }
          }}
        />
      ),
      render: (_: any, row: Product) => (
        <CheckBox value={selected.includes(row.id)} onValueChange={() => toggleSelect(row.id)} />
      ),
    },
    {
      key: 'star',
      title: (
        <TouchableOpacity onPress={handleStarPress}>
          <AntDesign name={getStarIcon()} size={20} color={getStarColor()} />
        </TouchableOpacity>
      ),
      render: (_: any, row: Product) => (
        <TouchableOpacity onPress={() => toggleFavorite(row.id)}>
          <AntDesign
            name={favorites.includes(row.id) ? 'star' : 'staro'}
            size={20}
            color={favorites.includes(row.id) ? '#facc15' : 'gray'}
          />
        </TouchableOpacity>
      ),
    },
    {
      key: 'id',
      title: (
        <TouchableOpacity onPress={handleIdSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Mã hàng
          </Text>
          {sortState.id !== 'none' && (
            <AntDesign
              name={sortState.id === 'asc' ? 'arrowup' : 'arrowdown'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (_: any, row: Product) => (
        <Text type="medium14" className="text-xs text-gray-800">
          {row.id}
        </Text>
      ),
    },
    {
      key: 'name',
      title: (
        <TouchableOpacity onPress={handleNameSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Tên hàng
          </Text>
          {sortState.name !== 'none' && (
            <AntDesign
              name={sortState.name === 'asc' ? 'arrowup' : 'arrowdown'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (_: any, row: Product) => (
        <Text type="medium14" className="text-xs text-gray-800">
          {row.name}
        </Text>
      ),
    },
    {
      key: 'category',
      title: (
        <Text type="medium14" className="text-xs font-bold text-gray-700">
          Danh mục
        </Text>
      ),
      render: (_: any, row: Product) => (
        <Text type="medium14" className="text-xs text-gray-800">
          {typeof row.category === 'string' ? row.category : (row.category?.name ?? 'N/A')}
        </Text>
      ),
    },
    {
      key: 'sellingPrice',
      title: (
        <TouchableOpacity onPress={handleSellingPriceSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Giá bán
          </Text>
          {sortState.sellingPrice !== 'none' && (
            <AntDesign
              name={sortState.sellingPrice === 'desc' ? 'arrowdown' : 'arrowup'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (val: number | undefined, row: Product) => (
        <Text type="medium14" className="text-xs text-gray-800">
          {typeof row.sellingPrice === 'number' && !isNaN(row.sellingPrice)
            ? row.sellingPrice.toLocaleString()
            : 'N/A'}
        </Text>
      ),
    },
    {
      key: 'costPrice',
      title: (
        <Text type="medium14" className="text-xs font-bold text-gray-700">
          Giá vốn
        </Text>
      ),
      render: (val: number | undefined, row: Product) => (
        <Text type="medium14" className="text-xs text-gray-800">
          {typeof row.costPrice === 'number' && !isNaN(row.costPrice)
            ? row.costPrice.toLocaleString()
            : 'N/A'}
        </Text>
      ),
    },
    {
      key: 'inventory.current',
      title: (
        <Text type="medium14" className="text-xs font-bold text-gray-700">
          Tồn kho
        </Text>
      ),
      render: (_: any, row: Product) => (
        <Text type="medium14" className="text-xs text-gray-800">
          {row.inventory?.current ?? 0}
        </Text>
      ),
    },
  ];
};
