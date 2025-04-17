import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import { menu, LOGO, arrow, vietNam, diachi, mail, use } from '../../config/images';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';

interface HeaderProps {
  onMenuPress: () => void; 
  onUserPress?: () => void; 
}

const Header = ({ onMenuPress, onUserPress }: HeaderProps) => {
  const { top } = useSafeAreaInsets();
  return (
    <Block style={{ paddingTop: top }} className="flex-row items-center justify-between bg-white ">
      {/* Nút 3 gạch để mở menu */}
      <TouchableOpacity onPress={onMenuPress} className="p-[3px]">
        <Image
          source={menu}
          style={{ width: 18, height: 18, resizeMode: 'contain' }}
          className="m-[5px]"
        />
      </TouchableOpacity>

      {/* Logo ở giữa */}
      <Image
        source={LOGO}
        style={{ width: 100, height: 40, resizeMode: 'contain' }}
        className="mx-[10px]"
      />

      {/* Các biểu tượng và thông tin phía bên phải */}
      <Block className="flex-row items-center">
        {/* Lựa chọn ngôn ngữ */}
        <TouchableOpacity className="mr-4 flex-row items-center">
          <Image
            source={vietNam}
            style={{ width: 18, height: 15, resizeMode: 'contain' }}
            className="m-[5px]"
          />
          <Text type="bold14" className="ml-[5px] text-base">
            Tiếng Việt
          </Text>
          <Image
            source={arrow}
            style={{ width: 18, height: 18, resizeMode: 'contain' }}
            className="m-[5px]"
          />
        </TouchableOpacity>

        {/* Địa điểm */}
        <TouchableOpacity className="p-[3px]">
          <Image
            source={diachi}
            style={{ width: 18, height: 18, resizeMode: 'contain' }}
            className="m-[5px]"
          />
        </TouchableOpacity>

        {/* Email */}
        <TouchableOpacity className="p-[3px]">
          <Image
            source={mail}
            style={{ width: 18, height: 18, resizeMode: 'contain' }}
            className="m-[5px]"
          />
        </TouchableOpacity>

        {/* User */}
        <TouchableOpacity onPress={onUserPress} className="p-[3px]">
          <Image
            source={use}
            style={{ width: 18, height: 18, resizeMode: 'contain' }}
            className="m-[5px]"
          />
        </TouchableOpacity>
      </Block>
    </Block>
  );
};

export default Header;

