import React from 'react';
import { View, TouchableOpacity, StyleSheet, Image, Text } from 'react-native';
import { 
  menu, 
  LOGO, 
  arrow, 
  vietNam, 
  diachi, 
  mail, 
  use 
} from '../../config/images'; 

interface HeaderProps {
  onMenuPress: () => void; 
  onUserPress?: () => void; 
}

const Header = ({ onMenuPress, onUserPress }: HeaderProps) => {
  return (
    
    <View style={styles.headerOuter}> 
      <View style={styles.headerInner}> 
        {/* Nút 3 gạch để mở menu */}
        <TouchableOpacity onPress={onMenuPress} style={styles.iconContainer}>
          <Image source={menu} style={styles.icon} />
        </TouchableOpacity>

        {/* Logo ở giữa */}
        <Image source={LOGO} style={styles.logo} />

        {/* Các biểu tượng và thông tin phía bên phải */}
        <View style={styles.rightSection}>
          {/* Lựa chọn ngôn ngữ */}
          <TouchableOpacity style={styles.languageContainer}>
            <Image
              source={vietNam}
              style={styles.icon}
            />
            <Text style={styles.languageText}>Tiếng Việt</Text>
            <Image
              source={arrow}
              style={styles.icon}
            />
          </TouchableOpacity>

          {/* Địa điểm */}
          <TouchableOpacity style={styles.iconContainer}>
            <Image source={diachi} style={styles.icon} />
          </TouchableOpacity>

          {/* Email */}
          <TouchableOpacity style={styles.iconContainer}>
            <Image source={mail} style={styles.icon} />
          </TouchableOpacity>

          {/* User */}
          <TouchableOpacity onPress={onUserPress} style={styles.iconContainer}>
            <Image source={use} style={styles.icon} />
          </TouchableOpacity>
        </View>
      </View> 
    </View>
  );
};

const styles = StyleSheet.create({
  
  headerOuter: {
    height: 64, 
    backgroundColor: '#D1D5DB'
  },
 
  headerInner: {
    flex: 1, 
    backgroundColor: '#ffffff', 
    paddingHorizontal: 16,    
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 16, 
    borderBottomRightRadius: 16, 
    overflow: 'hidden', 
  },
  iconContainer: {
    padding: 3,
  },
  icon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
    margin: 5,
  },
  logo: {
    width: 100,  
    height: 40,  
    resizeMode: 'contain',
    marginRight: 10,
    marginLeft: 10,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  languageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,  
  },
  languageText: {
    marginLeft: 5, 
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default Header;