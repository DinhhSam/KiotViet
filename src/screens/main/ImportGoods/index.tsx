import React, { useState, useEffect, useMemo } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { AntDesign, MaterialIcons, Feather } from '@expo/vector-icons';
import { Table } from '@components';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { CheckBox } from '@components';
import { Container } from '@components/base/Container';
import ImportGoodsHeader from '@screens/main/ImportGoods/components/ImportGoodsHeader';
import SupplierService from 'firebase/service/supplyService';
import { getFirestore, collection, doc, getDoc } from '@react-native-firebase/firestore';
import COLLECTIONS from 'firebase/collectionNames';

// Helper to format currency in VND
const formatCurrency = (num: number) =>
  num.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

// Helper to format Firestore timestamp
const formatTimestamp = (timestamp: any) => {
  if (!timestamp) return '--';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp.seconds * 1000);
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Helper to fetch product name (sử dụng modular API)
const fetchProductName = async (branchId: string, productId: string): Promise<string> => {
  try {
    const db = getFirestore();
    const productRef = doc(
      collection(doc(collection(db, COLLECTIONS.PRODUCTS), branchId), COLLECTIONS.PRODUCTS),
      productId
    );
    const productDoc = await getDoc(productRef);
    return productDoc.exists ? productDoc.data()?.name || 'Unknown Product' : 'Unknown Product';
  } catch (error) {
    console.error('Error fetching product name:', error);
    return 'Unknown Product';
  }
};

// Component InfoRow
const InfoRow = ({ label, value }: { label: string; value: any }) => {
  const formatValue = (val: any) => {
    if (val === null || val === undefined) return '--';
    if (val instanceof Date) return val.toLocaleString();
    if (val && typeof val === 'object' && 'seconds' in val && 'nanoseconds' in val) {
      return new Date(val.seconds * 1000).toLocaleString();
    }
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
    <Block className="mb-2 flex-row justify-between">
      <Text type="bold12" className="text-sm text-gray-600">
        {label}:
      </Text>
      <Text type="bold12" className="text-sm text-gray-800">
        {formatValue(value)}
      </Text>
    </Block>
  );
};

