import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { EyeIcon } from '@components/common/Icons/EyeIcon';
import { EyeOffIcon } from '@components/common/Icons/EyeOffIcon';
import clsx from 'clsx';
import { remapProps } from 'nativewind';
import { ReactNode, useState } from 'react';
import { Pressable, TextInput, TextInputProps, TextProps } from 'react-native';

interface TextFieldProps extends TextInputProps {
  label?: string;
  labelProps?: TextProps;
  error?: string;
  errorProps?: TextProps;
  inputAlignItems?: 'start' | 'center' | 'end';
  rightIcon?: ReactNode;
  onRightIconPress?: () => void;
  leftIcon?: ReactNode;
  onLeftIconPress?: () => void;
  containerClassName?: string;
}

const CustomTextField = ({
  label,
  error,
  labelProps,
  errorProps,
  inputAlignItems = 'center',
  style,
  secureTextEntry,
  rightIcon,
  onRightIconPress,
  leftIcon,
  onLeftIconPress,
  containerClassName,
  ...rest
}: TextFieldProps) => {
  const [isSecureTextEntry, setIsSecureTextEntry] = useState(secureTextEntry);

  const styleWithIcon = `${leftIcon ? 'pl-3' : ''} ${rightIcon ? 'pr-3' : ''}`;

  const renderLabel = () => {
    if (!label) return null;
    return (
      <Text type="medium14" {...labelProps}>
        {label}
      </Text>
    );
  };

  const renderInput = () => {
    return (
      <Block
        className={clsx(
          'flex-row gap-3 rounded-lg border border-gray-300 px-3',
          `items-${inputAlignItems} ${styleWithIcon} ${containerClassName}`
        )}>
        {leftIcon && _renderIcon(false)}

        <TextInput
          className={`${styleWithIcon} flex-1 text-base text-black font-inter_regular min-h-11`}
          style={style}
          {...rest}
          secureTextEntry={isSecureTextEntry}
        />

        {secureTextEntry ? _renderEyeIcon() : rightIcon && _renderIcon(true)}
      </Block>
    );
  };

  const _renderEyeIcon = () => {
    return (
      <Pressable onPress={() => setIsSecureTextEntry(!isSecureTextEntry)}>
        {isSecureTextEntry ? <EyeOffIcon /> : <EyeIcon />}
      </Pressable>
    );
  };

  const _renderIcon = (isRight: boolean) => {
    const [icon, onPressIcon] = isRight
      ? [rightIcon, onRightIconPress]
      : [leftIcon, onLeftIconPress];

    return <Pressable onPress={onPressIcon}>{icon}</Pressable>;
  };
  const renderError = () => {
    if (!error) return null;
    return (
      <Text type="medium14" {...errorProps}>
        {error}
      </Text>
    );
  };

  return (
    <Block className="gap-3">
      {renderLabel()}
      {renderInput()}
      {renderError()}
    </Block>
  );
};

export const TextField = remapProps(CustomTextField, {
  className: 'style',
});
