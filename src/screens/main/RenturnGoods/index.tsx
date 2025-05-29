import React, { useState, useEffect, useMemo } from 'react';
import { Block } from '@components/base/Block';
import { Alert, ScrollView, TouchableOpacity, Modal, TextInput } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Feather from '@expo/vector-icons/Feather';
import { InventoryColumns } from './componets/colums';
import { Table, Text } from '@components';
import Header from './componets/Header';
import ReceiptService from 'firebase/service/receiptService';
import { useAppSelector } from '@hooks';
import { Receipt, ReceiptStatus } from 'firebase/types/receipt';
import { useNavigation } from '@react-navigation/native';

const formatCurrency = (num: number) =>
  num.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

const formatPaymentMethod = (method: string) => {
  switch (method?.toLowerCase()) {
    case 'cash':
    case 'tiền mặt':
      return 'Tiền mặt';
    case 'card':
    case 'thẻ':
      return 'Thẻ';
    case 'transfer':
    case 'chuyển khoản':
      return 'Chuyển khoản';
    case 'e-wallet':
    case 'ví điện tử':
      return 'Ví điện tử';
    case 'points':
    case 'điểm':
      return 'Điểm';
    case 'voucher':
    case 'phiếu giảm giá':
      return 'Phiếu giảm giá';
    default:
      return method || '--';
  }
};

