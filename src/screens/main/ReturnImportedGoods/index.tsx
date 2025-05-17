import React, { useState, useMemo, useEffect } from 'react';
import { Block } from '@components/base/Block';
import { Alert, ScrollView, TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Feather from '@expo/vector-icons/Feather';
import { Table, Text } from '@components';
import Header from './componets/Header';
import { CheckBox } from '@components';
import { ColumnsReturnIMPGoods } from './componets/colums';
import SupplierService from 'firebase/service/supplyService';
import { useAppSelector } from '@hooks';
import { ImportOrder } from 'firebase/types/import-order';

const formatTimestamp = (timestamp: any) => {
  if (!timestamp) return '--';
  const date = timestamp.seconds
    ? new Date(timestamp.seconds * 1000)
    : timestamp.toDate
      ? timestamp.toDate()
      : new Date();
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatCurrency = (num: number) =>
  num.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

export const ReturnImportedGoods = ({ navigation }: { navigation: any }) => {
  const authState = useAppSelector((state) => state.root?.auth);
  const branchId = authState?.user?.branch;
  const [selected, setSelected] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sortState, setSortState] = useState({
    id: 'none',
    orderCode: 'none',
    status: 'none',
    updatedAt: 'none',
    createdAt: 'none',
    supplierName: 'none',
    total: 'none',
    star: 'none',
  });
  const [originalInventories, setOriginalInventories] = useState<ImportOrder[]>([]);
  const [inventories, setInventories] = useState<ImportOrder[]>([]);
  const [displayedInventories, setDisplayedInventories] = useState<ImportOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchCode, setSearchCode] = useState<string>('');

  const [filterState, setFilterState] = useState<{
    selectedCreatedTime: string;
    selectedPresetTime: string;
    createdFromDate: Date | null;
    createdToDate: Date | null;
    selectedStatuses: string[];
    createdBy: string;
    returnBy: string;
  }>({
    selectedCreatedTime: 'Toàn thời gian',
    selectedPresetTime: 'Toàn thời gian',
    createdFromDate: null,
    createdToDate: null,
    selectedStatuses: [],
    createdBy: '',
    returnBy: '',
  });

  const [filter, setFilter] = useState<{
    startDate?: Date;
    endDate?: Date;
    status?: string[];
    createdBy?: string[];
    returnBy?: string[];
  }>({});

  const hasFilters = () => {
    return (
      filter.startDate ||
      filter.endDate ||
      (filter.status && filter.status.length > 0) ||
      (filter.createdBy && filter.createdBy.length > 0) ||
      (filter.returnBy && filter.returnBy.length > 0)
    );
  };

  const updateInventories = (newOrder: ImportOrder) => {
    const formattedOrder = {
      ...newOrder,
      createdAt: newOrder.createdAt ? formatTimestamp(newOrder.createdAt) : '--',
      updatedAt: newOrder.updatedAt ? formatTimestamp(newOrder.updatedAt) : '--',
      total: newOrder.total ? newOrder.total : 0,
      totalAmount: newOrder.totalAmount ? newOrder.totalAmount : 0,
      amountToPay: newOrder.amountToPay ? newOrder.amountToPay : 0,
      paidByCash: newOrder.paidByCash ? newOrder.paidByCash : 0,
      paidByBank: newOrder.paidByBank ? newOrder.paidByBank : 0,
      discount: newOrder.discount ? newOrder.discount : 0,
      debt: newOrder.debt ? newOrder.debt : 0,
      totalQuantity: newOrder.totalQuantity ? newOrder.totalQuantity : 0,
      totalItems: newOrder.totalItems ? newOrder.totalItems : 0,
    };

    setOriginalInventories((prev) => [formattedOrder, ...prev]);
    setInventories((prev) => [formattedOrder, ...prev]);
    setDisplayedInventories((prev) => [formattedOrder, ...prev]);
  };

  useEffect(() => {
    const fetchReturnOrders = async () => {
      if (!branchId) {
        setError('Không tìm thấy branchId trong thông tin người dùng');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        let returnOrders: ImportOrder[] = [];
        if (hasFilters()) {
          const filters = {
            status: filter.status,
            dateRange:
              filter.startDate || filter.endDate
                ? {
                    from: filter.startDate || new Date(0),
                    to: filter.endDate || new Date(),
                  }
                : undefined,
            createdBy: filter.createdBy,
            returnBy: filter.returnBy,
            supplierIds: undefined,
          };
          returnOrders = await SupplierService.filterOrder(branchId, filters);
        } else {
          returnOrders = await SupplierService.getAllReturn(branchId);
        }
        console.log('trả nhập hàng: ', returnOrders);

        let mappedOrders = returnOrders.map((order) => ({
          ...order,
          createdAt: order.createdAt ? formatTimestamp(order.createdAt) : '--',
          updatedAt: order.updatedAt ? formatTimestamp(order.updatedAt) : '--',
        }));

        if (mappedOrders.length === 0) {
          Alert.alert('Thông báo', 'Không tìm thấy sản phẩm nào khớp với bộ lọc.');
          setLoading(false);
          return;
        }

        setOriginalInventories(mappedOrders);
        setInventories(mappedOrders);
        setDisplayedInventories(mappedOrders);
      } catch (err) {
        setError('Lỗi khi lấy danh sách đơn trả hàng nhập: ' + (err as Error).message);
        console.error('Lỗi khi lấy đơn trả hàng:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReturnOrders();
  }, [branchId, filter]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSort = (
    column:
      | 'id'
      | 'orderCode'
      | 'status'
      | 'createdAt'
      | 'updatedAt'
      | 'supplierName'
      | 'total'
      | 'star',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => {
    setSortState((prev) => ({
      id: column === 'id' ? mode : 'none',
      orderCode: column === 'orderCode' ? mode : 'none',
      status: column === 'status' ? mode : 'none',
      createdAt: column === 'createdAt' ? mode : 'none',
      updatedAt: column === 'updatedAt' ? mode : 'none',
      supplierName: column === 'supplierName' ? mode : 'none',
      total: column === 'total' ? mode : 'none',
      star: column === 'star' ? mode : 'none',
    }));
  };

  const handleSearch = (code: string) => {
    setSearchCode(code);
    if (!code.trim()) {
      setDisplayedInventories(inventories);
    } else {
      const filtered = inventories.filter(
        (order) =>
          order.id?.toLowerCase().includes(code.toLowerCase()) ||
          order.orderCode?.toLowerCase().includes(code.toLowerCase())
      );
      if (filtered.length === 0) {
        Alert.alert('Thông báo', 'Không tìm thấy sản phẩm nào khớp với từ khóa tìm kiếm.');
      }
      setDisplayedInventories(filtered);
    }
  };

  const handleApplyFilter = (
    newFilter: {
      startDate?: Date;
      endDate?: Date;
      status?: string[];
      createdBy?: string[];
      returnBy?: string[];
    },
    filterState: {
      selectedCreatedTime: string;
      selectedPresetTime: string;
      createdFromDate: Date | null;
      createdToDate: Date | null;
      selectedStatuses: string[];
      createdBy: string;
      returnBy: string;
    }
  ) => {
    setFilter(newFilter);
    setFilterState(filterState);
  };

  const handleResetFilter = () => {
    setFilter({});
    setSearchCode('');
    setFilterState({
      selectedCreatedTime: 'Toàn thời gian',
      selectedPresetTime: 'Toàn thời gian',
      createdFromDate: null,
      createdToDate: null,
      selectedStatuses: [],
      createdBy: '',
      returnBy: '',
    });
  };

  const sortedInventories = useMemo(() => {
    let updatedInventories = [...displayedInventories];

    if (sortState.star === 'favoritesFirst') {
      updatedInventories.sort((a, b) => {
        const aIsFavorite = favorites.includes(a.id) ? -1 : 1;
        const bIsFavorite = favorites.includes(b.id) ? -1 : 1;
        return aIsFavorite - bIsFavorite;
      });
    }

    if (sortState.id === 'asc') {
      updatedInventories.sort((a, b) => (a.id || '').localeCompare(b.id || ''));
    } else if (sortState.id === 'desc') {
      updatedInventories.sort((a, b) => (b.id || '').localeCompare(a.id || ''));
    }

    if (sortState.orderCode === 'asc') {
      updatedInventories.sort((a, b) => (a.orderCode || '').localeCompare(b.orderCode || ''));
    } else if (sortState.orderCode === 'desc') {
      updatedInventories.sort((a, b) => (b.orderCode || '').localeCompare(a.orderCode || ''));
    }

    if (sortState.status === 'asc') {
      updatedInventories.sort((a, b) => (a.status || '').localeCompare(b.status || ''));
    } else if (sortState.status === 'desc') {
      updatedInventories.sort((a, b) => (b.status || '').localeCompare(a.status || ''));
    }

    if (sortState.createdAt === 'asc') {
      updatedInventories.sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
    } else if (sortState.createdAt === 'desc') {
      updatedInventories.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    }

    if (sortState.updatedAt === 'asc') {
      updatedInventories.sort((a, b) => (a.updatedAt || '').localeCompare(b.updatedAt || ''));
    } else if (sortState.updatedAt === 'desc') {
      updatedInventories.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    }

    if (sortState.supplierName === 'asc') {
      updatedInventories.sort((a, b) => (a.supplierName || '').localeCompare(b.supplierName || ''));
    } else if (sortState.supplierName === 'desc') {
      updatedInventories.sort((a, b) => (b.supplierName || '').localeCompare(a.supplierName || ''));
    }

    if (sortState.total === 'desc') {
      updatedInventories.sort((a, b) => (b.total || 0) - (a.total || 0));
    } else if (sortState.total === 'asc') {
      updatedInventories.sort((a, b) => (a.total || 0) - (b.total || 0));
    }

    return updatedInventories;
  }, [sortState, displayedInventories, favorites]);

  const columns = ColumnsReturnIMPGoods({
    inventories: sortedInventories,
    selected,
    favorites,
    toggleSelect,
    toggleFavorite,
    handleSort,
    sortState,
  });

  const renderRowDetail = (row: ImportOrder) => {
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
      console.log(`Lưu đơn trả hàng nhập: ${row.id}`);
    };

    const handlePrint = () => {
      console.log(`In đơn trả hàng nhập: ${row.id}`);
    };

    const handleCopy = () => {
      console.log(`Sao chép đơn trả hàng nhập: ${row.id}`);
    };

    const handleCancel = () => {
      console.log(`Hủy bỏ đơn trả hàng nhập: ${row.id}`);
    };

    return (
      <Block className="bg-white p-4">
        <Text type="bold12" className="mb-3 text-lg font-bold text-gray-800">
          Chi tiết đơn trả hàng nhập
        </Text>

        {/* Phần Thông tin */}
        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Thông tin
          </Text>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Mã đơn trả hàng:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.id || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Mã đơn nhập:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.orderCode || 'N/A'}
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
              Thời gian tạo:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.createdAt || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Thời gian cập nhật:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.updatedAt || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Nhà cung cấp:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.supplierName || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              ID nhà cung cấp:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.supplierId || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Chi nhánh:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.branchId || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Người tạo:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.createdBy || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Người trả:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.returnBy || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Tổng tiền:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.total ? formatCurrency(row.total) : 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Tổng số tiền:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.totalAmount ? formatCurrency(row.totalAmount) : 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text.sm text-gray-600">
              Số tiền cần trả:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.amountToPay ? formatCurrency(row.amountToPay) : 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text.sm text-gray-600">
              Thanh toán bằng tiền mặt:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.paidByCash ? formatCurrency(row.paidByCash) : 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text.sm text-gray-600">
              Thanh toán qua ngân hàng:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.paidByBank ? formatCurrency(row.paidByBank) : 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text.sm text-gray-600">
              Giảm giá:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.discount ? formatCurrency(row.discount) : 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text.sm text-gray-600">
              Nợ:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.debt ? formatCurrency(row.debt) : 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text.sm text-gray-600">
              Ghi chú:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.note || 'N/A'}
            </Text>
          </Block>
        </Block>

        {/* Phần Danh sách sản phẩm */}
        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Danh sách sản phẩm
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={true}>
            <Block className="rounded-lg border border-gray-200">
              <Block className="flex-row border-b border-gray-300 bg-blue-100 py-2">
                <Text className="w-[100px] px-2 font-bold text-gray-800" type={'regular12'}>
                  Mã hàng
                </Text>
                <Text className="w-[150px] px-2 font-bold text-gray-800" type={'regular12'}>
                  Tên hàng
                </Text>
                <Text
                  className="w-[80px] px-2 text-center font-bold text-gray-800"
                  type={'regular12'}>
                  Số lượng
                </Text>
                <Text
                  className="w-[100px] px-2 text-right font-bold text-gray-800"
                  type={'regular12'}>
                  Đơn giá
                </Text>
                <Text
                  className="w-[100px] px-2 text-right font-bold text-gray-800"
                  type={'regular12'}>
                  Thành tiền
                </Text>
              </Block>
              {row.items && row.items.length > 0 ? (
                row.items.map((item: any, index: number) => (
                  <Block
                    key={index}
                    className={`flex-row items-center border-b border-gray-200 py-2 ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                    }`}>
                    <Text className="w-[100px] px-2 text-sm text-gray-700" type={'regular12'}>
                      {item.productId || 'N/A'}
                    </Text>
                    <Text
                      className="w-[150px] px-2 text-sm font-medium text-gray-800"
                      type={'regular12'}>
                      {item.productName || 'N/A'}
                    </Text>
                    <Text
                      className="w-[80px] px-2 text-center text-sm text-gray-600"
                      type={'regular12'}>
                      {item.quantity || 0}
                    </Text>
                    <Text
                      className="w-[100px] px-2 text-right text-sm text-gray-600"
                      type={'regular12'}>
                      {formatCurrency(item.unitPrice || 0)}
                    </Text>
                    <Text
                      className="w-[100px] px-2 text-right text-sm font-semibold text-gray-800"
                      type={'regular12'}>
                      {formatCurrency((item.quantity || 0) * (item.unitPrice || 0))}
                    </Text>
                  </Block>
                ))
              ) : (
                <Block className="px-4 py-2">
                  <Text className="text-center text-sm text-gray-600">
                    Không có sản phẩm trong đơn trả hàng này.
                  </Text>
                </Block>
              )}
            </Block>
          </ScrollView>
        </Block>

        {/* Phần Tổng kết */}
        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Tổng kết
          </Text>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Tổng số lượng:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.totalQuantity ||
                (row.items ? row.items.reduce((sum, item) => sum + (item.quantity || 0), 0) : 0)}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Tổng mặt hàng:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.items ? row.items.length : 0}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Tổng tiền:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.total ? formatCurrency(row.total) : 'N/A'}
            </Text>
          </Block>
        </Block>

        {/* Phần Nút điều khiển */}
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
            <Text type="medium14" className="text.sm text-white">
              Sao chép
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleCancel}
            className="flex-row items-center rounded bg-red-500 px-4 py-2">
            <Feather name="trash-2" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text.sm text-white">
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

  return (
    <Block className="flex-1 bg-white">
      <Header
        onSearch={handleSearch}
        onApplyFilter={handleApplyFilter}
        onResetFilter={handleResetFilter}
        initialFilterState={filterState}
        updateInventories={updateInventories} // Pass updateInventories to Header
      />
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
