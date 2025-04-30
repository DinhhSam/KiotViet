import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Block, TextField, Button, Text } from '@components';

interface SearchBarActionsProps {
  searchTerm: string;
  onSearchTermChange: (text: string) => void;
  onAddEmployee: () => void;
  onColumnSelectorPress: () => void;
  onSearchPress?: () => void;
}

export const SearchBarActions: React.FC<SearchBarActionsProps> = ({
  searchTerm,
  onSearchTermChange,
  onAddEmployee,
  onColumnSelectorPress,
  onSearchPress,
}) => {
  return (
    // Container chính - Tăng gap ở đây lên gap-3 hoặc gap-4
    <Block className="flex-row items-center p-3 bg-white border-b border-gray-200 gap-3">

      {/* Khối chứa ô tìm kiếm - giữ nguyên flex-[2] */}
      <Block className="flex-[2]">
        <View className="relative justify-center">
            <TextField
                placeholder="Tìm theo mã, tên nhân viên"
                value={searchTerm}
                onChangeText={onSearchTermChange}
                containerClassName="bg-gray-100 border border-gray-300 rounded-md h-10 pr-3"
                inputAlignItems='center'
                style={{ fontSize: 14, paddingLeft: 35 }}
            />
            <TouchableOpacity
                onPress={onSearchPress}
                disabled={!onSearchPress}
                className="absolute left-0 top-0 bottom-0 justify-center px-3"
            >
                <AntDesign name="search1" size={18} color="#6B7280" />
            </TouchableOpacity>
        </View>
      </Block>

      {/* Khối chứa 2 nút - giữ nguyên flex-[1] và gap-2 giữa các nút */}
      <Block className="flex-[1] flex-row items-center justify-end gap-2"> 
          {/* Nút Thêm nhân viên */}
          <Button
              mode="contained"
              buttonClassName="bg-green-600 h-10 px-4 rounded-md items-center justify-center"
              onTap={onAddEmployee}
          >
              <AntDesign name="plus" size={16} color="white" style={{ marginRight: 4 }}/>
              <Text type="medium12" className="text-white font-semibold">Nhân viên</Text>
          </Button>

          {/* Nút Chọn cột */}
          <TouchableOpacity
              onPress={onColumnSelectorPress}
              className="p-2 bg-green-600 rounded-md h-10 w-10 items-center justify-center"
          >
              <MaterialCommunityIcons name="view-column-outline" size={20} color="white" />
          </TouchableOpacity>
      </Block>
    </Block>
  );
};

export default SearchBarActions;