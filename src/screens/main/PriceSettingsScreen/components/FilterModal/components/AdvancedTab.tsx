import React, { useEffect } from 'react';
import { TouchableOpacity } from 'react-native';
import { Block, Text, TextField } from '@components';
import { AntDesign, Ionicons } from '@expo/vector-icons';
import { colors } from '@themes';
import clsx from 'clsx';
import { SearchableDropdown, DropdownItem } from '@components/common/SearchableDropdown';

interface AdvancedTabProps {
  priceCalculationBase: string;
  setPriceCalculationBase: (value: string) => void;
  priceOperator: '+' | '-';
  setPriceOperator: (value: '+' | '-') => void;
  priceModifierValue: string;
  setPriceModifierValue: (value: string) => void;
  priceModifierUnit: 'VND' | '%';
  setPriceModifierUnit: (value: 'VND' | '%') => void;
  isRoundingVisualEnabled: boolean;
  setIsRoundingVisualEnabled: (value: boolean) => void;
  salesScreenSelectionMode: 'allow_other' | 'allow_other_warning' | 'disallow_other';
  setSalesScreenSelectionMode: (value: 'allow_other' | 'allow_other_warning' | 'disallow_other') => void;
}

interface PriceCalculationOption extends DropdownItem {
  id: string;
  name: string;
}

const priceCalculationOptions: PriceCalculationOption[] = [
  { id: 'cost', name: 'Giá vốn' },
  { id: 'importPrice', name: 'Giá nhập cuối' },
  { id: 'general', name: 'Bảng giá chung' },
];

