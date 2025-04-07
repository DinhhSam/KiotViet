import { metrics } from '@themes';
import clsx from 'clsx';
import { remapProps } from 'nativewind';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';

export interface TextProps extends RNTextProps {
  type: keyof typeof FontType;
}

const { WIDTH, HEIGHT } = metrics;

const CustomText = ({ type, style, ...rest }: TextProps) => {
  return <RNText {...rest} style={style} className={FontType[type || 'medium14']} />;
};

export const Text = remapProps(CustomText, {
  className: 'style',
});

const FontScale = {
  regular12: WIDTH <= HEIGHT ? 'md:text-sm lg:text-base xl:text-lg' : 'md:text-sm lg:text-base',
  regular14: WIDTH <= HEIGHT ? 'md:text-base lg:text-lg xl:text-xl' : 'md:text-base lg:text-lg',
  regular16: WIDTH <= HEIGHT ? 'md:text-lg lg:text-xl xl:text-2xl' : 'md:text-lg lg:text-xl',
  regular18: WIDTH <= HEIGHT ? 'md:text-xl lg:text-2xl xl:text-3xl' : 'md:text-lg lg:text-xl',
  regular20: WIDTH <= HEIGHT ? 'md:text-2xl lg:text-3xl xl:text-4xl' : 'md:text-lg lg:text-xl',
  regular24: WIDTH <= HEIGHT ? 'md:text-3xl lg:text-4xl xl:text-5xl' : 'md:text-xl lg:text-2xl',
  regular28: WIDTH <= HEIGHT ? 'md:text-4xl lg:text-5xl xl:text-6xl' : 'md:text-2xl lg:text-3xl',
  regular32: WIDTH <= HEIGHT ? 'md:text-5xl lg:text-6xl xl:text-6xl' : 'md:text-3xl lg:text-4xl',

  medium12: WIDTH <= HEIGHT ? 'md:text-sm lg:text-base xl:text-lg' : 'md:text-sm lg:text-base',
  medium14: WIDTH <= HEIGHT ? 'md:text-base lg:text-lg xl:text-xl' : 'md:text-base lg:text-lg',
  medium16: WIDTH <= HEIGHT ? 'md:text-lg lg:text-xl xl:text-2xl' : 'md:text-lg lg:text-xl',
  medium18: WIDTH <= HEIGHT ? 'md:text-xl lg:text-2xl xl:text-3xl' : 'md:text-lg lg:text-xl',
  medium20: WIDTH <= HEIGHT ? 'md:text-2xl lg:text-3xl xl:text-4xl' : 'md:text-lg lg:text-xl',
  medium24: WIDTH <= HEIGHT ? 'md:text-3xl lg:text-4xl xl:text-5xl' : 'md:text-xl lg:text-2xl',
  medium28: WIDTH <= HEIGHT ? 'md:text-4xl lg:text-5xl xl:text-6xl' : 'md:text-2xl lg:text-3xl',
  medium32: WIDTH <= HEIGHT ? 'md:text-5xl lg:text-6xl xl:text-6xl' : 'md:text-3xl lg:text-4xl',

  semiBold12: WIDTH <= HEIGHT ? 'md:text-sm lg:text-base xl:text-lg' : 'md:text-sm lg:text-base',
  semiBold14: WIDTH <= HEIGHT ? 'md:text-base lg:text-lg xl:text-xl' : 'md:text-base lg:text-lg',
  semiBold16: WIDTH <= HEIGHT ? 'md:text-lg lg:text-xl xl:text-2xl' : 'md:text-lg lg:text-xl',
  semiBold18: WIDTH <= HEIGHT ? 'md:text-xl lg:text-2xl xl:text-3xl' : 'md:text-lg lg:text-xl',
  semiBold20: WIDTH <= HEIGHT ? 'md:text-2xl lg:text-3xl xl:text-4xl' : 'md:text-lg lg:text-xl',
  semiBold24: WIDTH <= HEIGHT ? 'md:text-3xl lg:text-4xl xl:text-5xl' : 'md:text-xl lg:text-2xl',
  semiBold28: WIDTH <= HEIGHT ? 'md:text-4xl lg:text-5xl xl:text-6xl' : 'md:text-2xl lg:text-3xl',
  semiBold32: WIDTH <= HEIGHT ? 'md:text-5xl lg:text-6xl xl:text-6xl' : 'md:text-3xl lg:text-4xl',

  bold12: WIDTH <= HEIGHT ? 'md:text-sm lg:text-base xl:text-lg' : 'md:text-sm lg:text-base',
  bold14: WIDTH <= HEIGHT ? 'md:text-base lg:text-lg xl:text-xl' : 'md:text-base lg:text-lg',
  bold16: WIDTH <= HEIGHT ? 'md:text-lg lg:text-xl xl:text-2xl' : 'md:text-lg lg:text-xl',
  bold18: WIDTH <= HEIGHT ? 'md:text-xl lg:text-2xl xl:text-3xl' : 'md:text-lg lg:text-xl',
  bold20: WIDTH <= HEIGHT ? 'md:text-2xl lg:text-3xl xl:text-4xl' : 'md:text-lg lg:text-xl',
  bold24: WIDTH <= HEIGHT ? 'md:text-3xl lg:text-4xl xl:text-5xl' : 'md:text-xl lg:text-2xl',
  bold28: WIDTH <= HEIGHT ? 'md:text-4xl lg:text-5xl xl:text-6xl' : 'md:text-2xl lg:text-3xl',
  bold32: WIDTH <= HEIGHT ? 'md:text-5xl lg:text-6xl xl:text-6xl' : 'md:text-3xl lg:text-4xl',
};

