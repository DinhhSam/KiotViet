import {
  ScrollView,
  TouchableOpacity,
  ViewStyle,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { imgaquanly, imgbanhang, imgBackground, LOGO, vietNam } from '@config/images';
import { Block, Text, TextField, Image, Container, CheckBox } from '@components';
import { useAppDispatch } from '@hooks';
import { setLoginStatus, setAuthData } from '@reduxs';
import { signIn, getCurrentUser } from 'firebase/service/authService';
import { ErrorCode } from 'firebase/exceptions/errorCode';
import React, { useState } from 'react';
import { AuthToken } from 'firebase/types/authUser';
import { useNavigation } from '@react-navigation/native';
import { request } from 'react-native-permissions';
import { requestReplaceRoute } from '@services/NavigationService';

export const LoginScreen = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const [currentScreen, setCurrentScreen] = useState<'login' | 'forgot' | 'reset'>('login');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async (mode: 'manager' | 'seller') => {
    setErrorMessage('');

    if (!username || !password) {
      setErrorMessage('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu');
      return;
    }

    try {
      const result = await signIn(username, password);

      if (typeof result !== 'string') {
        switch (result.code) {
          case ErrorCode.USER_NOT_FOUND_BY_USERNAME:
            setErrorMessage('Tài khoản không tồn tại');
            break;
          case ErrorCode.PASSWORD_INVALID:
            setErrorMessage('Mật khẩu không đúng');
            break;
          default:
            setErrorMessage('Đăng nhập thất bại, vui lòng thử lại');
            break;
        }
        return;
      }

      const currentUser = await getCurrentUser();
      if (currentUser) {
        const mockToken: AuthToken = { accessToken: `mock-token-${username}-${Date.now()}` };
        dispatch(
          setAuthData({
            user: {
              fullName: currentUser.fullName || '',
              username: currentUser.username || '',
              phone: currentUser.phone || '',
              email: currentUser.email || '',
              address: currentUser.address || '',
              ward: currentUser.ward || '',
              city: currentUser.city || '',
              district: currentUser.district || '',
              role: currentUser.role || '',
              branch: currentUser.branch || '',
              note: currentUser.note || '',
              id: currentUser.id || '',
            },
            token: mockToken,
          })
        );
        dispatch(setLoginStatus(true));
        // console.log('Đăng nhập thành công, dữ liệu user:', currentUser);

        if (mode === 'manager') {
          requestReplaceRoute('ManagerDashboard');
        } else {
          requestReplaceRoute('SellerDashboard');
        }
      } else {
        setErrorMessage('Không thể lấy thông tin người dùng sau khi đăng nhập.');
      }
    } catch (error) {
      // console.error('Lỗi đăng nhập:', error);
      setErrorMessage('Đăng nhập thất bại, thử lại sau.');
    }
  };

  const handleForgotPassword = () => {
    if (!username) {
      setErrorMessage('Vui lòng nhập tên tài khoản');
      return;
    }
    setErrorMessage('');
    setCurrentScreen('reset');
  };

  const handleResetPassword = () => {
    if (!newPassword || !confirmPassword) {
      setErrorMessage('Vui lòng nhập đầy đủ mật khẩu');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không khớp');
      return;
    }
    setErrorMessage('');
    // console.log('Đổi mật khẩu cho:', username);
    setCurrentScreen('login');
  };

  return (
    <Container>
      <ImageBackground source={imgBackground} className="flex-1">
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView
            className="flex-1"
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 } as ViewStyle}
              contentContainerClassName="justify-center items-center p-4"
              keyboardShouldPersistTaps="handled">
              {currentScreen === 'login' && (
                <Block className="w-full max-w-md rounded-2xl bg-white p-6 shadow-md">
                  <Block className="mb-6 items-center">
                    <Image source={LOGO} className="h-12 w-32" resizeMode="contain" />
                  </Block>

                  <Block className="mb-4">
                    <TextField
                      value={username}
                      onChangeText={setUsername}
                      placeholder="Tên đăng nhập"
                      containerClassName="border-b border-gray-300"
                    />
                  </Block>

                  <Block className="mb-4">
                    <TextField
                      value={password}
                      onChangeText={setPassword}
                      placeholder="Mật khẩu"
                      secureTextEntry
                      containerClassName="border-b border-gray-300"
                    />
                  </Block>

                  <Block className="mb-2 flex-row items-center justify-between">
                    <CheckBox
                      value={rememberMe}
                      onValueChange={() => setRememberMe(!rememberMe)}
                      label="Duy trì đăng nhập"
                      labelClassName="text-gray-700 text-[14px]"
                      showLabel={true}
                    />

                    <TouchableOpacity
                      onPress={() => {
                        setErrorMessage('');
                        setCurrentScreen('forgot');
                      }}>
                      <Text type="regular14" className="text-blue-600">
                        Quên mật khẩu?
                      </Text>
                    </TouchableOpacity>
                  </Block>

                  {errorMessage ? (
                    <Text className="mb-2 text-sm text-red-500" type="regular12">
                      {errorMessage}
                    </Text>
                  ) : null}
                
                  <Block className="mt-2 w-full flex-row overflow-hidden rounded-xl">
                      {/* Nút quản lý và nút bán hàng 
                    <Block className="w-1/2">
                      <TouchableOpacity
                        onPress={() => handleLogin('manager')}
                        className="flex-row items-center justify-center rounded-none rounded-l-xl bg-blue-600 py-3">
                        <Image source={imgaquanly} className="mr-2 h-5 w-5" />
                        <Text className="text-base font-bold text-white" type="regular16">
                          Quản lý
                        </Text>
                      </TouchableOpacity>
                    </Block>
                    <Block className="w-1/2">
                      <TouchableOpacity
                        onPress={() => handleLogin('seller')}
                        className="flex-row items-center justify-center rounded-none rounded-r-xl bg-green-500 py-3">
                        <Image source={imgbanhang} className="mr-2 h-5 w-5" />
                        <Text className="text-base font-bold text-white" type="regular16">
                          Bán hàng
                        </Text>
                      </TouchableOpacity>
                    </Block> */}  
                    <Block className="mt-2 w-full flex-row overflow-hidden rounded-xl">
                      <TouchableOpacity
                        onPress={() => handleLogin('manager')}
                        className="flex-row items-center justify-center w-full rounded-xl bg-blue-600 py-3">
                        <Image source={imgaquanly} className="mr-2 h-5 w-5" />
                        <Text className="text-base font-bold text-white" type="regular16">
                          Quản lý
                        </Text>
                      </TouchableOpacity>
                    </Block>
                  </Block>
                </Block>
              )}

              {currentScreen === 'forgot' && (
                <Block className="w-full max-w-md rounded-2xl bg-white p-6 shadow-md">
                  <Block className="mb-6 items-center">
                    <Text className="text-center text-3xl font-bold text-gray-800" type="regular12">
                      Quên mật khẩu
                    </Text>
                  </Block>

                  <Block className="mb-4">
                    <TextField
                      value={username}
                      onChangeText={setUsername}
                      placeholder="Nhập tên tài khoản"
                      containerClassName="border-b border-gray-300"
                    />
                  </Block>

                  {errorMessage ? (
                    <Text className="mb-4 text-sm text-red-500" type="regular12">
                      {errorMessage}
                    </Text>
                  ) : null}

                  <TouchableOpacity
                    onPress={handleForgotPassword}
                    className="mb-4 items-center rounded-xl bg-blue-600 py-3">
                    <Text className="text-base font-bold text-white" type="regular12">
                      Lấy lại mật khẩu
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setCurrentScreen('login')}
                    className="items-center">
                    <Text className="text-blue-600" type="regular12">
                      ← Quay lại đăng nhập
                    </Text>
                  </TouchableOpacity>
                </Block>
              )}

              {currentScreen === 'reset' && (
                <Block className="w-full max-w-md rounded-2xl bg-white p-6 shadow-md">
                  <Block className="mb-6 items-center">
                    <Text className="text-center text-xl font-bold text-gray-700" type="regular12">
                      Đặt lại mật khẩu
                    </Text>
                  </Block>

                  <Block className="mb-4">
                    <TextField
                      value={newPassword}
                      onChangeText={setNewPassword}
                      placeholder="Mật khẩu mới"
                      secureTextEntry
                      containerClassName="border-b border-gray-300"
                    />
                  </Block>

                  <Block className="mb-4">
                    <TextField
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      placeholder="Xác nhận mật khẩu"
                      secureTextEntry
                      containerClassName="border-b border-gray-300"
                    />
                  </Block>

                  {errorMessage ? (
                    <Text className="mb-4 text-sm text-red-500" type="regular12">
                      {errorMessage}
                    </Text>
                  ) : null}

                  <TouchableOpacity
                    onPress={handleResetPassword}
                    className="mb-4 items-center rounded-xl bg-blue-600 py-3">
                    <Text className="text-base font-bold text-white" type="regular12">
                      Xác nhận
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setCurrentScreen('login')}
                    className="items-center">
                    <Text className="text-blue-600" type="regular12">
                      ← Quay lại đăng nhập
                    </Text>
                  </TouchableOpacity>
                </Block>
              )}

              <Block className="mt-6 items-center">
                <Text type="regular14" className="text-white">
                  Hỗ trợ: 1900 6522
                </Text>
                <TouchableOpacity className="mt-2 flex-row items-center">
                  <Image source={vietNam} className="mr-2 h-5 w-5" />
                  <Text className="text-white" type="regular12">
                    Tiếng Việt
                  </Text>
                </TouchableOpacity>
              </Block>
            </ScrollView>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </ImageBackground>
    </Container>
  );
};
