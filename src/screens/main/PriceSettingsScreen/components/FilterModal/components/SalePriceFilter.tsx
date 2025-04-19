// // src/screens/main/PriceSettingsScreen/components/FilterModal/components/SalePriceFilter.tsx
// import React, { useState, useEffect } from 'react';
// import { TouchableOpacity, StyleSheet, TextInput, ViewStyle } from 'react-native';
// import { Block, Text } from '@components';
// import { AntDesign, Ionicons } from '@expo/vector-icons'; // Dùng cho mũi tên và tick
// import { colors } from '@themes';

// // Kiểu cho toán tử so sánh
// type ComparisonOperator = '<' | '<=' | '=' | '>' | '>=' | null; // null khi chọn '--'

// // Kiểu cho mục tiêu so sánh
// type ComparisonTarget = 'fixedValue' | 'costPrice' | 'lastImportPrice' | null; // null khi chọn '-- Giá so sánh --'

// // Định nghĩa cấu trúc filter cho giá bán
// export interface SalePriceFilterState {
//     operator: ComparisonOperator;
//     target: ComparisonTarget;
//     value: number | null; // Giá trị cố định nếu target là 'fixedValue'
// }

// // Props cho component
// export interface SalePriceFilterProps {
//     currentFilter: SalePriceFilterState; // Filter hiện tại từ modal cha
//     onFilterChange: (newFilter: SalePriceFilterState) => void; // Callback khi filter thay đổi
//     containerStyle?: ViewStyle;
// }

// // Các tùy chọn cho dropdown
// const operatorOptions: { label: string; value: ComparisonOperator }[] = [
//     { label: '--', value: null },
//     { label: '<', value: '<' },
//     { label: '<=', value: '<=' },
//     { label: '=', value: '=' },
//     { label: '>', value: '>' },
//     { label: '>=', value: '>=' },
// ];

// const targetOptions: { label: string; value: ComparisonTarget }[] = [
//     { label: '-- Giá so sánh --', value: 'fixedValue' }, // Giá trị cố định
//     { label: 'Giá vốn', value: 'costPrice' },
//     { label: 'Giá nhập lần cuối', value: 'lastImportPrice' },
// ];


// export const SalePriceFilter = ({
//     currentFilter,
//     onFilterChange,
//     containerStyle,
// }: SalePriceFilterProps) => {
//     // State nội bộ để quản lý việc hiển thị dropdown
//     const [isOperatorDropdownVisible, setIsOperatorDropdownVisible] = useState(false);
//     const [isTargetDropdownVisible, setIsTargetDropdownVisible] = useState(false);
//     const [isFixedValueInputFocused, setIsFixedValueInputFocused] = useState(false);

//     // Lấy giá trị từ prop để hiển thị và cập nhật
//     const { operator, target, value } = currentFilter;

//     // Hàm cập nhật state trong modal cha
//     const updateFilter = (changes: Partial<SalePriceFilterState>) => {
//         onFilterChange({ ...currentFilter, ...changes });
//     };

//     // Xử lý chọn toán tử
//     const handleOperatorSelect = (selectedOperator: ComparisonOperator) => {
//         updateFilter({ operator: selectedOperator });
//         setIsOperatorDropdownVisible(false);
//         // Nếu chọn '--' thì cũng reset target và value
//         if (selectedOperator === null) {
//             updateFilter({ operator: null, target: 'fixedValue', value: null });
//         }
//     };

//     // Xử lý chọn mục tiêu so sánh
//     const handleTargetSelect = (selectedTargetValue: ComparisonTarget) => {
//          const newTarget = selectedTargetValue ?? 'fixedValue'; // Mặc định là fixedValue nếu chọn '--'
//          updateFilter({ target: newTarget, value: newTarget === 'fixedValue' ? value : null }); // Reset value nếu không phải fixed
//          setIsTargetDropdownVisible(false);
//     };

//     // Xử lý thay đổi giá trị cố định
//     const handleFixedValueChange = (text: string) => {
//         const numericValue = text.replace(/[^0-9]/g, ''); // Chỉ cho phép nhập số
//         updateFilter({ value: numericValue ? parseInt(numericValue, 10) : null });
//     };

//     // Tìm label tương ứng để hiển thị
//     const selectedOperatorLabel = operatorOptions.find(opt => opt.value === operator)?.label || '--';
//     const selectedTargetLabel = targetOptions.find(opt => opt.value === target)?.label || '-- Giá so sánh --';

//     return (
//         <Block className="bg-white" style={containerStyle}>
//             {/* Label */}
//             <Block className="px-4 pt-3 pb-1">
//                 <Text type="regular12" className="text-gray-600 mb-1">Giá bán</Text>
//                 <Block style={styles.innerSeparator} />
//             </Block>

