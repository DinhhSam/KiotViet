import React, { useState, useEffect, useMemo } from 'react';
import { Block } from '@components/base/Block';
import { TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Feather from '@expo/vector-icons/Feather';
import { InventoryColumns } from './componets/colums';
import { Table, Text } from '@components';
import Header from './componets/Header';
import ReceiptService from 'firebase/service/receiptService';
import { useAppSelector } from '@hooks';
import { Receipt, ReceiptStatus } from 'firebase/types/receipt';
import { Timestamp } from '@react-native-firebase/firestore';

const InfoRow = ({ label, value }: { label: string; value: any }) => {
  const formatValue = (val: any) => {
    if (val === null || val === undefined) return '--';
    if (val instanceof Date) return val.toLocaleString();
    if (val instanceof Timestamp) return val.toDate().toLocaleString();
    if (typeof val === 'object') {
      if ('current' in val) return JSON.stringify(val);
      if ('name' in val) return val.name || '--';
      return JSON.stringify(val);
    }
    if (typeof val === 'string' && val === '') return '--';
    if (typeof val === 'number') return val.toLocaleString();
    return val.toString();
  };

  return (
    <Block className="flex-row justify-between">
      <Text type="bold12" className="text-sm text-gray-600">
        {label}:
      </Text>
      <Text type="bold12" className="text-sm text-gray-800">
        {formatValue(value)}
      </Text>
    </Block>
  );
};

export const ReturnGoods = () => {
  const authState = useAppSelector((state) => state.root?.auth);
  const branchId = authState?.user?.branch;
  const [selected, setSelected] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sortState, setSortState] = useState({
    id: 'none',
    staffId: 'none',
    createdAt: 'none',
    total: 'none',
    status: 'none',
    star: 'none',
  });
  const [originalReceipts, setOriginalReceipts] = useState<Receipt[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchCode, setSearchCode] = useState<string>('');

  useEffect(() => {
    const fetchReturnReceipts = async () => {
      if (!branchId) {
        setError('Không tìm thấy branchId trong thông tin người dùng');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const data = await ReceiptService.getAllReturnReceipt(branchId);
        const mappedReceipts = data.map((receipt) => ({
          ...receipt,
          createdAt:
            receipt.createdAt instanceof Timestamp
              ? receipt.createdAt.toDate().toLocaleString()
              : new Date().toLocaleString(),
          returnedAt:
            receipt.returnedAt instanceof Timestamp
              ? receipt.returnedAt.toDate().toLocaleString()
              : new Date().toLocaleString(),
        }));
        setOriginalReceipts(mappedReceipts); // Lưu dữ liệu gốc
        setReceipts(mappedReceipts); // Dữ liệu hiện tại để hiển thị
      } catch (err) {
        setError('Lỗi khi lấy dữ liệu hóa đơn đã trả: ' + (err as Error).message);
        console.error('Lỗi khi lấy hóa đơn:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReturnReceipts();
  }, [branchId]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSort = (
    column: 'id' | 'staffId' | 'createdAt' | 'total' | 'status' | 'star',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => {
    setSortState((prev) => ({
      id: column === 'id' ? mode : 'none',
      staffId: column === 'staffId' ? mode : 'none',
      createdAt: column === 'createdAt' ? mode : 'none',
      total: column === 'total' ? mode : 'none',
      status: column === 'status' ? mode : 'none',
      star: column === 'star' ? mode : 'none',
    }));
  };

  const handleSearch = (code: string) => {
    setSearchCode(code);
    if (!code.trim()) {
      setReceipts(originalReceipts); // Khôi phục dữ liệu gốc khi xóa search
    } else {
      const filtered = originalReceipts.filter((receipt) =>
        receipt.id?.toLowerCase().includes(code.toLowerCase())
      );
      setReceipts(filtered);
    }
  };

  const sortedReceipts = useMemo(() => {
    let updatedReceipts = [...receipts];

    if (sortState.star === 'asc') {
      updatedReceipts.sort((a, b) => (a.id || '').localeCompare(b.id || ''));
    } else if (sortState.star === 'desc') {
      updatedReceipts.sort((a, b) => (b.id || '').localeCompare(a.id || ''));
    } else if (sortState.star === 'favoritesFirst') {
      updatedReceipts.sort((a, b) => {
        const aIsFavorite = favorites.includes(a.id || '') ? -1 : 1;
        const bIsFavorite = favorites.includes(b.id || '') ? -1 : 1;
        return aIsFavorite - bIsFavorite;
      });
    }

    if (sortState.id === 'asc') {
      updatedReceipts.sort((a, b) => (a.id || '').localeCompare(b.id || ''));
    } else if (sortState.id === 'desc') {
      updatedReceipts.sort((a, b) => (b.id || '').localeCompare(a.id || ''));
    }

    if (sortState.staffId === 'asc') {
      updatedReceipts.sort((a, b) => (a.staffId || '').localeCompare(b.staffId || ''));
    } else if (sortState.staffId === 'desc') {
      updatedReceipts.sort((a, b) => (b.staffId || '').localeCompare(a.staffId || ''));
    }

    if (sortState.createdAt === 'asc') {
      updatedReceipts.sort((a, b) => (a.createdAt as string).localeCompare(b.createdAt as string));
    } else if (sortState.createdAt === 'desc') {
      updatedReceipts.sort((a, b) => (b.createdAt as string).localeCompare(a.createdAt as string));
    }

    if (sortState.total === 'desc') {
      updatedReceipts.sort((a, b) => (b.paymentInfo?.total || 0) - (a.paymentInfo?.total || 0));
    } else if (sortState.total === 'asc') {
      updatedReceipts.sort((a, b) => (a.paymentInfo?.total || 0) - (b.paymentInfo?.total || 0));
    }

    if (sortState.status === 'asc') {
      updatedReceipts.sort((a, b) => (a.status || '').localeCompare(b.status || ''));
    } else if (sortState.status === 'desc') {
      updatedReceipts.sort((a, b) => (b.status || '').localeCompare(a.status || ''));
    }

    return updatedReceipts;
  }, [sortState, receipts, favorites]);

  const columns = InventoryColumns({
    inventories: sortedReceipts,
    selected,
    favorites,
    toggleSelect,
    toggleFavorite,
    handleSort,
    sortState,
  });

  const renderRowDetail = (row: Receipt) => {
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
      console.log(`Lưu hóa đơn: ${row.id}`);
    };

    const handlePrint = () => {
      console.log(`In hóa đơn: ${row.id}`);
    };

    const handleCopy = () => {
      console.log(`Sao chép hóa đơn: ${row.id}`);
    };

    const handleCancel = () => {
      console.log(`Hủy bỏ hóa đơn: ${row.id}`);
    };

    return (
      <Block className="bg-white">
        <Text type="bold12" className="mb-2 text-lg font-bold text-gray-800">
          Chi tiết hóa đơn đã trả
        </Text>
        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Thông tin
          </Text>
          <InfoRow label="Mã hóa đơn" value={row.id} />
          <InfoRow label="Trạng thái" value={row.status} />
          <InfoRow label="Thời gian tạo" value={row.createdAt} />
          <InfoRow label="Người bán" value={row.staffId} />
          <InfoRow label="Thời gian trả" value={row.returnedAt} />
          <InfoRow label="Kênh bán" value={row.chanelId} />
        </Block>
        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Thanh toán
          </Text>
          <InfoRow label="Tổng tiền" value={row.paymentInfo?.total} />
          <InfoRow label="Phương thức" value={row.paymentInfo?.paymentMethod} />
        </Block>
        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Ghi chú
          </Text>
          <InfoRow label="Ghi chú" value={row.noted} />
        </Block>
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

  if (sortedReceipts.length === 0) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14" className="text-gray-600">
          {searchCode
            ? `Không tìm thấy hóa đơn với mã "${searchCode}".`
            : 'Không có hóa đơn đã trả để hiển thị.'}
        </Text>
      </Block>
    );
  }

  return (
    <Block className="flex-1 bg-white">
      <Header onSearch={handleSearch} />
      <Table
        columns={columns}
        data={sortedReceipts}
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
