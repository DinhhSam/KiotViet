import React, { useEffect } from 'react';
import { Alert } from 'react-native';

const FeatureInProgress = () => {
  useEffect(() => {
    Alert.alert(
      'Thông báo', 
      'Tính năng đang phát triển...', 
      [
        {
          text: 'OK', 
          onPress: () => console.log('OK Pressed'),
        },
      ],
      { cancelable: false } 
    );
  }, []);

  return null; 
};

export default FeatureInProgress;
