import React, { useState } from 'react';
import { ScrollView, TouchableOpacity } from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import { Table } from '@components';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { CheckBox } from '@components';
import { Container } from '@components/base/Container';
import ImportGoodsHeader from '@components/common/ImportGoodsHeader';
import Fea from '../../../components/common/FeatureInProgress';
const mockImportData = [
  {
    id: 'PN000005',
    date: '08/05/2023 16:34',
    supplier: 'THANH TRUNG',
    creator: 'Thanh Trung',
    branch: 'THANH TRUNG',
    status: 'Đã nhập hàng',
    total: 21000000,
    returnId: '',
    items: [
      { code: '10867', name: 'LON TRAI DNP 500ML', qty: 40, price: 70000 ,discount: 0 },
      { code: '10664', name: 'SIEU KICH DOT 500ML', qty: 40, price: 75000, discount: 0 },
      { code: '10225', name: 'CANXI BO DNP 500ML', qty: 40, price: 75000 ,discount: 0 },
      { code: 'SP000184', name: 'KNO3 DNP', qty: 25, price: 60000, discount: 0 },
      { code: '10480', name: 'MAGIE KEM DNP 500ML', qty: 40, price: 75000 ,discount: 0},
      { code: 'SP000495', name: 'RONG BIEN DNP 500ML', qty: 40, price: 75000,discount: 0 },
      { code: '10448', name: 'LAN 86 1KG DNP', qty: 20, price: 135000 },
      { code: 'SP000024', name: '21-21-21 DNP 1KG', qty: 20, price: 100000,discount: 0 },
    ],
  },
  
];

const formatCurrency = (num: number) =>
  num.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

