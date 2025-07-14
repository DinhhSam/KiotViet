import React from 'react';
import { TouchableOpacity, Image } from 'react-native';
import { menu, LOGO, diachi, mail, use } from '../../config/images';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Block } from '@components/base/Block';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface HeaderProps {
  onMenuPress: () => void;
  onUserPress?: () => void;
  onInvoicePress?: () => void; // <-- hàm được truyền từ bên ngoài
}

const Header = ({ onMenuPress, onUserPress, onInvoicePress }: HeaderProps) => {
  const { top } = useSafeAreaInsets();

  return (
    <Block
      style={{ paddingTop: top }}
      className="flex-row items-center justify-between bg-white">

      {/* Nút menu */}
      <TouchableOpacity onPress={onMenuPress} className="p-[3px]">
        <Image
          source={menu}
          style={{ width: 18, height: 18, resizeMode: 'contain' }}
          className="m-[5px]"
        />
      </TouchableOpacity>

      {/* Logo */}
      <Image
        source={LOGO}
        style={{ width: 100, height: 40, resizeMode: 'contain' }}
        className="mx-[10px]"
      />

      {/* Icon bên phải */}
      <Block className="flex-row items-center">
        {/* Định vị */}
        <TouchableOpacity className="p-[3px]">
          <Image
            source={diachi}
            style={{ width: 18, height: 18, resizeMode: 'contain' }}
            className="m-[5px]"
          />
        </TouchableOpacity>

        {/* Hóa đơn */}
        <TouchableOpacity onPress={onInvoicePress} className="p-[3px]">
          <MaterialCommunityIcons
            name="receipt"
            size={20}
            color="#333"
            style={{ margin: 5 }}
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
