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

const DEVICE_HEIGHT = Dimensions.get('window').height;
const MODAL_ANIM_DURATION = 300;
const MODAL_BACKDROP_OPACITY = 0.4;

interface ModalBoxProps extends ModalProps {
  isVisible: boolean;
  setIsVisible: (isVisible: boolean) => void;
  position?: 'bottom' | 'center';
  onBackdropPress?: () => void;
  backdropStyle?: ViewStyle;
  containerStyle?: ViewStyle;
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
      Animated.timing(animatedValue, {
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
        duration: MODAL_ANIM_DURATION,
        toValue: 0,
      }).start(() => {
        setModalShow(false);
      });
    }
  }, [animatedValue, isVisible, setIsVisible]);

  const backdropAnimatedStyle = {
    opacity: animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [0, MODAL_BACKDROP_OPACITY],
    }),
  };

  const contentAnimatedStyle =
    position === 'center'
      ? {
          transform: [
            {
              scale: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 1],
              }),
            },
          ],
        }
      : {
          transform: [
            {
              translateY: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [DEVICE_HEIGHT, 0],
                extrapolate: 'clamp',
              }),
            },
          ],
        };

  return (
    <ReactNativeModal
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={() => (hideModal ? setModalShow(true) : setModalShow(false))}
      {...rest}
      visible={modalShow}>
      <TouchableWithoutFeedback onPress={onBackdropPress}>
        <Animated.View
          style={[StyleSheet.flatten(backdropStyle), backdropAnimatedStyle]}
          className={clsx(styles.backdrop, styles.deviceSize)}
        />
      </TouchableWithoutFeedback>
      {true && (
        <Animated.View
          style={[contentAnimatedStyle, StyleSheet.flatten(containerStyle)]}
          className={clsx('flex-1', position === 'center' ? 'justify-center px-4' : 'justify-end')}
          pointerEvents="box-none">
          {children}
        </Animated.View>
      )}
    </ReactNativeModal>
  );
};

const styles = {
  backdrop: 'absolute insets-0 bg-black opacity-0',
  deviceSize: 'w-screen h-screen',
};
