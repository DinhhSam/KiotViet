import React, { useState, useEffect, useMemo } from 'react';
import { TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Feather from '@expo/vector-icons/Feather';
import { InventoryColumns } from './componets/colums';
import { Table, Text } from '@components';
import { Block } from '@components/base/Block';
import Header from './componets/Header';
import InventoryService from 'firebase/service/inventoryService';
import { useAppSelector } from '@hooks';
import {
  InventoryTransactionType,
  InventoryTransaction,
} from 'firebase/types/inventory-transactions.ts';

interface InfoRowProps {
  label: string;
  value: any;
}

const InfoRow = ({ label, value }: InfoRowProps) => {
  const formatDateTime = (date: Date) => {
    const pad = (num: number) => num.toString().padStart(2, '0');
    const day = pad(date.getDate());
    const month = pad(date.getMonth() + 1);
    const year = date.getFullYear();
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());
    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  };

  const formatValue = (val: any) => {
    console.log('Đang định dạng giá trị:', { label, value: val });
    if (val === null || val === undefined) return '--';
    if (val instanceof Date) {
      return formatDateTime(val);
    }
    if (typeof val === 'object') {
      if ('current' in val) {
        return JSON.stringify(val);
      }
      if ('name' in val) {
        return val.name || '--';
      }
      return JSON.stringify(val);
    }
    if (typeof val === 'string' && val === '') return '--';
    if (typeof val === 'number') return val.toLocaleString();
    return val.toString();
  };

  return (
    <Block className="mb-2 flex-row justify-between">
      <Text type="regular14" className="text-gray-600">
        {label}
      </Text>
      <Text type="regular14" className="text-gray-800">
        {formatValue(value)}
      </Text>
    </Block>
  );
};

