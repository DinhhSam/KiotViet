import { Block } from '@components/base/Block';
import { Ripple } from '@components/base/Ripple';
import { FontType, Text } from '@components/base/Text';
import { spacing } from '@themes';
import clsx from 'clsx';
import { ReactNode } from 'react';
import { ActivityIndicator } from 'react-native';

interface ButtonProps {
  mode?: 'contained' | 'outlined';
  onTap?: () => void;
  title?: string;
  disabled?: boolean;
  disabledEffect?: boolean;
  loading?: boolean;
  buttonClassName?: string;
  textClassName?: string;
  textType?: keyof typeof FontType;
  children?: ReactNode;
}

export const Button = ({
  onTap,
  mode = 'contained',
  title = 'Confirm',
  disabled,
  disabledEffect,
  loading,
  buttonClassName,
  textClassName,
  textType = 'medium16',
  children,
}: ButtonProps) => {
  const _styles = {
    buttonStyle: mode === 'contained' ? styles.containedStyle : styles.outlinedStyle,
    textStyle: mode === 'contained' ? styles.containedTextStyle : styles.outlinedTextStyle,
    activityIndicatorStyle: mode === 'contained' ? 'text-white' : 'text-blue-500',
  };

  return (
    <Ripple
      onTap={onTap}
      className={clsx(_styles.buttonStyle, buttonClassName)}
      disabledEffect={disabledEffect}
      disabled={disabled || loading}>
      {children || (
        <Block className="flex-row items-center justify-center gap-3">
          <Text type={textType} className={clsx(_styles.textStyle, textClassName)}>
            {title}
          </Text>
          {loading && (
            <ActivityIndicator size={spacing.xx} className={_styles.activityIndicatorStyle} />
          )}
        </Block>
      )}
    </Ripple>
  );
};

const styles = {
  containedStyle: 'rounded-lg bg-blue-500 items-center justify-center min-h-11 p-1 w-full',
  outlinedStyle: 'rounded-lg border border-blue-500 items-center justify-center min-h-11  w-full',
  containedTextStyle: 'text-white',
  outlinedTextStyle: 'text-blue-500',
};
