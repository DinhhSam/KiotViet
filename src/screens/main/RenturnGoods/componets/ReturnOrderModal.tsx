import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import Feather from '@expo/vector-icons/Feather';
import { Block, Column, Table, Text } from '@components';
import DateTimePicker from '@react-native-community/datetimepicker';
import ReceiptService from 'firebase/service/receiptService';
import CustomerService from 'firebase/service/customerService';
import { Receipt, ReturnReceipt } from 'firebase/types/receipt';
import { Platform } from 'react-native';
import { DrawerParamList } from '@navigation/Stack';
import { requestCloseDrawer, requestNavigate } from '@services/NavigationService';
import { useAppSelector } from '@hooks';
import { InventoryColumns } from '../componets/colums';

interface ReturnOrderScreenProps {
  route: any;
}

export const ReturnReceiptGoods: React.FC<ReturnOrderScreenProps> = ({ route }) => {
  const authState = useAppSelector((state) => state.root?.auth || { user: null });
  const branchId = authState?.user?.branch || 'default-branch';

  const { onRefresh } = route.params || {};

  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [showFromDatePicker, setShowFromDatePicker] = useState(false);
  const [showToDatePicker, setShowToDatePicker] = useState(false);

  const [invoiceCode, setInvoiceCode] = useState<string>('');
  const [customerOrPhone, setCustomerOrPhone] = useState<string>('');
  const [productCode, setProductCode] = useState<string>('');
  const [productName, setProductName] = useState<string>('');

  const searchParamsRef = useRef({
    invoiceCode: '',
    customerOrPhone: '',
    productCode: '',
    productName: '',
    fromDate: null as Date | null,
    toDate: null as Date | null,
  });

  useEffect(() => {
    searchParamsRef.current = {
      invoiceCode,
      customerOrPhone,
      productCode,
      productName,
      fromDate,
      toDate,
    };
  }, [invoiceCode, customerOrPhone, productCode, productName, fromDate, toDate]);

  const [originalReceipts, setOriginalReceipts] = useState<Receipt[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [shouldFetch, setShouldFetch] = useState<boolean>(false);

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

  const navigateTo = (route?: keyof DrawerParamList | 'goBack') => {
    if (route === 'goBack') {
      requestCloseDrawer();
      requestNavigate('ReturnGoods');
    } else if (route) {
      requestCloseDrawer();
      requestNavigate(route);
    } else {
      console.log('Item without route clicked or section header');
    }
  };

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

  const formatCurrency = (num: number) =>
    num.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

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
        <Text type="medium14" className="w-2/3 flex-1 flex-wrap text-sm text-gray-800">
          {formatValue(value)}
        </Text>
      </Block>
    );
  };

  const fetchReceipts = async () => {
    if (!branchId) {
      setError('Không tìm thấy branchId');
      return;
    }

    setLoading(true);
    try {
      const filters: any = {
        timeRange:
          searchParamsRef.current.fromDate && searchParamsRef.current.toDate
            ? { from: searchParamsRef.current.fromDate, to: searchParamsRef.current.toDate }
            : undefined,
        status: ['paid'],
      };

      const data = await ReceiptService.filterByUI(branchId, filters);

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
          items: receipt.items || [],
        };
      });

      console.log('Mapped Receipts:', mappedReceipts);

      setOriginalReceipts(mappedReceipts);

      let filteredData = mappedReceipts;

      if (searchParamsRef.current.invoiceCode) {
        filteredData = filteredData.filter((receipt) =>
          receipt.id?.toLowerCase().includes(searchParamsRef.current.invoiceCode.toLowerCase())
        );
      }

      if (searchParamsRef.current.customerOrPhone) {
        filteredData = filteredData.filter((receipt) =>
          receipt.customerId
            ?.toLowerCase()
            .includes(searchParamsRef.current.customerOrPhone.toLowerCase())
        );
      }

      if (searchParamsRef.current.productCode) {
        filteredData = filteredData.filter((receipt) =>
          receipt.items.some((item: any) =>
            item.productId
              ?.toLowerCase()
              .includes(searchParamsRef.current.productCode.toLowerCase())
          )
        );
      }

      if (searchParamsRef.current.productName) {
        filteredData = filteredData.filter((receipt) =>
          receipt.items.some((item: any) =>
            item.productName
              ?.toLowerCase()
              .includes(searchParamsRef.current.productName.toLowerCase())
          )
        );
      }

      setReceipts(filteredData);
      setError(null);
    } catch (err) {
      setError('Lỗi khi lấy danh sách hóa đơn: ' + (err as Error).message);
      console.error('Lỗi khi lấy danh sách hóa đơn:', err);
    } finally {
      setLoading(false);
    }
  };

  const debounce = <T extends (...args: any[]) => void>(
    func: T,
    delay: number
  ): ((...args: Parameters<T>) => void) => {
    let timeoutId: ReturnType<typeof setTimeout>;
    return (...args: Parameters<T>) => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        func(...args);
      }, delay);
    };
  };

  const debouncedFetchReceipts = useCallback(debounce(fetchReceipts, 500), [branchId]);

  const handleInputChange = (setter: (value: string) => void) => (text: string) => {
    setReceipts([]);
    setter(text);
    if (text || invoiceCode || customerOrPhone || productCode || productName) {
      setShouldFetch(true);
      debouncedFetchReceipts();
    } else {
      setShouldFetch(false);
    }
  };

  const onFromDateChange = (event: any, selectedDate?: Date) => {
    setShowFromDatePicker(false);
    if (selectedDate) {
      setReceipts([]);
      setFromDate(selectedDate);
      if (invoiceCode || customerOrPhone || productCode || productName || shouldFetch) {
        setShouldFetch(true);
        debouncedFetchReceipts();
      }
    }
  };

  const onToDateChange = (event: any, selectedDate?: Date) => {
    setShowToDatePicker(false);
    if (selectedDate) {
      setReceipts([]);
      setToDate(selectedDate);
      if (invoiceCode || customerOrPhone || productCode || productName || shouldFetch) {
        setShouldFetch(true);
        debouncedFetchReceipts();
      }
    }
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) {
        return prev.filter((i) => i !== id);
      } else {
        return [...prev, id];
      }
    });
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

  const resetInputs = () => {
    setInvoiceCode('');
    setCustomerOrPhone('');
    setProductCode('');
    setProductName('');
    setFromDate(null);
    setToDate(null);
    setShowFromDatePicker(false);
    setShowToDatePicker(false);
    setReceipts([]);
    setShouldFetch(false);
    searchParamsRef.current = {
      invoiceCode: '',
      customerOrPhone: '',
      productCode: '',
      productName: '',
      fromDate: null,
      toDate: null,
    };
  };

  const handleReturnOrder = async () => {
    if (selected.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng chọn ít nhất một hóa đơn để trả hàng');
      return;
    }

    try {
      const selectedReceipts = originalReceipts.filter((receipt) => selected.includes(receipt.id));
      const failedReceipts: string[] = [];
      let successfulCount = 0;

      for (const receipt of selectedReceipts) {
        try {
          const receiptExists = await ReceiptService.getReceiptById(branchId, receipt.id);
          if (!receiptExists) {
            failedReceipts.push(`Hóa đơn ${receipt.id}: Không tìm thấy trong hệ thống`);
            continue;
          }

          if (!receipt.customerId) {
            failedReceipts.push(`Hóa đơn ${receipt.id}: Không có thông tin khách hàng`);
            continue;
          }

          const customerExists = await CustomerService.getCustomerById(
            branchId,
            receipt.customerId
          );
          if (!customerExists) {
            failedReceipts.push(
              `Hóa đơn ${receipt.id}: Không tìm thấy khách hàng ${receipt.customerId}`
            );
            continue;
          }

          // Tính toán total = Σ (totalPrice) (không nhân quantity, không trừ discount)
          const calculatedTotal =
            receipt.items?.reduce((sum: number, item: any) => {
              return sum + (item.totalPrice || 0);
            }, 0) || 0;

          const returnData: Partial<ReturnReceipt> = {
            receiptId: receipt.id,
            branchId: branchId,
            items: receipt.items.map((item: any) => ({
              productId: item.productId,
              productName: item.productName,
              quantity: item.quantity,
              totalPrice: item.totalPrice,
              discount: item.discount,
              notes: item.notes || 'Trả hàng từ ReturnReceipt',
            })),
            customerId: receipt.customerId,
            paymentInfo: {
              ...receipt.paymentInfo,
              total: calculatedTotal,
            },
            updatedBy: authState?.user?.id || 'unknown',
          };

          console.log('Return Data:', returnData);

          await ReceiptService.returnReceipt(returnData);
          successfulCount++;
        } catch (err) {
          failedReceipts.push(
            `Hóa đơn ${receipt.id}: ${err instanceof Error ? err.message : 'Lỗi không xác định'}`
          );
        }
      }

      if (successfulCount > 0) {
        Alert.alert(
          'Thành công',
          `Đã trả ${successfulCount} hóa đơn thành công.${
            failedReceipts.length > 0 ? '\nLỗi:\n' + failedReceipts.join('\n') : ''
          }`
        );
        resetInputs();
        if (onRefresh && typeof onRefresh === 'function') {
          await onRefresh();
        }
        setSelected([]);
        navigateTo('goBack');
      } else if (failedReceipts.length > 0) {
        Alert.alert('Lỗi', `Không thể trả hàng:\n${failedReceipts.join('\n')}`);
      }
    } catch (err) {
      Alert.alert(
        'Lỗi',
        'Không thể trả hàng: ' + (err instanceof Error ? err.message : String(err))
      );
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

    const totalQuantity =
      row?.items?.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) || 0;

    // Tính toán total = Σ (totalPrice) (không nhân quantity, không trừ discount)
    const calculatedTotal =
      row.items?.reduce((sum: number, item: any) => {
        return sum + (item.totalPrice || 0);
      }, 0) || 0;

    return (
      <Block className="bg-gray-50">
        <Text type="bold12" className="mb-3 text-lg font-bold text-gray-800">
          Chi tiết hóa đơn trả hàng
        </Text>

        <Block className="mb-4">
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
        </Block>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Danh sách sản phẩm
          </Text>

          <Block className="min-w-[1250px] rounded-lg border border-gray-200">
            <Block className="flex-row border-b border-gray-300 bg-blue-100 py-2">
              <Text className="w-[200px] px-2 font-bold text-gray-800" type={'regular12'}>
                Mã hàng
              </Text>
              <Text className="w-[300px] px-2 font-bold text-gray-800" type={'regular12'}>
                Tên hàng
              </Text>
              <Text
                className="w-[150px] px-2 text-center font-bold text-gray-800"
                type={'regular12'}>
                Số lượng
              </Text>
              <Text
                className="w-[200px] px-2 text-right font-bold text-gray-800"
                type={'regular12'}>
                Giảm giá
              </Text>
              <Text
                className="w-[200px] px-2 text-right font-bold text-gray-800"
                type={'regular12'}>
                Ghi chú
              </Text>
              <Text
                className="w-[200px] px-2 text-right font-bold text-gray-800"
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
                  <Text className="w-[200px] px-2 text-sm text-gray-700" type={'regular12'}>
                    {item.productId || 'N/A'}
                  </Text>
                  <Text
                    className="w-[300px] px-2 text-sm font-medium text-gray-800"
                    type={'regular12'}>
                    {item.productName || 'N/A'}
                  </Text>
                  <Text
                    className="w-[150px] px-2 text-center text-sm text-gray-600"
                    type={'regular12'}>
                    {item.quantity || 0}
                  </Text>
                  <Text
                    className="w-[200px] px-2 text-right text-sm text-gray-600"
                    type={'regular12'}>
                    {item.discount
                      ? `${item.discount.value}${item.discount.type === 'percent' ? '%' : ' VND'}`
                      : '--'}
                  </Text>
                  <Text
                    className="w-[200px] px-2 text-right text-sm text-gray-600"
                    type={'regular12'}>
                    {item.notes || '--'}
                  </Text>
                  <Text
                    className="w-[200px] px-2 text-right text-sm font-semibold text-gray-800"
                    type={'regular12'}>
                    {item.totalPrice ? formatCurrency(item.totalPrice) : 'N/A'}
                  </Text>
                </Block>
              ))
            ) : (
              <Block className="px-4 py-2">
                <Text className="text-center text-sm text-gray-600">
                  Không có sản phẩm trong hóa đơn này.
                </Text>
              </Block>
            )}
          </Block>
        </Block>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Tổng kết
          </Text>
          <InfoRow label="Tổng số lượng" value={totalQuantity} />
          <InfoRow label="Tổng mặt hàng" value={row?.items?.length || 0} />
          <InfoRow label="Tổng tiền" value={row.paymentInfo?.total ?? calculatedTotal} />
        </Block>
      </Block>
    );
  };

  return (
    <Block className="flex-1 bg-white p-4">
      <Block className="mb-4 flex-row justify-between">
        <Text type="bold20">Chọn hóa đơn trả hàng</Text>
        <TouchableOpacity onPress={() => navigateTo('goBack')}>
          <AntDesign name="close" size={24} color="#000" />
        </TouchableOpacity>
      </Block>

      <Block className="mb-4">
        <Text type="bold18" className="mb-2">
          Tìm kiếm
        </Text>
        <TextInput
          placeholder="Theo mã hoá đơn"
          className="mt-3 rounded-lg border border-gray-300 p-3"
          value={invoiceCode}
          onChangeText={handleInputChange(setInvoiceCode)}
        />
        <TextInput
          placeholder="Theo khách hàng hoặc ĐT"
          className="mt-3 rounded-lg border border-gray-300 p-3"
          value={customerOrPhone}
          onChangeText={handleInputChange(setCustomerOrPhone)}
        />
        <TextInput
          placeholder="Theo mã hàng"
          className="mt-3 rounded-lg border border-gray-300 p-3"
          value={productCode}
          onChangeText={handleInputChange(setProductCode)}
        />
        <TextInput
          placeholder="Theo tên hàng"
          className="mt-3 rounded-lg border border-gray-300 p-3"
          value={productName}
          onChangeText={handleInputChange(setProductName)}
        />
      </Block>

      <Block className="mb-4">
        <Text type="bold12" className="mb-2">
          Thời gian
        </Text>
        <Block className="space-y-2">
          <TouchableOpacity
            onPress={() => setShowFromDatePicker(true)}
            className="mt-2 rounded-lg border border-gray-300 p-4">
            <Text type="bold14" className="text-sm text-gray-700">
              {fromDate ? `Từ ngày: ${fromDate.toLocaleDateString('vi-VN')}` : 'Chọn từ ngày'}
            </Text>
          </TouchableOpacity>
          {showFromDatePicker && (
            <DateTimePicker
              value={fromDate || new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onChange={onFromDateChange}
              maximumDate={toDate || undefined}
            />
          )}

          <TouchableOpacity
            onPress={() => setShowToDatePicker(true)}
            className="mt-2 rounded-lg border border-gray-300 p-4">
            <Text type="bold14" className="text-sm text-gray-700">
              {toDate ? `Đến ngày: ${toDate.toLocaleDateString('vi-VN')}` : 'Chọn đến ngày'}
            </Text>
          </TouchableOpacity>
          {showToDatePicker && (
            <DateTimePicker
              value={toDate || new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onChange={onToDateChange}
              minimumDate={fromDate || undefined}
            />
          )}
        </Block>
      </Block>

      <ScrollView horizontal={false}>
        <Block className="mb-4 w-full">
          {loading ? (
            <Block className="items-center py-4">
              <Text type="bold12" className="text-gray-500">
                Đang tải dữ liệu...
              </Text>
            </Block>
          ) : error ? (
            <Block className="items-center py-4">
              <Text type="bold12" className="text-red-500">
                {error}
              </Text>
            </Block>
          ) : (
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
          )}
          {!loading && !error && !shouldFetch && (
            <Block className="items-center py-4">
              <AntDesign name="inbox" size={40} color="gray" />
              <Text type="bold12" className="mt-2 text-gray-500">
                Không tìm thấy kết quả nào phù hợp
              </Text>
            </Block>
          )}
          {!loading && !error && shouldFetch && sortedReceipts.length === 0 && (
            <Block className="items-center py-4">
              <AntDesign name="inbox" size={40} color="gray" />
              <Text type="bold12" className="mt-2 text-gray-500">
                Không tìm thấy kết quả nào phù hợp
              </Text>
            </Block>
          )}
        </Block>
      </ScrollView>

      <TouchableOpacity
        className="w-full items-center justify-center self-end rounded-lg bg-blue-500 p-4"
        onPress={handleReturnOrder}>
        <Text type="bold12" className="text-sm font-medium text-white">
          Trả nhanh
        </Text>
      </TouchableOpacity>
    </Block>
  );
};

export default ReturnReceiptGoods;
