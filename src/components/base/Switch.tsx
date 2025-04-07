import { FontType, Text } from '@components/base/Text';
import { colors } from '@themes';
import clsx from 'clsx';
import { remapProps } from 'nativewind';
import { SwitchProps, Switch as RNSwitch, View } from 'react-native';

interface SProps extends SwitchProps {
  textType?: keyof typeof FontType;
  mode?: 'withText' | 'withoutText';
  label?: string;
}

const CustomSwitch = ({
  label = 'Switch',
  mode = 'withText',
  textType = 'medium14',
  style,
  ...rest
}: SProps) => {
  return (
    <View
      className={clsx(
        mode === 'withText' ? 'w-full flex-row items-center justify-between gap-4' : ''
      )}>
      {mode === 'withText' && (
        <Text className="text-black" type={textType}>
          {label}
        </Text>
      )}
      <RNSwitch
        trackColor={{
          true: colors.primary,
        }}
        style={style}
        {...rest}
      />
    </View>
  );
};

export const Switch = remapProps(CustomSwitch, {
  className: 'style',
});
