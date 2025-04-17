import clsx from 'clsx';
import React, { ReactNode, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Modal as ReactNativeModal, // Sử dụng Modal gốc của React Native
  StyleSheet,
  TouchableWithoutFeedback,
  ViewStyle,
  StyleProp,
  ModalProps as ReactNativeModalProps, // <<< Đổi tên import để tránh trùng
} from 'react-native';
import { metrics } from '@themes';

const { WIDTH, HEIGHT } = metrics;
const MODAL_ANIM_DURATION = 250; // Giảm nhẹ thời gian animation
const MODAL_BACKDROP_OPACITY = 0.4;

// Sử dụng tên interface rõ ràng hơn
interface CustomModalProps extends ReactNativeModalProps { // <<< Kế thừa từ props gốc
  isVisible: boolean;
  setIsVisible?: (isVisible: boolean) => void;
  containerClassName?: string;
  // <<< THÊM 'top' VÀO UNION TYPE
  position?: 'bottom' | 'center' | 'right' | 'top';
  onBackdropPress?: () => void;
  backdropStyle?: StyleProp<ViewStyle>; // <<< Sử dụng StyleProp
  containerStyle?: StyleProp<ViewStyle>; // <<< Sử dụng StyleProp
  // hideModal?: boolean; // Có thể bỏ nếu không dùng
  children: ReactNode;
}

export const Modal = ({
  isVisible,
  setIsVisible,
  position = 'bottom',
  containerClassName,
  onBackdropPress,
  backdropStyle,
  containerStyle,
  children,
  // hideModal, // Bỏ nếu không dùng
  ...rest // <<< Truyền các props còn lại vào RNModal
}: CustomModalProps) => { // <<< Sử dụng tên interface đã đổi
  const [modalShow, setModalShow] = useState(false);
  const animatedValue = useRef(new Animated.Value(0)).current;

  const closeModal = () => {
    // Đảm bảo hàm này được gọi đúng cách
    if (onBackdropPress) {
        onBackdropPress();
    } else if (setIsVisible) {
      setIsVisible(false);
    }
    // Nếu không có cả hai, modal sẽ không tự đóng khi nhấn backdrop
  };


  useEffect(() => {
    animatedValue.stopAnimation();
    if (isVisible) {
      setModalShow(true);
      Animated.timing(animatedValue, {
        easing: Easing.out(Easing.ease), // Đổi easing để mượt hơn
        useNativeDriver: true,
        duration: MODAL_ANIM_DURATION,
        toValue: 1,
      }).start();
    } else {
      if (modalShow) {
        Animated.timing(animatedValue, {
          easing: Easing.in(Easing.ease), // Đổi easing
          useNativeDriver: true,
          duration: MODAL_ANIM_DURATION,
          toValue: 0,
        }).start(() => {
          setModalShow(false);
        });
      }
    }
  }, [animatedValue, isVisible, modalShow]);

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
          transform: [{ scale: animatedValue.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1], extrapolate: 'clamp'}) }],
        };
      case 'right':
        return {
          transform: [{ translateX: animatedValue.interpolate({ inputRange: [0, 1], outputRange: [WIDTH, 0], extrapolate: 'clamp' }) }],
        };
      // <<< THÊM ANIMATION CHO position="top" >>>
      case 'top':
        return {
          transform: [
            {
              translateY: animatedValue.interpolate({
                inputRange: [0, 1],
                // Animate từ vị trí âm (ví dụ -300 hoặc -chiều_cao_ước_tính) về 0
                outputRange: [-300, 0], // Điều chỉnh giá trị âm nếu cần
                extrapolate: 'clamp',
              }),
            },
          ],
        };
      case 'bottom':
      default:
        return {
          transform: [{ translateY: animatedValue.interpolate({ inputRange: [0, 1], outputRange: [HEIGHT, 0], extrapolate: 'clamp' }) }],
        };
    }
  })();

  // <<< THÊM XỬ LÝ CHO position="top" TRONG CLASSNAME >>>
  const containerWrapperClassName = clsx(
    'absolute z-50', // Đảm bảo nổi lên trên
    position === 'center' && 'inset-0 justify-center items-center p-4',
    position === 'bottom' && 'bottom-0 left-0 right-0',
    position === 'right' && 'top-0 bottom-0 right-0',
    position === 'top' && 'top-0 left-0 right-0' // Định vị container ở trên cùng
  );

  const finalContainerClassName = clsx(containerWrapperClassName, containerClassName);

  return (
    // Truyền {...rest} vào đây
    <ReactNativeModal
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={closeModal} // Sử dụng hàm closeModal đã định nghĩa
      visible={modalShow}
      {...rest} // <<< Đảm bảo truyền các props gốc vào
    >
      <TouchableWithoutFeedback onPress={closeModal}>
        {/* Sử dụng StyleProp cho backdrop */}
        <Animated.View style={[styles.backdrop, backdropStyle, backdropAnimatedStyle]} />
      </TouchableWithoutFeedback>
      <Animated.View
         className={finalContainerClassName}
         // Sử dụng StyleProp cho container
         style={[contentAnimatedStyle, containerStyle]}
         pointerEvents="box-none" // Cho phép chạm xuyên qua vùng trống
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
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Background mờ mặc định
  },
});