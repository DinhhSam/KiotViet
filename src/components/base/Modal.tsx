import clsx from 'clsx';
import React, { ReactNode, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions, 
  Easing,
  ModalProps,
  Modal as ReactNativeModal,
  StyleSheet,
  TouchableWithoutFeedback,
  ViewStyle,
} from 'react-native';
import { ModalProps as ReactNativeModalProps } from 'react-native';
import { metrics } from '@themes'; 

const { WIDTH, HEIGHT } = metrics;
const MODAL_ANIM_DURATION = 300;
const MODAL_BACKDROP_OPACITY = 0.4;

interface ModalBoxProps extends ModalProps {
  isVisible: boolean;
  setIsVisible?: (isVisible: boolean) => void; 
 
  position?: 'bottom' | 'center' | 'right';
  onBackdropPress?: () => void;
  backdropStyle?: ViewStyle;
  containerStyle?: ViewStyle;
  // em thêm vô đẻ hiện componets Filter 
  hideModal?: boolean;
  children: ReactNode;
}

export const Modal = ({
  isVisible,
  setIsVisible,
  position = 'bottom', 
  onBackdropPress,
  backdropStyle,
  containerStyle,
  children,
  hideModal,
  ...rest
}: ModalBoxProps) => {
  const [modalShow, setModalShow] = useState(false);
  const animatedValue = useRef(new Animated.Value(0)).current;

  // Hàm đóng modal 
  const closeModal = () => {
    if (setIsVisible) {
      setIsVisible(false); 
    } else if (onBackdropPress) {
      onBackdropPress();
    }
  };

  useEffect(() => {
    animatedValue.stopAnimation();
    if (isVisible) {
      setModalShow(true); 
      Animated.timing(animatedValue, {
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true, 
        duration: MODAL_ANIM_DURATION,
        toValue: 1, 
      }).start();
    } else {
      
      if (modalShow) {
        Animated.timing(animatedValue, {
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true, 
          duration: MODAL_ANIM_DURATION,
          toValue: 0, 
        }).start(() => {
          setModalShow(false);
        });
      }
    }
  }, [animatedValue, isVisible, modalShow]);

// antinme làm mờ
  const backdropAnimatedStyle = {
    opacity: animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [0, MODAL_BACKDROP_OPACITY], 
      extrapolate: 'clamp', 
    }),
    
  };

  
  const contentAnimatedStyle = (() => {
    switch (position) {
      case 'center':
        return {
          opacity: animatedValue,
          transform: [
            {
              scale: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [0.9, 1], 
                extrapolate: 'clamp',
              }),
            },
          ],
        };
      case 'right': // xử lý bên phải
        return {
          transform: [
            {
              translateX: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [WIDTH, 0], // Trượt từ phải vào 
                extrapolate: 'clamp',
              }),
            },
          ],
        };
      case 'bottom':
      default: 
        return {
          transform: [
            {
              translateY: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [HEIGHT, 0], 
                extrapolate: 'clamp',
              }),
            },
          ],
        };
    }
  })();

 
   const containerWrapperClassName = clsx(
     'absolute',
     position === 'center' && 'inset-0 justify-center items-center p-4', 
     position === 'bottom' && 'bottom-0 left-0 right-0', 
     position === 'right' && 'top-0 bottom-0 right-0' 
   );


  return (
    
    <ReactNativeModal
      transparent 
      statusBarTranslucent 
      animationType="none" 
      onRequestClose={closeModal}
      {...rest} 
      visible={modalShow} 
    >
     
      <TouchableWithoutFeedback onPress={onBackdropPress || closeModal}>
        <Animated.View
          style={[styles.backdrop, StyleSheet.flatten(backdropStyle), backdropAnimatedStyle]}
        />
      </TouchableWithoutFeedback>
      <Animated.View 
         className={containerWrapperClassName}
         style={[contentAnimatedStyle, StyleSheet.flatten(containerStyle)]}
         pointerEvents="box-none"
       >
         {children}
       </Animated.View>
    </ReactNativeModal>
  );
};
const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0)', 
  },

});