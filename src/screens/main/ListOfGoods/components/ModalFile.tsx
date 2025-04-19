import React from 'react';
import { Modal, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Block, Text } from '@components';

const ExportModal = ({
  exportModalVisible,
  setExportModalVisible,
  fileName,
  setFileName,
  handleExportWithFileName,
}: any) => {
  console.log('ExportModal rendered, visible:', exportModalVisible);

  return (
    <Modal
      visible={exportModalVisible}
      transparent
      animationType="fade"
      onRequestClose={() => setExportModalVisible(false)}>
      <Block className="flex-1 items-center justify-center bg-black/50">
        <Block className="w-11/12 max-w-[360px] rounded-3xl bg-white p-6 shadow-2xl">
          <Text type="bold14" className="mb-5 text-center text-2xl font-bold text-gray-800">
            Nhập tên file
          </Text>

          <TextInput
            className="mb-6 rounded-xl border border-gray-300 bg-gray-100 px-4 py-3 text-base text-gray-800"
            placeholder="Tên file (.xlxs)"
            placeholderTextColor="#9ca3af"
            value={fileName}
            onChangeText={setFileName}
            autoCapitalize="none"
            autoFocus
            returnKeyType="done"
          />

          <Block className="flex-row space-x-4">
            <TouchableOpacity
              activeOpacity={0.8}
              className="flex-1 items-center justify-center rounded-xl border border-gray-300 bg-gray-100 px-5 py-3"
              onPress={() => setExportModalVisible(false)}>
              <Text type="bold14" className="text-base font-semibold text-gray-700">
                Hủy
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              className="flex-1 items-center justify-center rounded-xl bg-green-500 px-5 py-3"
              onPress={() => {
                console.log('Export button in modal clicked, fileName:', fileName);
                if (fileName.trim() === '') {
                  Alert.alert('Lỗi', 'Tên file không được để trống');
                  return;
                }
                handleExportWithFileName(fileName);
                setExportModalVisible(false);
              }}>
              <Text type="bold14" className="text-base font-semibold text-white">
                Xuất file
              </Text>
            </TouchableOpacity>
          </Block>
        </Block>
      </Block>
    </Modal>
  );
};

export default ExportModal;
