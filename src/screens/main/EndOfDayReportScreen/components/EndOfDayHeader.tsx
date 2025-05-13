import React, { useState } from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { Block } from '@components/base/Block';
import { Image } from '@components/base/Image';
import { filter } from '@config/images';
import EndOfDayReportFilter from './EndOfDayReportFilter';

const EndOfDayHeader = () => {
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filterValues, setFilterValues] = useState<any>({}); // Lưu giá trị lọc

  const handleFilterSubmit = (values: any) => {
    // Cập nhật giá trị lọc
    setFilterValues(values);
    console.log('Giá trị lọc hú zê:', values); // In giá trị lọc ra để kiểm tra
    setShowFilterModal(false); // Đóng modal sau khi áp dụng bộ lọc
  };

  return (
    <Block className="relative z-50 flex-row items-center bg-gray-100 px-4 py-3">
      {/* Hiển thị giá trị lọc nếu có */}
      {filterValues.singleDate && <Text>{`Ngày: ${filterValues.singleDate}`}</Text>}
      {filterValues.fromHour && filterValues.toHour && (
        <Text>{`Từ giờ: ${filterValues.fromHour} - Đến giờ: ${filterValues.toHour}`}</Text>
      )}
      {filterValues.interest && <Text>{`Mối quan tâm: ${filterValues.interest}`}</Text>}

      {/* Nút mở modal lọc */}
      <TouchableOpacity
        className="mr-3"
        onPress={() => {
          setShowFilterModal(true);
        }}
      >
        <Image source={filter} className="h-5 w-5" />
      </TouchableOpacity>

      {/* Modal lọc */}
      <EndOfDayReportFilter
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onSubmit={handleFilterSubmit} // Truyền hàm xử lý khi submit vào
      />
    </Block>
  );
};

export default EndOfDayHeader;
