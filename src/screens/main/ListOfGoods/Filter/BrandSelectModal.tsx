import React, { useState, useEffect } from 'react';
import { Modal, TouchableOpacity, ScrollView } from 'react-native';
import { Block, Text } from '@components';
import { Ionicons } from '@expo/vector-icons';

const brands = [
  'CÒ',
  'CORTAVA',
  'DÂN NGHIỆP PHÁT',
  'HOAMY',
  'LỘC TRỜI',
  'QUANG NÔNG',
  'VIỆT THẮNG',
  'YUTAKA',
];

const BrandSelectModal = ({
  visible,
  onClose,
  onSelectBrands,
  selectedBrands,
}: {
  visible: boolean;
  onClose: () => void;
  onSelectBrands: (brands: string[]) => void;
  selectedBrands: string[];
}) => {
  const [localSelectedBrands, setLocalSelectedBrands] = useState<string[]>([]);

  useEffect(() => {
    setLocalSelectedBrands(selectedBrands);
  }, [selectedBrands]);

  const toggleBrand = (brand: string) => {
    if (localSelectedBrands.includes(brand)) {
      setLocalSelectedBrands((prev) => prev.filter((b) => b !== brand));
    } else {
      setLocalSelectedBrands((prev) => [...prev, brand]);
    }
  };

  const handleConfirm = () => {
    onSelectBrands(localSelectedBrands); // Gửi data ra ngoài
    onClose(); // Đóng modal
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Block className="flex-1 items-center justify-center bg-black/50">
        <Block className="w-11/12 max-w-[350px] rounded-2xl bg-white p-4">
          <ScrollView>
            {brands.map((brand) => (
              <TouchableOpacity
                key={brand}
                onPress={() => toggleBrand(brand)}
                className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                <Text
                  className={`text-sm ${
                    localSelectedBrands.includes(brand) ? 'font-bold text-black' : 'text-gray-700'
                  }`}>
                  {brand}
                </Text>
                {localSelectedBrands.includes(brand) && (
                  <Ionicons name="checkmark" size={18} color="#3b82f6" />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Nút xác nhận */}
          <TouchableOpacity
            onPress={handleConfirm}
            className="bg-primary mt-4 w-full items-center rounded-lg bg-green-500 py-3">
            <Text className="font-bold text-white">Đồng ý</Text>
          </TouchableOpacity>
        </Block>
      </Block>
    </Modal>
  );
};

export default BrandSelectModal;
