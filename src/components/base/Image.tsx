import { PLACEHOLDER } from '@config';
import { Image as ExpoImage, ImageProps } from 'expo-image';
import { cssInterop } from 'nativewind';

cssInterop(ExpoImage, {
  className: 'style',
});

export const Image = ({ style, ...rest }: ImageProps) => {
  return (
    <ExpoImage style={style} placeholder={PLACEHOLDER} placeholderContentFit="cover" {...rest} />
  );
};
