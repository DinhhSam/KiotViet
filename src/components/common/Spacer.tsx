import { spacing, Spacing } from '@themes';
import { memo } from 'react';
import { View } from 'react-native';

export const Spacer = memo(({ size = 'xvi' }: { size: Spacing }) => {
  return <View style={{ margin: spacing[size] / 2 }} />;
});
