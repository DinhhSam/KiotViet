import React from 'react';
import { StyleSheet, Dimensions } from 'react-native';

import { Modal } from '@components'; 
import { RightDrawerContent } from './RightDrawerContent';
import { metrics } from '@themes';


const DRAWER_WIDTH_PERCENT = 0.7;

//  Interface
interface RightDrawerModalProps {
  isVisible: boolean;
  onClose: () => void;
  username?: string;
}

export const RightDrawerModal = ({
  isVisible,
  onClose,
  username,
}: RightDrawerModalProps) => { 
  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      position="right"
      containerStyle={styles.modalContainer}

    >
      {}
      <RightDrawerContent
        onClose={onClose} 
        username={username}
      />
    </Modal>
  );
};

// --- Styles giữ nguyên ---
const styles = StyleSheet.create({
  modalContainer: {
    width: metrics.WIDTH * DRAWER_WIDTH_PERCENT,
    height: '100%',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 10, // Cho Android
  },
});

// Export default nếu cần thiết cho cách import của bạn
// export default RightDrawerModal;