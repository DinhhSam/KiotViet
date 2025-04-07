import ContentLoader, { IContentLoaderProps } from 'react-content-loader/native';
import { Rect } from 'react-native-svg';

interface SkeletonProps {
  width?: number;
  height?: number;
  contentLoaderProps?: IContentLoaderProps;
}

export const Skeleton = ({ width = 120, height = 120, contentLoaderProps }: SkeletonProps) => {
  return (
    <ContentLoader
      speed={2}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      backgroundColor="#f3f3f3"
      foregroundColor="#ecebeb"
      {...contentLoaderProps}>
      <Rect width={width} height={height} rx={16} ry={16} />
    </ContentLoader>
  );
};
