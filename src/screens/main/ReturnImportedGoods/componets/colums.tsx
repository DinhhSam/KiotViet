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
      | 'time'
      | 'balanceDate'
      | 'actualQuantity'
      | 'totalDifference'
      | 'increaseDifference'
      | 'decreaseDifference'
      | 'star'
      | 'status'
      | 'totalPriceDifference',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => void;
  sortState: {
    inventoryCode: 'asc' | 'desc' | 'none';
    time: 'asc' | 'desc' | 'none';
    balanceDate: 'asc' | 'desc' | 'none';
    actualQuantity: 'desc' | 'asc' | 'none';
    totalDifference: 'desc' | 'asc' | 'none';
    increaseDifference: 'desc' | 'asc' | 'none';
    decreaseDifference: 'desc' | 'asc' | 'none';
    star: 'asc' | 'desc' | 'favoritesFirst' | 'none';
    status: 'asc' | 'desc' | 'none';
    totalPriceDifference: 'desc' | 'asc' | 'none';
  };
};

export const ColumnsReturnIMPGoods = ({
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

  // Logic cho cột time
  const handleTimeSort = () => {
    if (sortState.time === 'none') {
      handleSort('time', 'asc');
    } else if (sortState.time === 'asc') {
      handleSort('time', 'desc');
    } else if (sortState.time === 'desc') {
      handleSort('time', 'none');
    }
  };

  // Logic cho cột status
  const handleStatusSort = () => {
    if (sortState.status === 'none') {
      handleSort('status', 'asc');
    } else if (sortState.status === 'asc') {
      handleSort('status', 'desc');
    } else if (sortState.status === 'desc') {
      handleSort('status', 'none');
    }
  };

  // Logic cho cột totalPriceDifference
  const handleTotalPriceDifferenceSort = () => {
    if (sortState.totalPriceDifference === 'none') {
      handleSort('totalPriceDifference', 'desc');
    } else if (sortState.totalPriceDifference === 'desc') {
      handleSort('totalPriceDifference', 'asc');
    } else if (sortState.totalPriceDifference === 'asc') {
      handleSort('totalPriceDifference', 'none');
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
            Mã trả hàng nhập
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
      render: (val) => <Text type="medium14">{val || 'N/A'}</Text>,
    },
    {
      key: 'time',
      title: (
        <TouchableOpacity onPress={handleTimeSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Thời gian
          </Text>
          {sortState.time !== 'none' && (
            <AntDesign
              name={sortState.time === 'asc' ? 'arrowup' : 'arrowdown'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (val) => <Text type="medium14">{val || 'N/A'}</Text>,
    },
  ];
};
