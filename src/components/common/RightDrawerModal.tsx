import React from 'react';
import { StyleSheet, Dimensions } from 'react-native';

import { Modal } from '@components';
import { RightDrawerContent } from './RightDrawerContent'; 
import { metrics } from '@themes';

const { width: screenWidth } = Dimensions.get('window');
const DRAWER_WIDTH_PERCENT = 0.7; 

interface RightDrawerModalProps {
  isVisible: boolean;
  onClose: () => void;
  onMenuItemPress: (type: string) => void; 
  username?: string; 
}

export const RightDrawerModal = ({
  isVisible,
  onClose,
  onMenuItemPress, 
  username,
}: RightDrawerModalProps) => {
  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose} 
      position="right"
      containerStyle={styles.modalContainer} 
      setIsVisible={(visible) => { if (!visible) onClose(); }}
    >
      <RightDrawerContent
        onClose={onClose}
        onMenuItemPress={onMenuItemPress}
        username={username}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    width: metrics.WIDTH * DRAWER_WIDTH_PERCENT,
    height: '100%', 
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 10,
  },
});