const AdvancedTab = ({
  priceCalculationBase,
  setPriceCalculationBase,
  priceOperator,
  setPriceOperator,
  priceModifierValue,
  setPriceModifierValue,
  priceModifierUnit,
  setPriceModifierUnit,
  isRoundingVisualEnabled,
  setIsRoundingVisualEnabled,
  salesScreenSelectionMode,
  setSalesScreenSelectionMode,
}: AdvancedTabProps) => {
  // Tìm selectedItem dựa trên priceCalculationBase
  const selectedItem: DropdownItem | null = priceCalculationBase
    ? priceCalculationOptions.find(option => option.id === priceCalculationBase) || null
    : null;

  const handleSelectItem = (item: DropdownItem | null) => {
    if (item) {
      setPriceCalculationBase(item.id);
    } else {
      setPriceCalculationBase(''); // Reset nếu không chọn
    }
  };

  // Log để kiểm tra
  useEffect(() => {
    console.log('priceCalculationBase:', priceCalculationBase);
    console.log('selectedItem:', selectedItem);
  }, [priceCalculationBase, selectedItem]);

  return (
    <Block className="px-4 pb-4 pt-2">
      <Block className="mb-5">
        <Text type="bold14" className="text-gray-700 mb-2">
          Giá bán =
        </Text>
        <Block className="flex-row items-center gap-x-2">
          <Block className="flex-1 min-w-[120px]">
            <SearchableDropdown
              placeholder="Chọn bảng giá..."
              data={priceCalculationOptions}
              multiSelect={false}
              selectedItem={selectedItem}
              onSelectItem={handleSelectItem}
              zIndex={10}
              containerClassName="border border-gray-300 rounded-md bg-white h-10"
            />
          </Block>
          <TouchableOpacity
            onPress={() => setPriceOperator('+')}
            className={clsx(
              'p-2 rounded-md border w-10 h-10 items-center justify-center',
              priceOperator === '+' ? 'bg-green-500 border-green-500' : 'bg-gray-100 border-gray-300'
            )}
          >
            <Text
              type="bold16"
              className={clsx(
                priceOperator === '+' ? 'text-white' : 'text-gray-600'
              )}
            >
              +
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setPriceOperator('-')}
            className={clsx(
              'p-2 rounded-md border w-10 h-10 items-center justify-center',
              priceOperator === '-' ? 'bg-green-500 border-green-500' : 'bg-gray-100 border-gray-300'
            )}
          >
            <Text
              type="bold16"
              className={clsx(
                priceOperator === '-' ? 'text-white' : 'text-gray-600'
              )}
            >
              -
            </Text>
          </TouchableOpacity>
        </Block>
        <Block className="flex-row items-center gap-x-2 mt-2">
          <Block className="flex-1">
            <TextField
              value={priceModifierValue}
              onChangeText={setPriceModifierValue}
              keyboardType="numeric"
              placeholder="Nhập giá trị..."
              containerClassName="border-gray-300 h-10"
              className="text-right h-10"
            />
          </Block>
          <TouchableOpacity
            onPress={() => setPriceModifierUnit('VND')}
            className={clsx(
              'px-3 py-2 rounded-md border h-10 items-center justify-center',
              priceModifierUnit === 'VND' ? 'bg-green-500 border-green-500' : 'bg-gray-100 border-gray-300'
            )}
          >
            <Text
              type="bold12"
              className={clsx(
                priceModifierUnit === 'VND' ? 'text-white' : 'text-gray-600'
              )}
            >
              VND
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setPriceModifierUnit('%')}
            className={clsx(
              'px-3 py-2 rounded-md border h-10 items-center justify-center',
              priceModifierUnit === '%' ? 'bg-green-500 border-green-500' : 'bg-gray-100 border-gray-300'
            )}
          >
            <Text
              type="bold12"
              className={clsx(
                priceModifierUnit === '%' ? 'text-white' : 'text-gray-600'
              )}
            >
              %
            </Text>
          </TouchableOpacity>
        </Block>
      </Block>
      <Block className="flex-row items-center mb-5 border-t border-gray-200 pt-4">
        <TouchableOpacity
          onPress={() => setIsRoundingVisualEnabled(!isRoundingVisualEnabled)}
          className="mr-2 border-2 rounded p-1"
          style={{
            width: 20,
            height: 20,
            borderColor: isRoundingVisualEnabled ? colors.blue[500] : colors.gray[400],
            backgroundColor: isRoundingVisualEnabled ? colors.blue[500] : 'white',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isRoundingVisualEnabled && (
            <AntDesign name="check" size={12} color="white" />
          )}
        </TouchableOpacity>
        <Text type="bold12" className="text-gray-600">
          Kết quả tính toán được làm tròn đến hàng ...
        </Text>
        <Text
          type="bold12"
          className={clsx(
            'ml-1',
            isRoundingVisualEnabled ? 'text-gray-800 font-medium' : 'text-gray-400'
          )}
        >
          đồng
        </Text>
        <TouchableOpacity className="ml-2">
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={colors.gray[500]}
          />
        </TouchableOpacity>
      </Block>
      <Block className="border-t border-gray-200 pt-4">
        <Text type="bold14" className="text-gray-700 mb-3">
          Chọn hàng hóa trên màn hình bán hàng
        </Text>
        <Block className="gap-y-3">
          <TouchableOpacity
            className="flex-row items-center"
            onPress={() => setSalesScreenSelectionMode('allow_other')}
          >
            <Ionicons
              name={salesScreenSelectionMode === 'allow_other' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={salesScreenSelectionMode === 'allow_other' ? colors.green[500] : colors.gray[400]}
            />
            <Text type="bold12" className="ml-2 text-gray-800">
              Cho phép chọn hàng hóa khác bảng giá
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center"
            onPress={() => setSalesScreenSelectionMode('allow_other_warning')}
          >
            <Ionicons
              name={salesScreenSelectionMode === 'allow_other_warning' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={salesScreenSelectionMode === 'allow_other_warning' ? colors.green[500] : colors.gray[400]}
            />
            <Text type="bold12" className="ml-2 text-gray-800">
              Cho phép chọn hàng hóa khác bảng giá kèm cảnh báo
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center"
            onPress={() => setSalesScreenSelectionMode('disallow_other')}
          >
            <Ionicons
              name={salesScreenSelectionMode === 'disallow_other' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={salesScreenSelectionMode === 'disallow_other' ? colors.green[500] : colors.gray[400]}
            />
            <Text type="bold12" className="ml-2 text-gray-800">
              Không cho phép chọn hàng hóa khác bảng giá
            </Text>
            <TouchableOpacity className="ml-2">
              <Ionicons
                name="information-circle-outline"
                size={18}
                color={colors.gray[500]}
              />
            </TouchableOpacity>
          </TouchableOpacity>
        </Block>
      </Block>
    </Block>
  );
};

export default AdvancedTab;