const ImportGoodsTableScreen = () => {
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [starredRows, setStarredRows] = useState<string[]>([]);
  
  const isAllSelected = selectedRows.length === mockImportData.length;
  const isAllStarred = starredRows.length === mockImportData.length;

  const toggleSelectAll = () => {
    setSelectedRows(isAllSelected ? [] : mockImportData.map((item) => item.id));
  };

  const toggleStarAll = () => {
    setStarredRows(isAllStarred ? [] : mockImportData.map((item) => item.id));
  };

  const toggleSelect = (id: string) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleStar = (id: string) => {
    setStarredRows((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const columns = [
    {
      key: 'checkbox',
      title: (
        <Block className="items-center justify-center">
          <CheckBox value={isAllSelected} onValueChange={toggleSelectAll} />
        </Block>
      ),
      width: 50,
      render: (_: any, row: { id: string; }) => (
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
          <TouchableOpacity onPress={toggleStarAll}>
            <AntDesign name={isAllStarred ? 'star' : 'staro'} size={18} color={isAllStarred ? '#facc15' : '#9ca3af'} />
          </TouchableOpacity>
        </Block>
      ),
      width: 50,
      render: (_: any, row: { id: string; }) => (
        <Block className="items-center justify-center mb-2">
          <TouchableOpacity onPress={() => toggleStar(row.id)}>
            <AntDesign name={starredRows.includes(row.id) ? 'star' : 'staro'} size={18} color={starredRows.includes(row.id) ? '#facc15' : '#9ca3af'} />
          </TouchableOpacity>
        </Block>
      ),
    },
    {
      key: 'id',
      title: <Text className="text-sm font-semibold text-blue-600" type={'regular12'}>Mã nhập</Text>,
      width: 160,
      render: (val: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | null | undefined) => <Text className="text-sm text-gray-900" type={'regular12'}>{val}</Text>,
    },
    {
      key: 'returnId',
      title: <Text className="text-sm font-semibold text-blue-600" type={'regular12'}>Mã trả</Text>,
      width: 150,
      render: (val: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | null | undefined) => <Text className="text-sm text-gray-700" type={'regular12'}>{val}</Text>,
    },
    {
      key: 'date',
      title: <Text className="text-sm font-semibold text-blue-600" type={'regular12'}>Thời gian</Text>,
      width: 180,
      render: (val: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | null | undefined) => <Text className="text-sm text-gray-600" type={'regular12'}>{val}</Text>,
    },
  ];

  const tableData = mockImportData.map((item) => ({ ...item, returnId: item.returnId || '' }));

  const renderRowDetail = (row: { id: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | null | undefined; date: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | null | undefined; supplier: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | null | undefined; creator: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | null | undefined; status: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | null | undefined; branch: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | null | undefined; items: any[]; total: number; }) => (
    <Block className="bg-gray-50 p-4 rounded-md mt-2 border border-gray-200">
      {/* Thông tin chung */}
      <Block className="mb-3">
        <Text className="text-base font-semibold mb-2 text-green-700" type={'regular12'}>Thông tin</Text>
        <Text className="text-sm text-gray-700" type={'regular12'}>Mã nhập hàng: <Text className="font-semibold" type={'regular12'}>{row.id}</Text></Text>
        <Text className="text-sm text-gray-700" type={'regular12'}>Thời gian: <Text className="font-semibold" type={'regular12'}>{row.date}</Text></Text>
        <Text className="text-sm text-gray-700" type={'regular12'}>Nhà cung cấp: <Text className="font-semibold" type={'regular12'}>{row.supplier}</Text></Text>
        <Text className="text-sm text-gray-700" type={'regular12'}>Người tạo: <Text className="font-semibold" type={'regular12'}>{row.creator}</Text></Text>
        <Text className="text-sm text-gray-700" type={'regular12'}>Trạng thái: <Text className="font-semibold" type={'regular12'}>{row.status}</Text></Text>
        <Text className="text-sm text-gray-700" type={'regular12'}>Chi nhánh: <Text className="font-semibold" type={'regular12'}>{row.branch}</Text></Text>
        <Text className="text-sm text-gray-500 italic mt-2" type={'regular12'}>Ghi chú...</Text>
      </Block>

      {/* Bảng chi tiết sản phẩm */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Block className="min-w-[960px]">
          <Block className="flex-row border-b border-gray-300 pb-2 bg-gray-100">
            <Text className="w-[120px] font-bold text-gray-800" type={'regular12'}>Mã hàng</Text>
            <Text className="w-[200px] font-bold text-gray-800" type={'regular12'}>Tên hàng</Text>
            <Text className="w-[100px] font-bold text-center text-gray-800" type={'regular12'}>Số lượng</Text>
            <Text className="w-[120px] font-bold text-right text-gray-800" type={'regular12'}>Đơn giá</Text>
            <Text className="w-[100px] font-bold text-right text-gray-800" type={'regular12'}>Giảm giá</Text>
            <Text className="w-[120px] font-bold text-right text-gray-800" type={'regular12'}>Giá nhập</Text>
            <Text className="w-[120px] font-bold text-right text-gray-800" type={'regular12'}>Thành tiền</Text>
          </Block>
          {row.items.map((item: { code: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | null | undefined; name: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | null | undefined; qty: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined; price: number; discount: any; }, index: React.Key | null | undefined) => (
           <Block key={index} className={`flex-row border-b py-1 items-center ${(index as number) % 2 === 0 ? 'bg-white' : 'bg-gray-100'}`}>
              <Text className="w-[120px] text-sm text-gray-700" type={'regular12'}>{item.code}</Text>
              <Text className="w-[200px] text-sm text-gray-800 font-medium" type={'regular12'}>{item.name}</Text>
              <Text className="w-[100px] text-sm text-center text-gray-600" type={'regular12'}>{item.qty}</Text>
              <Text className="w-[120px] text-sm text-right text-gray-600" type={'regular12'}>{formatCurrency(item.price)}</Text>
              <Text className="w-[100px] text-sm text-right text-gray-500 italic" type={'regular12'}>
                {formatCurrency(item.discount || 0)}
              </Text>
              <Text className="w-[120px] text-sm text-right text-gray-600" type={'regular12'}>{formatCurrency(item.price)}</Text>
              <Text className="w-[120px] text-sm text-right font-semibold text-gray-800" type={'regular12'}>{formatCurrency((item.qty as number) * item.price)}
              </Text>
            </Block>
          ))}
        </Block>
      </ScrollView>

      {/* Tổng kết */}
      <Block className="mt-4 border-t border-gray-300 pt-3">
        <Text className="text-sm text-gray-700" type={'regular12'}>Tổng số lượng: <Text className="font-semibold" type={'regular12'}>265</Text></Text>
        <Text className="text-sm text-gray-700" type={'regular12'}>Tổng mặt hàng: <Text className="font-semibold" type={'regular12'}>{row.items.length}</Text></Text>
        <Text className="text-sm text-gray-700" type={'regular12'}>Tổng tiền hàng: <Text className="font-semibold" type={'regular12'}>{formatCurrency(row.total)}</Text></Text>
        <Text className="text-sm text-gray-700" type={'regular12'}>Giảm giá: 0</Text>
        <Text className="text-sm font-semibold text-black" type={'regular12'}>Tổng cộng: {formatCurrency(row.total)}</Text>
        <Text className="text-sm text-gray-700" type={'regular12'}>Đã trả NCC: 0</Text>
      </Block>

      {/* Nút hành động */}
      <Block className="flex-row justify-between flex-wrap mt-4 w-full">
        <OpenButton onPress={() => console.log('Mở phiếu')} />
        <ReturnButton onPress={() => console.log('Trả hàng')} />
        <PrintButton onPress={() => console.log('In tem')} />
        <CancelButton onPress={() => console.log('Huỷ bỏ')} />
        <SaverlButton onPress={() => console.log('Lưu nhiều')} />
      </Block>

    </Block>
  );

  return (
    <Fea />
    // <Container>
    // <ImportGoodsHeader />
    // <Block className="flex-1 bg-white px-4 py-5">
    //   <Table columns={columns} data={tableData} itemsPerPage={15} renderRowDetail={renderRowDetail} />
    // </Block>
    // </Container>
  );
};

const OpenButton = ({ onPress }: { onPress?: () => void }) => (
  <TouchableOpacity onPress={onPress} className="flex-1 min-w-[70px] mx-1 bg-green-500 px-2 py-2 rounded-lg items-center">
    <Text className="text-white font-medium text-sm text-center" type="regular12">Mở phiếu</Text>
  </TouchableOpacity>
);

const ReturnButton = ({ onPress }: { onPress?: () => void }) => (
  <TouchableOpacity onPress={onPress} className="flex-1 min-w-[70px] mx-1 bg-yellow-500 px-2 py-2 rounded-lg items-center">
    <Text className="text-white font-medium text-sm text-center" type="regular12">Trả hàng</Text>
  </TouchableOpacity>
);

const PrintButton = ({ onPress }: { onPress?: () => void }) => (
  <TouchableOpacity onPress={onPress} className="flex-1 min-w-[70px] mx-1 bg-gray-500 px-2 py-2 rounded-lg items-center">
    <Text className="text-white font-medium text-sm text-center" type="regular12">In tem</Text>
  </TouchableOpacity>
);

const CancelButton = ({ onPress }: { onPress?: () => void }) => (
  <TouchableOpacity onPress={onPress} className="flex-1 min-w-[70px] mx-1 bg-red-500 px-2 py-2 rounded-lg items-center">
    <Text className="text-white font-medium text-sm text-center" type="regular12">Huỷ bỏ</Text>
  </TouchableOpacity>
);

const SaverlButton = ({ onPress }: { onPress?: () => void }) => (
  <TouchableOpacity
    onPress={onPress}
    className="flex-1 min-w-[70px] mx-1 bg-blue-500 px-2 py-2 rounded-lg items-center mt-2"
  >
    <Text className="text-white font-medium text-sm text-center" type="regular12">Lưu</Text>
  </TouchableOpacity>
);


export default ImportGoodsTableScreen;
