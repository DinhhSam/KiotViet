import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';

type CustomCheckBoxProps = {
  value: boolean;
  onValueChange: () => void;
};

export const CustomCheckBox: React.FC<CustomCheckBoxProps> = ({ value, onValueChange }) => {
  return (
    <TouchableOpacity onPress={onValueChange} style={styles.checkboxContainer}>
      {value && <Text style={styles.checkmark}>✓</Text>}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  checkboxContainer: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#1E90FF',
    backgroundColor: '#fff',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    color: '#1E90FF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
