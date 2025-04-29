import React, { useState } from 'react';
import { TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Image } from '@components/base/Image';
import { filter } from '@config/images';
import EndOfDayReportFilter from './EndOfDayReportFilter';

const EndOfDayHeader = () => {
  const [showFilterModal, setShowFilterModal] = useState(false);

  return (
    <Block className="relative z-50 flex-row items-center bg-gray-100 px-4 py-3">
      {/* Filter Button */}
      <TouchableOpacity
        className="mr-3"
        onPress={() => {
          setShowFilterModal(true);
        }}
      >
        <Image source={filter} className="h-5 w-5" />
      </TouchableOpacity>

      {/* Filter Modal */}
      <EndOfDayReportFilter
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onSubmit={(values) => {
        console.log('Giá trị lọc:', values);
        setShowFilterModal(false);
      }}
      />
    </Block>
  );
};

export default EndOfDayHeader;
