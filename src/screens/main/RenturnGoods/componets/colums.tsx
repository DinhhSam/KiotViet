import React from 'react';
import { TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Text } from '@components/base/Text';
import { CheckBox } from '@components';

type Column = {
  key: string;
  title: string | React.ReactNode;
  render?: (val: any, row?: any) => React.ReactNode;
};

type InventoryColumnsProps = {
  inventories: any[];
  selected: string[];
  favorites: string[];
  toggleSelect: (id: string) => void;
  toggleFavorite: (id: string) => void;
  handleSort: (
    column:
      | 'inventoryCode'
      | 'creator' // Thay 'time' bằng 'creator'
      | 'balanceDate'
      | 'actualQuantity'
      | 'totalDifference'
      | 'increaseDifference'
      | 'decreaseDifference'
      | 'star',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => void;
  sortState: {
    inventoryCode: 'asc' | 'desc' | 'none';
    creator: 'asc' | 'desc' | 'none'; // Thay 'time' bằng 'creator'
    balanceDate: 'asc' | 'desc' | 'none';
    actualQuantity: 'desc' | 'asc' | 'none';
    totalDifference: 'desc' | 'asc' | 'none';
    increaseDifference: 'desc' | 'asc' | 'none';
    decreaseDifference: 'desc' | 'asc' | 'none';
    star: 'asc' | 'desc' | 'favoritesFirst' | 'none';
  };
};

export const InventoryColumns = ({
  inventories,
  selected,
  favorites,
  toggleSelect,
  toggleFavorite,
  handleSort,
  sortState,
}: InventoryColumnsProps): Column[] => {
  // Logic cho cột Star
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

  // Logic cho cột inventoryCode
  const handleInventoryCodeSort = () => {
    if (sortState.inventoryCode === 'none') {
      handleSort('inventoryCode', 'asc');
    } else if (sortState.inventoryCode === 'asc') {
      handleSort('inventoryCode', 'desc');
    } else if (sortState.inventoryCode === 'desc') {
      handleSort('inventoryCode', 'none');
    }
  };

  // Logic cho cột creator (trước đây là time)
  const handleCreatorSort = () => {
    if (sortState.creator === 'none') {
      handleSort('creator', 'asc');
    } else if (sortState.creator === 'asc') {
      handleSort('creator', 'desc');
    } else if (sortState.creator === 'desc') {
      handleSort('creator', 'none');
    }
  };

  return [
    {
      key: 'checkbox',
      title: (
        <CheckBox
          value={selected.length === inventories.length}
          onValueChange={() => {
            if (selected.length === inventories.length) {
              selected.forEach((id) => toggleSelect(id));
            } else {
              inventories.forEach((inv) => {
                if (!selected.includes(inv.id)) {
                  toggleSelect(inv.id);
                }
              });
            }
          }}
        />
      ),
      render: (_: any, row: any) => (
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
      key: 'inventoryCode',
      title: (
        <TouchableOpacity onPress={handleInventoryCodeSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Mã trả hàng
          </Text>
          {sortState.inventoryCode !== 'none' && (
            <AntDesign
              name={sortState.inventoryCode === 'asc' ? 'arrowup' : 'arrowdown'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
    },
    {
      key: 'creator', // Đổi từ 'time' thành 'creator'
      title: (
        <TouchableOpacity onPress={handleCreatorSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Người bán
          </Text>
          {sortState.creator !== 'none' && (
            <AntDesign
              name={sortState.creator === 'asc' ? 'arrowup' : 'arrowdown'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (_: any, row: any) => (
        <Text type="medium14" className="text-xs text-gray-800">
          {row.creator || 'N/A'}
        </Text>
      ),
    },
  ];
};
