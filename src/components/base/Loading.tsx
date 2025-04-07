import { LOADING } from '@config';
import { useAppSelector } from '@hooks';
import { getLoadingState } from '@reduxs';
import { spacing } from '@themes';
import LottieView from 'lottie-react-native';
import { View, ViewStyle } from 'react-native';

interface LoadingProps {
  loadingText?: string;
}

export const Loading = (props: LoadingProps) => {
  //   const { loadingText = 'Loading...' } = props;
  const isLoading = useAppSelector(getLoadingState);

  return (
    <>
      {isLoading ? (
        <View className="absolute inset-0 h-screen w-screen items-center justify-center bg-backdrop">
          <View className="flex-col">
            <LottieView source={LOADING} autoPlay loop style={$lottieStyle} />
            {/* <Text style={[BaseStyles.mt12, TextStyles.textLoading]}>
                {t(loadingText)}
              </Text> */}
          </View>
        </View>
      ) : null}
    </>
  );
};

const $lottieStyle: ViewStyle = {
  width: spacing.i120,
  height: spacing.i120,
};
