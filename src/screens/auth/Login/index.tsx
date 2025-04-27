import { useState } from 'react';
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
import {
  imgaquanly,
  imgbanhang,
  imgBackground,
  LOGO,
  vietNam,
} from '@config/images';
import {
  Block,
  Text,
  TextField,
  Image,
  Container,
  CheckBox,
} from '@components';
import { useAppDispatch } from '@hooks';
import { setLoginStatus } from '@reduxs';
import React from 'react';
import { signIn } from '../../../firebase/service/authService'; 
import { ErrorCode } from 'firebase/exceptions/errorCode';

export const LoginScreen = () => {
  const dispatch = useAppDispatch();
  const [currentScreen, setCurrentScreen] = useState<'login' | 'forgot' | 'reset'>('login');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Hàm đăng nhập với username và password
  const handleLogin = async (mode: 'manager' | 'seller') => {
    setErrorMessage('');
  
    // 👇 Kiểm tra thiếu username hoặc password
    if (!username || !password) {
      setErrorMessage('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu');
      return;
    }
  
    try {
      const result = await signIn(username, password);
  
      // 👇 Nếu trả về lỗi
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
  
      // 👇 Nếu đăng nhập thành công
      dispatch(setLoginStatus(true));
      console.log('Đăng nhập thành công:', result);
    } catch (error) {
      console.error('Lỗi đăng nhập:', error);
      setErrorMessage('Đăng nhập thất bại, thử lại sau.');
    }
  };
  

  // Quên mật khẩu
  const handleForgotPassword = () => {
    if (!username) {
      setErrorMessage('Vui lòng nhập tên tài khoản');
      return;
    }
    setErrorMessage('');
    setCurrentScreen('reset');
  };

  // Đặt lại mật khẩu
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
    console.log('Đổi mật khẩu cho:', username);
    setCurrentScreen('login');
  };

  return (
    <Container>
      <ImageBackground source={imgBackground} className="flex-1">
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView
            className="flex-1"
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 } as ViewStyle}
              contentContainerClassName="justify-center items-center p-4"
              keyboardShouldPersistTaps="handled"
            >
              {currentScreen === 'login' && (
                <Block className="bg-white rounded-2xl w-full max-w-md p-6 shadow-md">
                  <Block className="items-center mb-6">
                    <Image source={LOGO} className="w-32 h-12" resizeMode="contain" />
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

                  <Block className="flex-row justify-between items-center mb-2">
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
                      }}
                    >
                      <Text type="regular14" className="text-blue-600">
                        Quên mật khẩu?
                      </Text>
                    </TouchableOpacity>
                  </Block>

                  {errorMessage ? (
                    <Text className="text-red-500 text-sm mb-2" type="regular12">
                      {errorMessage}
                    </Text>
                  ) : null}

                  <Block className="flex-row mt-2 w-full overflow-hidden rounded-xl">
                    <Block className="w-1/2">
                      <TouchableOpacity
                        onPress={() => handleLogin('manager')}
                        className="bg-blue-600 flex-row items-center justify-center py-3 rounded-none rounded-l-xl"
                      >
                        <Image source={imgaquanly} className="w-5 h-5 mr-2" />
                        <Text className="text-white text-base font-bold" type="regular16">
                          Quản lý
                        </Text>
                      </TouchableOpacity>
                    </Block>
                    <Block className="w-1/2">
                      <TouchableOpacity
                        onPress={() => handleLogin('seller')}
                        className="bg-green-500 flex-row items-center justify-center py-3 rounded-none rounded-r-xl"
                      >
                        <Image source={imgbanhang} className="w-5 h-5 mr-2" />
                        <Text className="text-white text-base font-bold" type="regular16">
                          Bán hàng
                        </Text>
                      </TouchableOpacity>
                    </Block>
                  </Block>
                </Block>
              )}

              {currentScreen === 'forgot' && (
                <Block className="bg-white rounded-2xl w-full max-w-md p-6 shadow-md">
                  <Block className="items-center mb-6">
                    <Text className="text-3xl font-bold text-center text-gray-800" type="regular12">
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
                    <Text className="text-red-500 text-sm mb-4" type="regular12">
                      {errorMessage}
                    </Text>
                  ) : null}

                  <TouchableOpacity
                    onPress={handleForgotPassword}
                    className="bg-blue-600 py-3 rounded-xl items-center mb-4"
                  >
                    <Text className="text-white font-bold text-base" type="regular12">
                      Lấy lại mật khẩu
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setCurrentScreen('login')}
                    className="items-center"
                  >
                    <Text className="text-blue-600" type="regular12">
                      ← Quay lại đăng nhập
                    </Text>
                  </TouchableOpacity>
                </Block>
              )}

              {currentScreen === 'reset' && (
                <Block className="bg-white rounded-2xl w-full max-w-md p-6 shadow-md">
                  <Block className="items-center mb-6">
                    <Text className="text-xl font-bold text-center text-gray-700" type="regular12">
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
                    <Text className="text-red-500 text-sm mb-4" type="regular12">
                      {errorMessage}
                    </Text>
                  ) : null}

                  <TouchableOpacity
                    onPress={handleResetPassword}
                    className="bg-blue-600 py-3 rounded-xl items-center mb-4"
                  >
                    <Text className="text-white font-bold text-base" type="regular12">
                      Xác nhận
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => setCurrentScreen('login')}
                    className="items-center"
                  >
                    <Text className="text-blue-600" type="regular12">
                      ← Quay lại đăng nhập
                    </Text>
                  </TouchableOpacity>
                </Block>
              )}

              {/* Footer */}
              <Block className="mt-6 items-center">
                <Text type="regular14" className="text-white">
                  Hỗ trợ: 1900 6522
                </Text>
                <TouchableOpacity className="flex-row items-center mt-2">
                  <Image source={vietNam} className="w-5 h-5 mr-2" />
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