export const FontType = {
  regular12: clsx('font-inter_regular text-xs', FontScale.regular12),
  regular14: clsx('font-inter_regular text-sm', FontScale.regular14),
  regular16: clsx('font-inter_regular text-base', FontScale.regular16),
  regular18: clsx('font-inter_regular text-lg', FontScale.regular18),
  regular20: clsx('font-inter_regular text-xl', FontScale.regular20),
  regular24: clsx('font-inter_regular text-2xl', FontScale.regular24),
  regular28: clsx('font-inter_regular text-3xl', FontScale.regular28),
  regular32: clsx('font-inter_regular text-4xl', FontScale.regular32),

  medium12: clsx('font-inter_medium text-xs', FontScale.medium12),
  medium14: clsx('font-inter_medium text-sm', FontScale.medium14),
  medium16: clsx('font-inter_medium text-base', FontScale.medium16),
  medium18: clsx('font-inter_medium text-lg', FontScale.medium18),
  medium20: clsx('font-inter_medium text-xl', FontScale.medium20),
  medium24: clsx('font-inter_medium text-2xl', FontScale.medium24), 
  medium28: clsx('font-inter_medium text-3xl', FontScale.medium28),
  medium32: clsx('font-inter_medium text-4xl', FontScale.medium32),

  semiBold12: clsx('font-inter_semibold text-xs', FontScale.semiBold12),  
  semiBold14: clsx('font-inter_semibold text-sm', FontScale.semiBold14),
  semiBold16: clsx('font-inter_semibold text-base', FontScale.semiBold16),
  semiBold18: clsx('font-inter_semibold text-lg', FontScale.semiBold18),
  semiBold20: clsx('font-inter_semibold text-xl', FontScale.semiBold20),
  semiBold24: clsx('font-inter_semibold text-2xl', FontScale.semiBold24),
  semiBold28: clsx('font-inter_semibold text-3xl', FontScale.semiBold28),
  semiBold32: clsx('font-inter_semibold text-4xl', FontScale.semiBold32),

  bold12: clsx('font-inter_bold text-xs', FontScale.bold12),
  bold14: clsx('font-inter_bold text-sm', FontScale.bold14),
  bold16: clsx('font-inter_bold text-base', FontScale.bold16),
  bold18: clsx('font-inter_bold text-lg', FontScale.bold18),
  bold20: clsx('font-inter_bold text-xl', FontScale.bold20),
  bold24: clsx('font-inter_bold text-2xl', FontScale.bold24),
  bold28: clsx('font-inter_bold text-3xl', FontScale.bold28),
  bold32: clsx('font-inter_bold text-4xl', FontScale.bold32),
};