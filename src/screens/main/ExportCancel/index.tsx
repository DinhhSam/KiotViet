import React, { useState, useMemo } from 'react';
import { Block } from '@components/base/Block';
import { TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Feather from '@expo/vector-icons/Feather';
import { Table, Text } from '@components';
import Header from './componets/Header';
import { CheckBox } from '@components';

// Định nghĩa cột
const InventoryColumns = ({
  inventories,
  selected,
  favorites,
  toggleSelect,
  toggleFavorite,
  handleSort,
  sortState,
}) => {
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
            Mã xuất huỷ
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
      key: 'totalPriceDifference',
      title: (
        <TouchableOpacity
          onPress={handleTotalPriceDifferenceSort}
          className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Tổng chênh lệch giá trị
          </Text>
          {sortState.totalPriceDifference !== 'none' && (
            <AntDesign
              name={sortState.totalPriceDifference === 'asc' ? 'arrowup' : 'arrowdown'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (val) => (
        <Text type="medium14">
          {(val !== undefined && val !== null ? val : 0).toLocaleString()}
        </Text>
      ),
    },
  ];
};

// Hàm tạo dữ liệu mẫu
const ExportCancelData = (count) => {
  const inventories = [];
  const statuses = ['Đã cân bằng kho', 'Đang xử lý', 'Hủy bỏ'];
  for (let i = 1; i <= count; i++) {
    inventories.push({
      id: `INV${String(i).padStart(3, '0')}`,
      inventoryCode: `KK${String(i).padStart(3, '0')}`, // Đổi tên từ ExortCancelCode thành inventoryCode
      time: `08/05/2023 15:${String(i % 60).padStart(2, '0')}`,
      balanceDate: `08/05/2023 15:${String(i % 60).padStart(2, '0')}`,
      actualQuantity: 100 + i * 10,
      totalDifference: (i % 2 === 0 ? 1 : -1) * (i * 5),
      increaseDifference: i % 3 === 0 ? i * 2 : 0,
      decreaseDifference: i % 3 === 1 ? i * 3 : 0,
      note: `Ghi chú kiểm kho ${i}`,
      status: statuses[i % statuses.length],
      creator: 'Thanh Trung',
      balancer: 'Thanh Trung',
      productCode: `SP${String(i).padStart(6, '0')}`,
      productName: `VỈ LƯỢNG MICROFEL COMPLEX ${i}KG`,
      stockQuantity: 0,
      totalPriceDifference: (i % 2 === 0 ? 1 : -1) * (i * 100000), // Đổi tên từ totalDifferenceValue thành totalPriceDifference
    });
  }
  return inventories;
};

// Dữ liệu mẫu
const initialInventoryData = ExportCancelData(1000);

export const ExportCancel = () => {
  const [selected, setSelected] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [sortState, setSortState] = useState({
    inventoryCode: 'none',
    time: 'none',
    balanceDate: 'none',
    actualQuantity: 'none',
    totalDifference: 'none',
    increaseDifference: 'none',
    decreaseDifference: 'none',
    star: 'none',
    totalPriceDifference: 'none', // Thêm trạng thái sort cho totalPriceDifference
  });
  const [inventories, setInventories] = useState(initialInventoryData);

  const toggleSelect = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleFavorite = (id) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSort = (column, mode) => {
    setSortState((prev) => ({
      inventoryCode: column === 'inventoryCode' ? mode : 'none',
      time: column === 'time' ? mode : 'none',
      balanceDate: column === 'balanceDate' ? mode : 'none',
      actualQuantity: column === 'actualQuantity' ? mode : 'none',
      totalDifference: column === 'totalDifference' ? mode : 'none',
      increaseDifference: column === 'increaseDifference' ? mode : 'none',
      decreaseDifference: column === 'decreaseDifference' ? mode : 'none',
      star: column === 'star' ? mode : 'none',
      totalPriceDifference: column === 'totalPriceDifference' ? mode : 'none',
    }));
  };

  const sortedInventories = useMemo(() => {
    let updatedInventories = [...inventories];

    // Sort theo Star
    if (sortState.star === 'asc') {
      updatedInventories.sort((a, b) => a.inventoryCode.localeCompare(b.inventoryCode));
    } else if (sortState.star === 'desc') {
      updatedInventories.sort((a, b) => b.inventoryCode.localeCompare(a.inventoryCode));
    } else if (sortState.star === 'favoritesFirst') {
      updatedInventories.sort((a, b) => {
        const aIsFavorite = favorites.includes(a.id) ? -1 : 1;
        const bIsFavorite = favorites.includes(b.id) ? -1 : 1;
        return aIsFavorite - bIsFavorite;
      });
    }

    // Sort theo inventoryCode
    if (sortState.inventoryCode === 'asc') {
      updatedInventories.sort((a, b) => a.inventoryCode.localeCompare(b.inventoryCode));
    } else if (sortState.inventoryCode === 'desc') {
      updatedInventories.sort((a, b) => b.inventoryCode.localeCompare(a.inventoryCode));
    }

    // Sort theo totalPriceDifference
    if (sortState.totalPriceDifference === 'desc') {
      updatedInventories.sort((a, b) => b.totalPriceDifference - a.totalPriceDifference);
    } else if (sortState.totalPriceDifference === 'asc') {
      updatedInventories.sort((a, b) => a.totalPriceDifference - b.totalPriceDifference);
    }

    // Sort theo time
    if (sortState.time === 'asc') {
      updatedInventories.sort((a, b) => a.time.localeCompare(b.time));
    } else if (sortState.time === 'desc') {
      updatedInventories.sort((a, b) => b.time.localeCompare(a.time));
    }

    // Sort theo balanceDate
    if (sortState.balanceDate === 'asc') {
      updatedInventories.sort((a, b) => a.balanceDate.localeCompare(b.balanceDate));
    } else if (sortState.balanceDate === 'desc') {
      updatedInventories.sort((a, b) => b.balanceDate.localeCompare(a.balanceDate));
    }

    // Sort theo actualQuantity
    if (sortState.actualQuantity === 'desc') {
      updatedInventories.sort((a, b) => b.actualQuantity - a.actualQuantity);
    } else if (sortState.actualQuantity === 'asc') {
      updatedInventories.sort((a, b) => a.actualQuantity - b.actualQuantity);
    }

    // Sort theo totalDifference
    if (sortState.totalDifference === 'desc') {
      updatedInventories.sort((a, b) => b.totalDifference - a.totalDifference);
    } else if (sortState.totalDifference === 'asc') {
      updatedInventories.sort((a, b) => a.totalDifference - b.totalDifference);
    }

    // Sort theo increaseDifference
    if (sortState.increaseDifference === 'desc') {
      updatedInventories.sort((a, b) => b.increaseDifference - a.increaseDifference);
    } else if (sortState.increaseDifference === 'asc') {
      updatedInventories.sort((a, b) => a.increaseDifference - b.increaseDifference);
    }

    // Sort theo decreaseDifference
    if (sortState.decreaseDifference === 'desc') {
      updatedInventories.sort((a, b) => b.decreaseDifference - a.decreaseDifference);
    } else if (sortState.decreaseDifference === 'asc') {
      updatedInventories.sort((a, b) => a.decreaseDifference - b.decreaseDifference);
    }

    return updatedInventories;
  }, [sortState, inventories, favorites]);

  const columns = InventoryColumns({
    inventories: sortedInventories,
    selected,
    favorites,
    toggleSelect,
    toggleFavorite,
    handleSort,
    sortState,
  });
  // render detial
  const renderRowDetail = (row) => {
    if (!row) {
      return (
        <Block className="p-4">
          <Text type="medium14" className="text-sm text-red-500">
            Không tìm thấy dữ liệu cho dòng này.
          </Text>
        </Block>
      );
    }

    const handleSave = () => {
      console.log(`Lưu phiếu kiểm kho: ${row.inventoryCode}`);
    };

    const handlePrint = () => {
      console.log(`In phiếu kiểm kho: ${row.inventoryCode}`);
    };

    const handleCopy = () => {
      console.log(`Sao chép phiếu kiểm kho: ${row.inventoryCode}`);
    };

    const handleCancel = () => {
      console.log(`Hủy bỏ phiếu kiểm kho: ${row.inventoryCode}`);
    };

    return (
      <Block className="bg-white">
        {/* Tiêu đề chính */}
        <Text type="bold12" className="mb-2 text-lg font-bold text-gray-800">
          Chi tiết kiểm kho
        </Text>

        {/* Thông tin */}
        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Thông tin
          </Text>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Mã kiểm kho:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.inventoryCode || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Trạng thái:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.status || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Thời gian:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.time || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Người tạo:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.creator || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Ngày cân bằng:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.balanceDate || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Người cân bằng:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.balancer || 'N/A'}
            </Text>
          </Block>
        </Block>

        {/* Mã hàng */}
        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Mã hàng
          </Text>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Mã hàng:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.productCode || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Tên hàng:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.productName || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Tồn kho:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {(row.stockQuantity !== undefined && row.stockQuantity !== null
                ? row.stockQuantity
                : 0
              ).toLocaleString()}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-800">
              Thực tế:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {(row.actualQuantity !== undefined && row.actualQuantity !== null
                ? row.actualQuantity
                : 0
              ).toLocaleString()}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Số lượng lệch:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {(row.totalDifference !== undefined && row.totalDifference !== null
                ? row.totalDifference
                : 0
              ).toLocaleString()}
            </Text>
          </Block>
        </Block>

        {/* Số lượng lệch */}
        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Số lượng lệch
          </Text>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Số lượng thực tế:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {(row.actualQuantity !== undefined && row.actualQuantity !== null
                ? row.actualQuantity
                : 0
              ).toLocaleString()}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Số lượng lệch tăng:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {(row.increaseDifference !== undefined && row.increaseDifference !== null
                ? row.increaseDifference
                : 0
              ).toLocaleString()}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Số lượng lệch giảm:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {(row.decreaseDifference !== undefined && row.decreaseDifference !== null
                ? row.decreaseDifference
                : 0
              ).toLocaleString()}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Số lượng chênh lệch:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {(row.totalDifference !== undefined && row.totalDifference !== null
                ? row.totalDifference
                : 0
              ).toLocaleString()}
            </Text>
          </Block>
        </Block>

        {/* Tổng chênh lệch giá trị */}
        <Block className="mb-4">
          <Block className="flex-row justify-between">
            <Text type="bold12" className="text-sm font-bold text-gray-700">
              Tổng chênh lệch giá trị:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {(row.totalPriceDifference !== undefined && row.totalPriceDifference !== null
                ? row.totalPriceDifference
                : 0
              ).toLocaleString()}
            </Text>
          </Block>
        </Block>

        {/* Các nút hành động */}
        <Block className="flex-row">
          <TouchableOpacity
            onPress={handleSave}
            className="flex-row items-center rounded bg-green-500 px-4 py-2">
            <MaterialIcons name="save" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text-sm text-white">
              Lưu
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handlePrint}
            className="flex-row items-center rounded bg-gray-500 px-4 py-2">
            <AntDesign name="printer" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text-sm text-white">
              In
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleCopy}
            className="flex-row items-center rounded bg-green-500 px-4 py-2">
            <Feather name="copy" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text-sm text-white">
              Sao chép
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleCancel}
            className="flex-row items-center rounded bg-red-500 px-4 py-2">
            <Feather name="trash-2" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text-sm text-white">
              Hủy bỏ
            </Text>
          </TouchableOpacity>
        </Block>
      </Block>
    );
  };

  return (
    <Block className="flex-1 bg-white">
      <Header />
      <Table
        columns={columns}
        data={sortedInventories}
        containerClassName="px-2"
        headerRowClassName="bg-blue-100 border-b border-gray-300 py-2"
        headerCellClassName="text-xs font-bold text-gray-700 px-2"
        rowClassName="border-b border-gray-200 py-2"
        cellClassName="text-xs text-gray-800 px-2"
        itemsPerPage={20}
        renderRowDetail={renderRowDetail}
      />
    </Block>
  );
};
