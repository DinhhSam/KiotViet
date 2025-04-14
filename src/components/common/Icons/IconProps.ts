import { SvgProps } from 'react-native-svg'; // Import kiểu SvgProps từ thư viện SVG

// Định nghĩa interface IconProps
export interface IconProps extends SvgProps { // Kế thừa các props chuẩn của Svg
  color?: string;  // Thuộc tính color (tùy chọn) để đặt màu icon
  size?: number;   // Thuộc tính size (tùy chọn) để đặt kích thước icon
}