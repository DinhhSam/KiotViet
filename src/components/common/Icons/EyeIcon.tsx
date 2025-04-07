import * as React from 'react';
import Svg, { ClipPath, Defs, G, Path, SvgProps } from 'react-native-svg';

interface CustomSvgProps extends SvgProps {
  width?: number;
  height?: number;
  strokeWidth?: number;
  color?: string;
  fillColor?: string;
}

export const EyeIcon: React.FC<CustomSvgProps> = ({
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
      <Path d="M0.833 10S4.167 3.333 10 3.333 19.167 10 19.167 10 15.833 16.667 10 16.667 0.833 10 0.833 10Z" />
      <Path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
    </G>
    <Defs>
      <ClipPath id="a">
        <Path fill={fillColor} d="M0 0h20v20H0z" />
      </ClipPath>
    </Defs>
  </Svg>
);