//             {/* Hàng chứa 2 dropdown trigger */}
//             <Block className="flex-row items-center px-4 pt-2 pb-1">
//                 {/* Dropdown Toán tử */}
//                 <Block className="flex-1 mr-2 relative">
//                     <TouchableOpacity
//                         style={styles.dropdownTrigger}
//                         onPress={() => setIsOperatorDropdownVisible(!isOperatorDropdownVisible)}
//                     >
//                         <Text type="regular14" className="flex-1">{selectedOperatorLabel}</Text>
//                         <AntDesign name={isOperatorDropdownVisible ? "caretup" : "caretdown"} size={12} color={colors.black + '80'} />
//                     </TouchableOpacity>
//                     {isOperatorDropdownVisible && (
//                         <Block style={[styles.dropdownMenu, styles.operatorDropdown]}>
//                             {operatorOptions.map(opt => (
//                                 <TouchableOpacity
//                                     key={opt.value || 'null-op'}
//                                     style={styles.dropdownItem}
//                                     onPress={() => handleOperatorSelect(opt.value)}
//                                 >
//                                     <Text type="regular14" className={`flex-1 ${operator === opt.value ? 'text-blue-600' : ''}`}>{opt.label}</Text>
//                                     {operator === opt.value && <Ionicons name="checkmark" size={18} color={colors.blue[500]} />}
//                                 </TouchableOpacity>
//                             ))}
//                         </Block>
//                     )}
//                 </Block>

//                 {/* Dropdown Mục tiêu */}
//                 <Block className="flex-1 ml-2 relative">
//                     <TouchableOpacity
//                         style={styles.dropdownTrigger}
//                         onPress={() => setIsTargetDropdownVisible(!isTargetDropdownVisible)}
//                     >
//                         <Text type="regular14" className="flex-1">{selectedTargetLabel}</Text>
//                         <AntDesign name={isTargetDropdownVisible ? "caretup" : "caretdown"} size={12} color={colors.black + '80'} />
//                     </TouchableOpacity>
//                     {isTargetDropdownVisible && (
//                         <Block style={[styles.dropdownMenu, styles.targetDropdown]}>
//                             {targetOptions.map(opt => (
//                                 <TouchableOpacity
//                                     key={opt.value}
//                                     style={styles.dropdownItem}
//                                     onPress={() => handleTargetSelect(opt.value)}
//                                 >
//                                     <Text type="regular14" className={`flex-1 ${target === opt.value ? 'text-blue-600' : ''}`}>{opt.label}</Text>
//                                     {target === opt.value && <Ionicons name="checkmark" size={18} color={colors.blue[500]} />}
//                                 </TouchableOpacity>
//                             ))}
//                         </Block>
//                     )}
//                 </Block>
//             </Block>

//             {/* Ô nhập giá trị cố định (chỉ hiển thị khi target là 'fixedValue') */}
//             {target === 'fixedValue' && operator !== null && ( // Chỉ hiện khi chọn toán tử và target là fixedValue
//                 <Block className="px-4 pt-1 pb-1">
//                     <TextInput
//                         style={[styles.fixedValueInput, isFixedValueInputFocused && styles.textInputFocused]}
//                         placeholder="Nhập giá trị"
//                         placeholderTextColor={colors.black + '60'}
//                         value={value !== null ? String(value) : ''}
//                         onChangeText={handleFixedValueChange}
//                         keyboardType="numeric"
//                         onFocus={() => setIsFixedValueInputFocused(true)}
//                         onBlur={() => setIsFixedValueInputFocused(false)}
//                     />
//                     {/* Đường kẻ dưới ô nhập giá trị */}
//                     <Block style={[styles.innerSeparator, isFixedValueInputFocused && styles.separatorFocused]} />
//                 </Block>
//             )}

//             {/* Đường kẻ cuối cùng */}
//             <Block style={styles.finalSeparator} />
//         </Block>
//     );
// };

// const styles = StyleSheet.create({
//     innerSeparator: {
//         height: 1,
//         backgroundColor: colors.black + '20',
//     },
//     finalSeparator: {
//         height: 1,
//         backgroundColor: colors.black + '20', // Màu giống inner nếu không cần phân biệt
//         marginTop: 10, // Khoảng cách với phần tử trên
//     },
//     separatorFocused: {
//         backgroundColor: '#22c55e', // Màu xanh lá khi input focus
//     },
//     dropdownTrigger: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         height: 40, // Chiều cao cố định cho dễ nhấn
//         // Không cần border ở đây, dựa vào separator bên dưới
//     },
//     dropdownMenu: {
//         position: 'absolute',
//         top: 40, // Ngay dưới trigger
//         backgroundColor: 'white',
//         borderRadius: 4,
//         borderWidth: 1,
//         borderColor: colors.black + '20',
//         shadowColor: '#000', // Shadow cho iOS
//         shadowOffset: { width: 0, height: 2 },
//         shadowOpacity: 0.1,
//         shadowRadius: 4,
//         elevation: 3, // Shadow cho Android
//         zIndex: 2000, // Phải cao hơn các thành phần khác
//     },
//     operatorDropdown: {
//         left: 0, // Căn trái
//         // width: '100%', // Chiếm hết chiều rộng của Block cha
//         minWidth: 80, // Đảm bảo đủ rộng cho các toán tử
//     },
//     targetDropdown: {
//         right: 0, // Căn phải
//         minWidth: 150, // Chiều rộng tối thiểu cho text dài hơn
//     },
//     dropdownItem: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         paddingVertical: 10,
//         paddingHorizontal: 12,
//         borderBottomWidth: 1,
//         borderBottomColor: colors.black + '10',
//     },
//     fixedValueInput: {
//         height: 40,
//         fontSize: 14,
//         color: colors.black,
//         paddingVertical: 0,
//         paddingHorizontal: 0, // Sát với đường kẻ dưới
//     },
//     textInputFocused: {
//         // Style bổ sung khi input focus (nếu cần)
//     },
// });