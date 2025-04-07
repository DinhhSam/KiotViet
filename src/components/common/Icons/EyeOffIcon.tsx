import * as React from 'react';
import Svg, {ClipPath, Defs, G, Path, SvgProps} from 'react-native-svg';

interface CustomSvgProps extends SvgProps {
  width?: number;
  height?: number;
  strokeWidth?: number;
  color?: string;
  fillColor?: string;
}

export const EyeOffIcon: React.FC<CustomSvgProps> = ({
  width = 20,
  height = 20,
  strokeWidth = 2,
  color = '#667085',
  fillColor = '#fff',
  ...props
}) => (
  <Svg width={width} height={height} viewBox="0 0 20 20" fill="none" {...props}>
    <G
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
      clipPath="url(#a)">
      <Path d="M8.25 3.533a7.6 7.6 0 0 1 1.75-.2c5.833 0 9.167 6.667 9.167 6.667a15.409 15.409 0 0 1-1.8 2.658m-5.6-.891a2.502 2.502 0 0 1-3.597.063 2.5 2.5 0 0 1 .063-3.597m-7.4-7.4 18.334 18.334M14.95 14.95A8.391 8.391 0 0 1 10 16.667C4.167 16.667.833 10 .833 10A15.375 15.375 0 0 1 5.05 5.05l9.9 9.9Z" />
    </G>
    <Defs>
      <ClipPath id="a">
        <Path fill={fillColor} d="M0 0h20v20H0z" />
      </ClipPath>
    </Defs>
  </Svg>
);
