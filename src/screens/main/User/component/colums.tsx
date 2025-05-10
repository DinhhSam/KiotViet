import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Text } from '@components/base/Text';
import { CheckBox } from '@components';

type Column = {
  key: string;
  title: string | React.ReactNode;
  render?: (val: any, row?: any) => React.ReactNode;
};

type TableColumnsProps = {
  customers: any[];
  selected: string[];
  favorites: string[];
  toggleSelect: (id: string) => void;
  toggleFavorite: (id: string) => void;
  handleSort: (
    column: 'id' | 'name' | 'star',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => void;
  sortState: {
    id: 'asc' | 'desc' | 'none';
    name: 'asc' | 'desc' | 'none';
    star: 'asc' | 'desc' | 'favoritesFirst' | 'none';
  };
};

export const UserTableColumns = ({
  customers,
  selected,
  favorites,
  toggleSelect,
  toggleFavorite,
  handleSort,
  sortState,
}: TableColumnsProps): Column[] => {
  const getStarIcon = () => {
    if (sortState.star === 'favoritesFirst') return 'star';
    return 'staro';
  };

  const getStarColor = () =>
    sortState.star === 'favoritesFirst' ? '#facc15' : 'gray';

  const handleStarSort = () => {
    handleSort(
      'star',
      sortState.star === 'none'
        ? 'favoritesFirst'
        : sortState.star === 'favoritesFirst'
        ? 'none'
        : 'favoritesFirst'
    );
  };

  const handleIdSort = () => {
    const next =
      sortState.id === 'none' ? 'asc' : sortState.id === 'asc' ? 'desc' : 'none';
    handleSort('id', next);
  };

  const handleNameSort = () => {
    const next =
      sortState.name === 'none' ? 'asc' : sortState.name === 'asc' ? 'desc' : 'none';
    handleSort('name', next);
  };

  return [
    {
      key: 'checkbox',
      title: (
        <CheckBox
          value={selected.length === customers.length}
          onValueChange={() => {
            if (selected.length === customers.length) {
              selected.forEach((id) => toggleSelect(id));
            } else {
              customers.forEach((c) => {
                if (!selected.includes(c.id)) {
                  toggleSelect(c.id);
                }
              });
            }
          }}
        />
      ),
      render: (_: any, row: any) => (
        <CheckBox
          value={selected.includes(row.id)}
          onValueChange={() => toggleSelect(row.id)}
        />
      ),
    },
    {
      key: 'star',
      title: (
        <TouchableOpacity onPress={handleStarSort}>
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
            Mã KH
          </Text>
          {sortState.id !== 'none' && (
            <AntDesign
              name={sortState.id === 'asc' ? 'arrowup' : 'arrowdown'}
              size={14}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (_: any, row: any) => row.id,
    },
    {
      key: 'name',
      title: (
        <TouchableOpacity onPress={handleNameSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Tên KH
          </Text>
          {sortState.name !== 'none' && (
            <AntDesign
              name={sortState.name === 'asc' ? 'arrowup' : 'arrowdown'}
              size={14}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (_: any, row: any) => row.fullName,  // Thay đổi từ `row.name` thành `row.fullName`
    },
    {
      key: 'phone',
      title: (
        <Text type="medium14" className="text-xs font-bold text-gray-700">
          Điện thoại
        </Text>
      ),
      render: (_: any, row: any) => row.phone,
    },
  ];
};

