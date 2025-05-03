import React, { useEffect } from 'react';
import { Text } from '@components/base/Text';
import { Block } from '@components/base/Block';

interface OrderItem {
  code: string;
  name: string;
  quantity: number;
  total: number;
}

interface Props {
  onDataChange?: (data: OrderItem[]) => void;
}

const OrderByDateTable = ({ onDataChange }: Props) => {
  const data: OrderItem[] = []; // ❗ Bỏ dữ liệu thật ở đây nếu có

  useEffect(() => {
    onDataChange?.(data);
  }, []);

  const formatCurrency = (val: number) => val?.toLocaleString('vi-VN') ?? '-';

  return (
    <Block className="border border-gray-300 rounded-md overflow-hidden mt-4">
      {/* Header */}
      <Block className="flex-row bg-blue-200 py-2 px-2 border-b border-gray-300">
        <Text className="flex-1 font-semibold text-sm" type="regular12">Mã hàng</Text>
        <Text className="flex-1 font-semibold text-sm" type="regular12">Tên hàng</Text>
        <Text className="w-[80px] text-right font-semibold text-sm" type="regular12">SL đặt</Text>
        <Text className="w-[120px] text-right font-semibold text-sm" type="regular12">Giá trị hàng đặt</Text>
      </Block>

      {data.length === 0 ? (
        <Block className="py-3 bg-yellow-100 items-center">
          <Text className="italic text-gray-700 text-sm" type="regular12">
            Báo cáo không có dữ liệu
          </Text>
        </Block>
      ) : (
        data.map((item, index) => (
          <Block
            key={index}
            className="flex-row py-2 px-2 border-b border-gray-100 bg-white"
          >
            <Text className="flex-1 text-sm" type="regular12">{item.code}</Text>
            <Text className="flex-1 text-sm" type="regular12">{item.name}</Text>
            <Text className="w-[80px] text-right text-sm" type="regular12">{item.quantity}</Text>
            <Text className="w-[120px] text-right text-sm" type="regular12">{formatCurrency(item.total)}</Text>
          </Block>
        ))
      )}
    </Block>
  );
};

export default OrderByDateTable;
