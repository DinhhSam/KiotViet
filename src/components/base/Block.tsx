import { remapProps } from 'nativewind';
import { View, ViewProps } from 'react-native';

const CustomBlock = ({ style, ...rest }: ViewProps) => {
  return <View style={style} {...rest} />;
};

export const Block = remapProps(CustomBlock, {
  className: 'style',
});
