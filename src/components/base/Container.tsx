import { remapProps } from 'nativewind';
import { SafeAreaView, ViewProps } from 'react-native';

const CustomContainer = ({ style, ...rest }: ViewProps) => {
  return <SafeAreaView className={styles.container} style={style} {...rest} />;
};

export const Container = remapProps(CustomContainer, {
  className: 'style',
});

const styles = {
  container: 'flex flex-1 bg-white',
};