const ImportGoodsTableScreen = () => {
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [starredRows, setStarredRows] = useState<string[]>([]);
  const [importData, setImportData] = useState<any[]>([]);
  const [originalImportData, setOriginalImportData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchCode, setSearchCode] = useState<string>('');
  const [sortState, setSortState] = useState({
    id: 'none',
    orderCode: 'none',
    date: 'none',
    star: 'none',
  });

  // Fetch import orders from Firebase
  useEffect(() => {
    const fetchImportOrders = async () => {
      try {
        setLoading(true);
        const branchId = 'branch10'; // Thay bằng branchId thực tế
        const orders = await SupplierService.getAllImport(branchId);

        const enrichedOrders = await Promise.all(
          orders.map(async (order) => {
            const enrichedItems = await Promise.all(
              order.items.map(async (item: any) => ({
                ...item,
                productName: await fetchProductName(branchId, item.productId),
                discount: item.discount || 0,
              }))
            );
            return {
              ...order,
              items: enrichedItems,
              date: formatTimestamp(order.createdAt),
              updatedAt: formatTimestamp(order.updatedAt),
              supplier: order.supplierName,
              creator: order.createdBy || 'Unknown',
              branch: order.branchId,
            };
          })
        );

        setOriginalImportData(enrichedOrders);
        setImportData(enrichedOrders);
      } catch (error) {
        console.error('Error fetching import orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchImportOrders();
  }, []);

  const isAllSelected = selectedRows.length === importData.length;
  const isAllStarred = starredRows.length === importData.length;

  const toggleSelectAll = () => {
    setSelectedRows(isAllSelected ? [] : importData.map((item) => item.id));
  };

  const toggleStarAll = () => {
    setStarredRows(isAllStarred ? [] : importData.map((item) => item.id));
  };

  const toggleSelect = (id: string) => {
    setSelectedRows((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleStar = (id: string) => {
    setStarredRows((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSearch = (code: string) => {
    setSearchCode(code);
    if (!code.trim()) {
      setImportData(originalImportData); // Trả dữ liệu về trạng thái ban đầu
    } else {
      const filtered = originalImportData.filter(
        (order) =>
          order.id?.toLowerCase().includes(code.toLowerCase()) ||
          order.orderCode?.toLowerCase().includes(code.toLowerCase())
      );
      setImportData(filtered); // Cập nhật dữ liệu lọc
    }
  };

  const handleSort = (
    column: 'id' | 'orderCode' | 'date' | 'star',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => {
    setSortState((prev) => ({
      id: column === 'id' ? mode : 'none',
      orderCode: column === 'orderCode' ? mode : 'none',
      date: column === 'date' ? mode : 'none',
      star: column === 'star' ? mode : 'none',
    }));
  };

  const sortedImportData = useMemo(() => {
    let updatedData = [...importData];

    if (sortState.star === 'favoritesFirst') {
      updatedData.sort((a, b) => {
        const aIsStarred = starredRows.includes(a.id) ? -1 : 1;
        const bIsStarred = starredRows.includes(b.id) ? -1 : 1;
        return aIsStarred - bIsStarred;
      });
    }

    if (sortState.id === 'asc') {
      updatedData.sort((a, b) => (a.id || '').localeCompare(b.id || ''));
    } else if (sortState.id === 'desc') {
      updatedData.sort((a, b) => (b.id || '').localeCompare(a.id || ''));
    }

    if (sortState.orderCode === 'asc') {
      updatedData.sort((a, b) => (a.orderCode || '').localeCompare(b.orderCode || ''));
    } else if (sortState.orderCode === 'desc') {
      updatedData.sort((a, b) => (b.orderCode || '').localeCompare(a.orderCode || ''));
    }

    if (sortState.date === 'asc') {
      updatedData.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    } else if (sortState.date === 'desc') {
      updatedData.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    }

    return updatedData;
  }, [sortState, importData, starredRows]);

  const columns = [
    {
      key: 'checkbox',
      title: (
        <Block className="items-center justify-center">
          <CheckBox value={isAllSelected} onValueChange={toggleSelectAll} />
        </Block>
      ),
      width: 50,
      render: (_: any, row: { id: string }) => (
        <Block className="items-center justify-center">
          <CheckBox
            value={selectedRows.includes(row.id)}
            onValueChange={() => toggleSelect(row.id)}
          />
        </Block>
      ),
    },
    {
      key: 'star',
      title: (
        <Block className="items-center justify-center">
          <TouchableOpacity
            onPress={() => {
              if (sortState.star === 'favoritesFirst') {
                handleSort('star', 'none');
              } else {
                handleSort('star', 'favoritesFirst');
              }
            }}>
            <AntDesign
              name={isAllStarred ? 'star' : 'staro'}
              size={18}
              color={sortState.star === 'favoritesFirst' ? '#facc15' : '#9ca3af'}
            />
          </TouchableOpacity>
        </Block>
      ),
      width: 50,
      render: (_: any, row: { id: string }) => (
        <Block className="mb-2 items-center justify-center">
          <TouchableOpacity onPress={() => toggleStar(row.id)}>
            <AntDesign
              name={starredRows.includes(row.id) ? 'star' : 'staro'}
              size={18}
              color={starredRows.includes(row.id) ? '#facc15' : '#9ca3af'}
            />
          </TouchableOpacity>
        </Block>
      ),
    },
    {
      key: 'id',
      title: (
        <TouchableOpacity
          onPress={() => {
            if (sortState.id === 'asc') {
              handleSort('id', 'desc');
            } else if (sortState.id === 'desc') {
              handleSort('id', 'none');
            } else {
              handleSort('id', 'asc');
            }
          }}
          className="flex-row items-center">
          <Text className="text-sm font-semibold text-gray-700" type={'regular12'}>
            Mã nhập
          </Text>
          {sortState.id !== 'none' && (
            <AntDesign
              name={sortState.id === 'asc' ? 'caretup' : 'caretdown'}
              size={12}
              color="#9ca3af"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      width: 160,
      render: (val: string) => (
        <Text className="text-sm text-gray-900" type={'regular12'}>
          {val}
        </Text>
      ),
    },
    {
      key: 'orderCode',
      title: (
        <TouchableOpacity
          onPress={() => {
            if (sortState.orderCode === 'asc') {
              handleSort('orderCode', 'desc');
            } else if (sortState.orderCode === 'desc') {
              handleSort('orderCode', 'none');
            } else {
              handleSort('orderCode', 'asc');
            }
          }}
          className="flex-row items-center">
          <Text className="text-sm font-semibold text-gray-700" type={'regular12'}>
            Mã đơn
          </Text>
          {sortState.orderCode !== 'none' && (
            <AntDesign
              name={sortState.orderCode === 'asc' ? 'caretup' : 'caretdown'}
              size={12}
              color="#9ca3af"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      width: 150,
      render: (val: string) => (
        <Text className="text-sm text-gray-700" type={'regular12'}>
          {val || '--'}
        </Text>
      ),
    },
    {
      key: 'date',
      title: (
        <TouchableOpacity
          onPress={() => {
            if (sortState.date === 'asc') {
              handleSort('date', 'desc');
            } else if (sortState.date === 'desc') {
              handleSort('date', 'none');
            } else {
              handleSort('date', 'asc');
            }
          }}
          className="flex-row items-center">
          <Text className="text-sm font-semibold text-gray-700" type={'regular12'}>
            Thời gian
          </Text>
          {sortState.date !== 'none' && (
            <AntDesign
              name={sortState.date === 'asc' ? 'caretup' : 'caretdown'}
              size={12}
              color="#9ca3af"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      width: 180,
      render: (val: string) => (
        <Text className="text-sm text-gray-600" type={'regular12'}>
          {val}
        </Text>
      ),
    },
  ];

  const renderRowDetail = (row: any) => {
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
      console.log(`Lưu phiếu nhập: ${row.id}`);
    };

    const handlePrint = () => {
      console.log(`In phiếu nhập: ${row.id}`);
    };

    const handleCopy = () => {
      console.log(`Sao chép phiếu nhập: ${row.id}`);
    };

    const handleCancel = () => {
      console.log(`Hủy bỏ phiếu nhập: ${row.id}`);
    };

    return (
      <Block className="bg-white p-4">
        <Text type="bold12" className="mb-3 text-lg font-bold text-gray-800">
          Chi tiết phiếu nhập hàng
        </Text>
        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Thông tin
          </Text>
          <InfoRow label="Mã nhập hàng" value={row.id} />
          <InfoRow label="Mã đơn" value={row.orderCode} />
          <InfoRow label="Thời gian" value={row.date} />
          <InfoRow label="Thời gian cập nhật" value={row.updatedAt} />
          <InfoRow label="Nhà cung cấp" value={row.supplier} />
          <InfoRow label="Người tạo" value={row.creator} />
          <InfoRow label="Trạng thái" value={row.status} />
          <InfoRow label="Chi nhánh" value={row.branch} />
        </Block>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Danh sách sản phẩm
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Block className="min-w-[960px] rounded-lg border border-gray-200">
              <Block className="flex-row border-b border-gray-300 bg-blue-100 py-2">
                <Text className="w-[120px] px-2 font-bold text-gray-800" type={'regular12'}>
                  Mã hàng
                </Text>
                <Text className="w-[200px] px-2 font-bold text-gray-800" type={'regular12'}>
                  Tên hàng
                </Text>
                <Text
                  className="w-[100px] px-2 text-center font-bold text-gray-800"
                  type={'regular12'}>
                  Số lượng
                </Text>
                <Text
                  className="w-[120px] px-2 text-right font-bold text-gray-800"
                  type={'regular12'}>
                  Đơn giá
                </Text>
                <Text
                  className="w-[120px] px-2 text-right font-bold text-gray-800"
                  type={'regular12'}>
                  Giá nhập
                </Text>
                <Text
                  className="w-[120px] px-2 text-right font-bold text-gray-800"
                  type={'regular12'}>
                  Thành tiền
                </Text>
              </Block>
              {row.items.map((item: any, index: number) => (
                <Block
                  key={index}
                  className={`flex-row items-center border-b border-gray-200 py-2 ${
                    index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                  }`}>
                  <Text className="w-[120px] px-2 text-sm text-gray-700" type={'regular12'}>
                    {item.productId}
                  </Text>
                  <Text
                    className="w-[200px] px-2 text-sm font-medium text-gray-800"
                    type={'regular12'}>
                    {item.productName}
                  </Text>
                  <Text
                    className="w-[100px] px-2 text-center text-sm text-gray-600"
                    type={'regular12'}>
                    {item.quantity}
                  </Text>
                  <Text
                    className="w-[120px] px-2 text-right text-sm text-gray-600"
                    type={'regular12'}>
                    {formatCurrency(item.unitPrice)}
                  </Text>
                  <Text
                    className="w-[120px] px-2 text-right text-sm text-gray-600"
                    type={'regular12'}>
                    {formatCurrency(item.unitPrice)}
                  </Text>
                  <Text
                    className="w-[120px] px-2 text-right text-sm font-semibold text-gray-800"
                    type={'regular12'}>
                    {formatCurrency(item.quantity * item.unitPrice)}
                  </Text>
                </Block>
              ))}
            </Block>
          </ScrollView>
        </Block>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Tổng kết
          </Text>
          <InfoRow
            label="Tổng số lượng"
            value={row.items.reduce((sum: number, item: any) => sum + item.quantity, 0)}
          />
          <InfoRow label="Tổng mặt hàng" value={row.items.length} />
          <InfoRow label="Tổng tiền hàng" value={row.total} />
          <InfoRow label="Tổng cộng" value={row.total} />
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

  return (
    <Block className="flex-1 bg-white">
      <ImportGoodsHeader onSearch={handleSearch} />
      <Table
        columns={columns}
        data={sortedImportData}
        itemsPerPage={15}
        renderRowDetail={renderRowDetail}
        containerClassName="px-2"
        headerRowClassName="bg-blue-100 border-b border-gray-300 py-2"
        headerCellClassName="text-xs font-bold text-gray-700 px-2"
        rowClassName="border-b border-gray-200 py-2"
        cellClassName="text-xs text-gray-800 px-2"
      />
    </Block>
  );
};

export default ImportGoodsTableScreen;
