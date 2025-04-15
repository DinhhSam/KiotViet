import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { CustomCheckBox } from './Checkbox';
import { Text } from '@components/base/Text';

type Column = {
  key: string;
  title: string | React.ReactNode;
  render?: (val: any, row?: any) => React.ReactNode;
};

type TableColumnsProps = {
  products: any[];
  selected: string[];
  favorites: string[];
  toggleSelect: (id: string) => void;
  toggleFavorite: (id: string) => void;
  handleSort: (
    column: 'id' | 'name' | 'salePrice' | 'star',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => void;
  sortState: {
    id: 'asc' | 'desc' | 'none';
    name: 'asc' | 'desc' | 'none';
    salePrice: 'desc' | 'asc' | 'none';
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
  // Logic để xác định biểu tượng hiển thị dựa trên sortState.star
  const getStarIcon = () => {
    if (sortState.star === 'asc') {
      return 'arrowup';
    } else if (sortState.star === 'desc') {
      return 'arrowdown';
    } else if (sortState.star === 'favoritesFirst') {
      return 'star';
    }
    return 'staro';
  };

  const getStarColor = () => {
    if (
      sortState.star === 'asc' ||
      sortState.star === 'desc' ||
      sortState.star === 'favoritesFirst'
    ) {
      return '#facc15';
    }
    return 'gray';
  };

  const handleStarPress = () => {
    if (sortState.star === 'none') {
      handleSort('star', 'asc');
    } else if (sortState.star === 'asc') {
      handleSort('star', 'desc');
    } else if (sortState.star === 'desc') {
      handleSort('star', 'favoritesFirst');
    } else if (sortState.star === 'favoritesFirst') {
      handleSort('star', 'none');
    }
  };

  // Logic cho cột id
  const handleIdSort = () => {
    if (sortState.id === 'none') {
      handleSort('id', 'asc'); // Lần 1: A → Z
    } else if (sortState.id === 'asc') {
      handleSort('id', 'desc'); // Lần 2: Z → A
    } else if (sortState.id === 'desc') {
      handleSort('id', 'none'); // Lần 3: Quay về ban đầu
    }
  };

  // Logic cho cột name
  const handleNameSort = () => {
    if (sortState.name === 'none') {
      handleSort('name', 'asc'); // Lần 1: A → Z
    } else if (sortState.name === 'asc') {
      handleSort('name', 'desc'); // Lần 2: Z → A
    } else if (sortState.name === 'desc') {
      handleSort('name', 'none'); // Lần 3: Quay về ban đầu
    }
  };

  // Logic cho cột salePrice
  const handleSalePriceSort = () => {
    if (sortState.salePrice === 'none') {
      handleSort('salePrice', 'desc'); // Lần 1: Lớn → Thấp
    } else if (sortState.salePrice === 'desc') {
      handleSort('salePrice', 'asc'); // Lần 2: Thấp → Lớn
    } else if (sortState.salePrice === 'asc') {
      handleSort('salePrice', 'none'); // Lần 3: Quay về ban đầu
    }
  };

  return [
    {
      key: 'checkbox',
      title: (
        <CustomCheckBox
          value={selected.length === products.length}
          onValueChange={() => {
            if (selected.length === products.length) {
              selected.forEach((id) => toggleSelect(id));
            } else {
              products.forEach((p) => {
                if (!selected.includes(p.id)) {
                  toggleSelect(p.id);
                }
              });
            }
          }}
        />
      ),
      render: (_: any, row: any) => (
        <CustomCheckBox
          value={selected.includes(row.id)}
          onValueChange={() => toggleSelect(row.id)}
        />
      ),
    },
    {
      key: 'star',
      title: (
        <TouchableOpacity onPress={handleStarPress}>
          <AntDesign name={getStarIcon()} size={20} color={getStarColor()} />
        </TouchableOpacity>
      ),
      render: (_: any, row: any) => (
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
    },
    {
      key: 'salePrice',
      title: (
        <TouchableOpacity onPress={handleSalePriceSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Giá bán
          </Text>
          {sortState.salePrice !== 'none' && (
            <AntDesign
              name={sortState.salePrice === 'desc' ? 'arrowdown' : 'arrowup'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (val: number) => val.toLocaleString(),
    },
  ];
};