const InfoRow = ({ label, value }: { label: string; value: any }) => {
  const formatValue = (val: any) => {
    if (val === null || val === undefined) return '--';
    if (val instanceof Date) {
      return val.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    if (val && typeof val === 'object' && 'seconds' in val && 'nanoseconds' in val) {
      return new Date(val.seconds * 1000).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    if (typeof val === 'object') {
      if ('current' in val) return JSON.stringify(val);
      if ('name' in val) return val.name || '--';
      if ('type' in val && 'value' in val) {
        return `${val.value}${val.type === 'percent' ? '%' : ' VND'}`;
      }
      return JSON.stringify(val);
    }
    if (typeof val === 'string' && val === '') return '--';
    if (typeof val === 'number') return formatCurrency(val);
    return val.toString();
  };

  return (
    <Block className="mb-2 flex-row items-center">
      <Text type="medium14" className="w-1/3 text-sm text-gray-600">
        {label}:
      </Text>
      <Text type="medium14" className="w-2/3 flex-1 text-sm text-gray-800">
        {formatValue(value)}
      </Text>
    </Block>
  );
};

const EditModal = ({
  visible,
  onClose,
  receipt,
  onSave,
}: {
  visible: boolean;
  onClose: () => void;
  receipt: Receipt | null;
  onSave: (updatedReceipt: Partial<Receipt>) => void;
}) => {
  const [noted, setNoted] = useState<string>(receipt?.noted || '');

  const handleSave = () => {
    if (receipt) {
      onSave({
        ...receipt,
        noted,
      });
    }
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <Block className="flex-1 justify-center bg-black/50">
        <Block className="m-4 rounded-lg bg-white p-4">
          <Text type="bold12" className="mb-4 text-lg font-bold text-gray-800">
            Chỉnh sửa hóa đơn trả hàng
          </Text>
          <Block className="mb-4">
            <Text type="medium14" className="mb-2 text-sm text-gray-600">
              Ghi chú:
            </Text>
            <TextInput
              placeholder="Nhập ghi chú"
              className="rounded border border-gray-300 px-3 py-2"
              value={noted}
              onChangeText={setNoted}
            />
          </Block>
          <Block className="flex-row justify-between">
            <TouchableOpacity onPress={onClose} className="mr-2 flex-1 rounded bg-gray-500 py-2">
              <Text type="medium14" className="text-center text-white">
                Hủy
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              className="ml-2 flex-1 rounded bg-green-500 py-2">
              <Text type="medium14" className="text-center text-white">
                Lưu
              </Text>
            </TouchableOpacity>
          </Block>
        </Block>
      </Block>
    </Modal>
  );
};

interface Filters {
  createdFromDate: Date | null;
  createdToDate: Date | null;
  status: string | undefined;
  createdBy: string | undefined;
  staffId: string | undefined;
  chanelId: string | undefined;
  paymentMethod: string | undefined;
}

export const ReturnGoods = () => {
  const authState = useAppSelector((state) => state.root?.auth);
  const branchId = authState?.user?.branch;
  const navigation = useNavigation();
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

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingReceipt, setEditingReceipt] = useState<Receipt | null>(null);

  const [filters, setFilters] = useState<Partial<Filters>>({
    status: 'returned',
  });

  const flattenItems = (items: any[]): any[] => {
    if (!Array.isArray(items)) return [];
    return items.reduce((flat, item) => {
      if (Array.isArray(item)) {
        return [...flat, ...flattenItems(item)];
      }
      return [...flat, item];
    }, []);
  };

  const fetchReturnReceipts = async () => {
    if (!branchId) {
      setError('Không tìm thấy branchId trong thông tin người dùng');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await ReceiptService.filterByUI(branchId, {
        timeRange:
          filters.createdFromDate && filters.createdToDate
            ? { from: filters.createdFromDate, to: filters.createdToDate }
            : undefined,
        status: filters.status ? [filters.status] : ['returned'],
        paymentMethod: filters.paymentMethod ? [filters.paymentMethod] : undefined,
        creator: filters.createdBy ? [filters.createdBy] : undefined,
        seller: filters.staffId ? [filters.staffId] : undefined,
        salesChannel: filters.chanelId ? [filters.chanelId] : undefined,
      });

      const mappedReceipts = data.map((receipt) => {
        // Tính toán total = Σ (totalPrice) (không nhân quantity, không trừ discount)
        const calculatedTotal =
          receipt.items?.reduce((sum: number, item: any) => {
            return sum + (item.totalPrice || 0);
          }, 0) || 0;

        return {
          ...receipt,
          createdAt:
            receipt.createdAt &&
            'seconds' in receipt.createdAt &&
            'nanoseconds' in receipt.createdAt
              ? new Date(receipt.createdAt.seconds * 1000)
              : new Date(),
          updatedAt:
            receipt.updatedAt &&
            'seconds' in receipt.updatedAt &&
            'nanoseconds' in receipt.updatedAt
              ? new Date(receipt.updatedAt.seconds * 1000)
              : new Date(),
          paymentInfo: {
            ...receipt.paymentInfo,
            paymentMethod:
              receipt.paymentInfo?.paymentMethod ||
              receipt.paymentInfo?.pamentMethod ||
              'Không xác định',
            total: receipt.paymentInfo?.total ?? calculatedTotal,
          },
          items: flattenItems(receipt.items),
        };
      });

      console.log('Mapped Receipts:', mappedReceipts);
      setOriginalReceipts(mappedReceipts);
      setReceipts(mappedReceipts);
    } catch (err) {
      setError('Lỗi khi lấy dữ liệu hóa đơn đã trả: ' + (err as Error).message);
      console.error('Lỗi khi lấy hóa đơn:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchReturnReceipts();
    });
    return unsubscribe;
  }, [navigation, branchId, filters]);

  useEffect(() => {
    fetchReturnReceipts();
  }, [branchId, filters]);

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
      setReceipts(originalReceipts);
    } else {
      const filtered = originalReceipts.filter((receipt) =>
        receipt.id?.toLowerCase().includes(code.toLowerCase())
      );
      setReceipts(filtered);
    }
  };

  const handleApplyFilters = (newFilters: Partial<Filters>) => {
    setFilters(newFilters);
  };

  const handleDelete = async (receiptId: string) => {
    if (!branchId) {
      Alert.alert('Lỗi', 'Không tìm thấy branchId trong thông tin người dùng');
      return;
    }

    Alert.alert('Xác nhận', 'Bạn có chắc chắn muốn xóa hóa đơn trả hàng này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            await ReceiptService.deleteReceipt(branchId, receiptId);
            Alert.alert('Thành công', 'Hóa đơn trả hàng đã được xóa.');
            setOriginalReceipts((prev) => prev.filter((receipt) => receipt.id !== receiptId));
            setReceipts((prev) => prev.filter((receipt) => receipt.id !== receiptId));
          } catch (err) {
            Alert.alert('Lỗi', 'Không thể xóa hóa đơn trả hàng: ' + (err as Error).message);
          }
        },
      },
    ]);
  };

  const handleEdit = (receipt: Receipt) => {
    setEditingReceipt(receipt);
    setEditModalVisible(true);
  };

  const handleSaveEdit = async (updatedReceipt: Partial<Receipt>) => {
    if (!branchId || !updatedReceipt.id) {
      Alert.alert('Lỗi', 'Không tìm thấy branchId hoặc ID hóa đơn');
      return;
    }

    try {
      await ReceiptService.updateReceipt(branchId, updatedReceipt.id, updatedReceipt);
      Alert.alert('Thành công', 'Hóa đơn trả hàng đã được cập nhật.');
      const updatedReceipts = originalReceipts.map((receipt) =>
        receipt.id === updatedReceipt.id ? { ...receipt, ...updatedReceipt } : receipt
      );
      setOriginalReceipts(updatedReceipts);
      setReceipts(updatedReceipts);
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể cập nhật hóa đơn trả hàng: ' + (err as Error).message);
    }
  };

  const sortedReceipts = useMemo(() => {
    let updatedReceipts = [...receipts];

    if (sortState.star === 'favoritesFirst') {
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
      updatedReceipts.sort(
        (a, b) => (a.createdAt as Date).getTime() - (b.createdAt as Date).getTime()
      );
    } else if (sortState.createdAt === 'desc') {
      updatedReceipts.sort(
        (a, b) => (b.createdAt as Date).getTime() - (b.createdAt as Date).getTime()
      );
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

    const handlePrint = () => {
      console.log(`In hóa đơn trả hàng: ${row.id}`);
    };

    const handleCopy = () => {
      console.log(`Sao chép hóa đơn trả hàng: ${row.id}`);
    };

    const totalQuantity =
      row?.items?.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) || 0;

    // Tính toán total = Σ (totalPrice) (không nhân quantity, không trừ discount)
    const calculatedTotal =
      row.items?.reduce((sum: number, item: any) => {
        return sum + (item.totalPrice || 0);
      }, 0) || 0;

    console.log(`Receipt ${row.id} data:`, row);

    return (
      <Block className="bg-gray-50">
        <Text type="bold12" className="mb-3 text-lg font-bold text-gray-800">
          Chi tiết hóa đơn trả hàng
        </Text>

        <Block className="mb-4">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={true}
            className="w-full"
            contentContainerStyle={{ flexGrow: 1 }}>
            <Block className="flex-1">
              <InfoRow label="Mã hóa đơn trả hàng" value={row.id} />
              <InfoRow label="Mã hóa đơn gốc" value={row.receiptId} />
              <InfoRow label="Thời gian tạo" value={row.createdAt} />
              <InfoRow label="Khách hàng (ID)" value={row.customerId} />
              <InfoRow
                label="Phương thức thanh toán"
                value={formatPaymentMethod(row.paymentInfo?.paymentMethod)}
              />
              <InfoRow label="Trạng thái" value={row.status} />
              <InfoRow label="Chi nhánh" value={row.branchId} />
              <InfoRow label="Nhân viên (ID)" value={row.staffId} />
              <InfoRow label="Ghi chú" value={row.noted} />
              <InfoRow label="Thời gian cập nhật" value={row.updatedAt} />
              <InfoRow label="Người cập nhật" value={row.updatedBy} />
              <InfoRow label="Tổng tiền" value={row.paymentInfo?.total ?? calculatedTotal} />
              <InfoRow label="Giảm giá hóa đơn" value={row.paymentInfo?.discount} />
            </Block>
          </ScrollView>
        </Block>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Danh sách sản phẩm
          </Text>
          <ScrollView
            horizontal={false}
            showsHorizontalScrollIndicator={false}
            className="w-full"
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
            <Block className="mx-auto min-w-fit rounded-lg border border-gray-200">
              <Block className="flex-row items-center border-b border-gray-300 bg-blue-100 py-3">
                <Text
                  className="w-[200px] px-2 text-center font-bold text-gray-800"
                  type="regular12">
                  Mã hàng
                </Text>
                <Text
                  className="w-[300px] px-2 text-center font-bold text-gray-800"
                  type="regular12">
                  Tên hàng
                </Text>
                <Text
                  className="w-[150px] px-2 text-center font-bold text-gray-800"
                  type="regular12">
                  Số lượng
                </Text>
                <Text
                  className="w-[200px] px-2 text-center font-bold text-gray-800"
                  type="regular12">
                  Giảm giá
                </Text>
                <Text
                  className="w-[200px] px-2 text-center font-bold text-gray-800"
                  type="regular12">
                  Ghi chú
                </Text>
                <Text
                  className="w-[200px] px-2 text-center font-bold text-gray-800"
                  type="regular12">
                  Thành tiền
                </Text>
              </Block>

              {row.items && row.items.length > 0 ? (
                row.items.map((item: any, index: number) => (
                  <Block
                    key={index}
                    className={`flex-row items-center border-b border-gray-200 py-3 ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                    }`}>
                    <Text
                      className="w-[200px] px-2 text-center text-sm text-gray-700"
                      type="regular12">
                      {item.productId || 'N/A'}
                    </Text>
                    <Text
                      className="w-[300px] px-2 text-center text-sm font-medium text-gray-800"
                      type="regular12">
                      {item.productName || 'N/A'}
                    </Text>
                    <Text
                      className="w-[150px] px-2 text-center text-sm text-gray-600"
                      type="regular12">
                      {item.quantity || 0}
                    </Text>
                    <Text
                      className="w-[200px] px-2 text-center text-sm text-gray-600"
                      type="regular12">
                      {item.discount
                        ? `${item.discount.value}${item.discount.type === 'percent' ? '%' : ' VND'}`
                        : '--'}
                    </Text>
                    <Text
                      className="w-[200px] px-2 text-center text-sm text-gray-600"
                      type="regular12">
                      {item.notes || '--'}
                    </Text>
                    <Text
                      className="w-[200px] px-2 text-center text-sm font-semibold text-gray-800"
                      type="regular12">
                      {item.totalPrice ? formatCurrency(item.totalPrice) : 'N/A'}
                    </Text>
                  </Block>
                ))
              ) : (
                <Block className="px-4 py-2">
                  <Text className="text-center text-sm text-gray-600">
                    Không có sản phẩm trong hóa đơn trả hàng này.
                  </Text>
                </Block>
              )}
            </Block>
          </ScrollView>
        </Block>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Tổng kết
          </Text>
          <InfoRow label="Tổng số lượng" value={totalQuantity} />
          <InfoRow label="Tổng mặt hàng" value={row?.items?.length || 0} />
          <InfoRow label="Tổng tiền" value={row.paymentInfo?.total ?? calculatedTotal} />
        </Block>

        <Block className="flex-row justify-between">
          <TouchableOpacity
            // onPress={() => handleEdit(row)}
            className="w-1/4 flex-row items-center justify-center rounded bg-blue-500 px-4 py-2">
            <Feather name="edit" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text-sm text-white">
              Sửa
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            // onPress={handlePrint}
            className="w-1/4 flex-row items-center justify-center rounded bg-gray-500 px-4 py-2">
            <AntDesign name="printer" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text-sm text-white">
              In
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            // onPress={handleCopy}
            className="w-1/4 flex-row items-center justify-center rounded bg-green-500 px-4 py-2">
            <Feather name="copy" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text-sm text-white">
              Sao chép
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            // onPress={() => handleDelete(row.id!)}
            className="w-1/4 flex-row items-center justify-center rounded bg-red-500 px-4 py-2">
            <Feather name="trash-2" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text-sm text-white">
              Xóa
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

  return (
    <Block className="flex-1 bg-white">
      <Header
        onSearch={handleSearch}
        onApplyFilters={handleApplyFilters}
        currentFilters={filters}
        branchId={branchId}
        onRefresh={fetchReturnReceipts}
      />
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
      <EditModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        receipt={editingReceipt}
        onSave={handleSaveEdit}
      />
    </Block>
  );
};