export const CheckInventory = () => {
  const authState = useAppSelector((state) => state.root?.auth);
  const branchId = authState?.user?.branch;
  const [selected, setSelected] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sortState, setSortState] = useState({
    id: 'none',
    stockBefore: 'none',
    stockAfter: 'none',
    discrepancy: 'none',
    star: 'none',
    createdAt: 'none',
    updatedAt: 'none',
    increaseDiscrepancy: 'none',
    decreaseDiscrepancy: 'none',
    totalActual: 'none',
  });
  const [inventories, setInventories] = useState<InventoryTransaction[]>([]);
  const [filteredInventories, setFilteredInventories] = useState<InventoryTransaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInventoryData = async () => {
      if (!branchId) {
        setError('Không tìm thấy branchId trong thông tin người dùng');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const { data } = await InventoryService.getStockCheckTransactions(branchId);
        console.log('Dữ liệu từ getStockCheckTransactions:', data);
        if (!data || !Array.isArray(data)) {
          throw new Error('Dữ liệu trả về không hợp lệ');
        }
        const processedData = data.map((item) => ({
          ...item,
          createdAt: item.createdAt?.toDate ? item.createdAt.toDate() : new Date(item.createdAt),
          updatedAt: item.updatedAt?.toDate ? item.updatedAt.toDate() : new Date(item.updatedAt),
        }));
        setInventories(processedData);
        setFilteredInventories(processedData);
      } catch (err) {
        setError('Lỗi khi lấy dữ liệu kiểm kho: ' + (err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchInventoryData();
  }, [branchId]);

  const handleApplyFilters = (filteredData: InventoryTransaction[]) => {
    if (filteredData && filteredData.length > 0) {
      console.log('Dữ liệu áp dụng vào bảng:', filteredData);
      // Tạo một bản sao mới để đảm bảo React nhận diện thay đổi
      setFilteredInventories([...filteredData]);
    } else {
      console.log('Không có dữ liệu lọc, trả về dữ liệu gốc:', inventories);
      setFilteredInventories([...inventories]);
    }
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSort = (
    column:
      | 'id'
      | 'stockBefore'
      | 'stockAfter'
      | 'discrepancy'
      | 'star'
      | 'createdAt'
      | 'updatedAt'
      | 'increaseDiscrepancy'
      | 'decreaseDiscrepancy'
      | 'totalActual',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => {
    setSortState((prev) => ({
      id: column === 'id' ? mode : 'none',
      stockBefore: column === 'stockBefore' ? mode : 'none',
      stockAfter: column === 'stockAfter' ? mode : 'none',
      discrepancy: column === 'discrepancy' ? mode : 'none',
      star: column === 'star' ? mode : 'none',
      createdAt: column === 'createdAt' ? mode : 'none',
      updatedAt: column === 'updatedAt' ? mode : 'none',
      increaseDiscrepancy: column === 'increaseDiscrepancy' ? mode : 'none',
      decreaseDiscrepancy: column === 'decreaseDiscrepancy' ? mode : 'none',
      totalActual: column === 'totalActual' ? mode : 'none',
    }));
  };

  const sortedInventories = useMemo(() => {
    console.log('filteredInventories trước khi sắp xếp:', filteredInventories);
    let updatedInventories = [...filteredInventories];

    if (sortState.star === 'asc') {
      updatedInventories.sort((a, b) => a.id.localeCompare(b.id));
    } else if (sortState.star === 'desc') {
      updatedInventories.sort((a, b) => b.id.localeCompare(a.id));
    } else if (sortState.star === 'favoritesFirst') {
      updatedInventories.sort((a, b) => {
        const aIsFavorite = favorites.includes(a.id) ? -1 : 1;
        const bIsFavorite = favorites.includes(b.id) ? -1 : 1;
        return aIsFavorite - bIsFavorite;
      });
    }

    if (sortState.id === 'asc') {
      updatedInventories.sort((a, b) => a.id.localeCompare(b.id));
    } else if (sortState.id === 'desc') {
      updatedInventories.sort((a, b) => b.id.localeCompare(a.id));
    }

    if (sortState.createdAt === 'asc') {
      updatedInventories.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    } else if (sortState.createdAt === 'desc') {
      updatedInventories.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }

    if (sortState.updatedAt === 'asc') {
      updatedInventories.sort((a, b) => a.updatedAt.getTime() - b.updatedAt.getTime());
    } else if (sortState.updatedAt === 'desc') {
      updatedInventories.sort((a, b) => b.updatedAt.getTime() - a.createdAt.getTime());
    }

    if (sortState.stockBefore === 'asc') {
      updatedInventories.sort((a, b) => (a.stockBefore || 0) - (b.stockBefore || 0));
    } else if (sortState.stockBefore === 'desc') {
      updatedInventories.sort((a, b) => (b.stockBefore || 0) - (a.stockBefore || 0));
    }

    if (sortState.stockAfter === 'asc') {
      updatedInventories.sort((a, b) => (a.stockAfter || 0) - (b.stockAfter || 0));
    } else if (sortState.stockAfter === 'desc') {
      updatedInventories.sort((a, b) => (b.stockAfter || 0) - (a.stockAfter || 0));
    }

    if (sortState.discrepancy === 'asc') {
      updatedInventories.sort((a, b) => (a.discrepancy || 0) - (b.discrepancy || 0));
    } else if (sortState.discrepancy === 'desc') {
      updatedInventories.sort((a, b) => (b.discrepancy || 0) - (a.discrepancy || 0));
    }

    if (sortState.increaseDiscrepancy === 'asc') {
      updatedInventories.sort(
        (a, b) => (a.increaseDiscrepancy || 0) - (b.increaseDiscrepancy || 0)
      );
    } else if (sortState.increaseDiscrepancy === 'desc') {
      updatedInventories.sort(
        (a, b) => (b.increaseDiscrepancy || 0) - (a.increaseDiscrepancy || 0)
      );
    }

    if (sortState.decreaseDiscrepancy === 'asc') {
      updatedInventories.sort(
        (a, b) => (a.decreaseDiscrepancy || 0) - (b.decreaseDiscrepancy || 0)
      );
    } else if (sortState.decreaseDiscrepancy === 'desc') {
      updatedInventories.sort(
        (a, b) => (b.decreaseDiscrepancy || 0) - (a.decreaseDiscrepancy || 0)
      );
    }

    if (sortState.totalActual === 'asc') {
      updatedInventories.sort((a, b) => (a.totalActual || 0) - (b.totalActual || 0));
    } else if (sortState.totalActual === 'desc') {
      updatedInventories.sort((a, b) => (b.totalActual || 0) - (a.totalActual || 0));
    }

    console.log('Dữ liệu cuối cùng hiển thị trên bảng:', updatedInventories);
    return updatedInventories;
  }, [sortState, filteredInventories, favorites]);

  const columns = InventoryColumns({
    inventories: sortedInventories,
    selected,
    favorites,
    toggleSelect,
    toggleFavorite,
    handleSort,
    sortState,
  });

  const renderRowDetail = (row: InventoryTransaction | null) => {
    if (!row) {
      return (
        <Block className="p-4">
          <Text type="medium14" className="text-sm text-red-500">
            Không tìm thấy dữ liệu cho dòng này.
          </Text>
        </Block>
      );
    }

    const handleSave = () => console.log(`Lưu phiếu kiểm kho: ${row.id}`);
    const handlePrint = () => console.log(`In phiếu kiểm kho: ${row.id}`);
    const handleCopy = () => console.log(`Sao chép phiếu kiểm kho: ${row.id}`);
    const handleCancel = () => console.log(`Hủy bỏ phiếu kiểm kho: ${row.id}`);

    return (
      <Block className="bg-white">
        <Text type="bold12" className="mb-2 text-lg font-bold text-gray-800">
          Chi tiết kiểm kho
        </Text>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Thông tin chung
          </Text>
          <InfoRow label="Mã giao dịch" value={row.id} />
          <InfoRow label="Thời gian tạo" value={row.createdAt} />
          <InfoRow label="Thời gian cập nhật" value={row.updatedAt} />
          <InfoRow label="Chi nhánh" value={row.branchId} />
          <InfoRow label="Tổng giá trị thực tế" value={row.totalActual} />
        </Block>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Thông tin kiểm kho
          </Text>
          <InfoRow label="Tồn trước" value={row.stockBefore} />
          <InfoRow label="Thực tế" value={row.stockAfter} />
          <InfoRow label="Chênh lệch" value={row.discrepancy} />
          <InfoRow label="Chênh lệch tăng" value={row.increaseDiscrepancy} />
          <InfoRow label="Chênh lệch giảm" value={row.decreaseDiscrepancy} />
          <InfoRow label="Lý do" value={row.reason} />
        </Block>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Thông tin bổ sung
          </Text>
          <InfoRow label="Trạng thái" value={row.status} />
          <InfoRow label="Nhân viên" value={row.staffId} />
        </Block>

        <Block className="flex-row justify-between">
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

  if (inventories.length === 0) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14" className="text-gray-600">
          Không có dữ liệu kiểm kho để hiển thị.
        </Text>
      </Block>
    );
  }

  return (
    <Block className="flex-1 bg-white">
      <Header
        branchId={branchId || ''}
        transactionType={InventoryTransactionType.CHECK}
        onApplyFilters={handleApplyFilters}
        inventories={inventories}
      />
      <Table
        columns={columns}
        data={sortedInventories}
        containerClassName="px-2"
        headerRowClassName="bg-blue-100 border-b border-gray-300 py-2"
        headerCellClassName="text-xs font-bold text-gray-700 px-2"
        rowClassName="border-b border-gray-200 py-2"
        cellClassName="text-xs text-gray-800 px-2"
        itemsPerPage={15}
        renderRowDetail={renderRowDetail}
      />
    </Block>
  );
};
