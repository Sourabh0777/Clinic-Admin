import React, {useState} from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../../../theme/theme';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, ParamListBase} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../../redux/hooks';
import {staffLogin} from '../../../redux/actions/auth/authSlice';
import Snackbar from 'react-native-snackbar';

const {height, width} = Dimensions.get('screen');

const StaffLogin = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const dispatch = useAppDispatch();
  const {isLoading} = useAppSelector(state => state.auth);

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleEmailChange = (text: string) => {
    setEmail(text);
    setEmailError(!emailRegex.test(text));
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    setPasswordError(text.length < 8);
  };

  const handleLogin = async () => {
    // Validate inputs before login
    if (!emailRegex.test(email) || password.length < 8) {
      setEmailError(!emailRegex.test(email));
      setPasswordError(password.length < 8);
      return;
    }

    try {
      const params = {
        email: email,
        password: password,
      };

      const result = await dispatch(staffLogin(params));

      // Optional: Handle login result
      if (result.payload) {
        Snackbar.show({
          text: 'Login Successful',
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_SHORT,
        });
      }
    } catch (error) {
      Snackbar.show({
        text: 'Login Failed. Please try again.',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });
    }
  };

  return (
    <ScrollView
      style={styles.container}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.scrollViewContent}>
      <StatusBar backgroundColor={COLORS.Primary} barStyle="light-content" />

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.Primary} />
        </View>
      )}

      <View style={styles.headerContainer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={FONTSIZE.size_24}
            color={COLORS.Black}
          />
        </TouchableOpacity>
        <Image
          source={require('../../../assets/images/doctor.png')}
          style={styles.headerImage}
        />
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.heading}>Staff Login</Text>

        <TextInput
          style={[styles.input, emailError && styles.errorInput]}
          placeholder="E-mail Address"
          textContentType="emailAddress"
          placeholderTextColor={COLORS.Grey}
          value={email}
          onChangeText={handleEmailChange}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {emailError && (
          <Text style={styles.errorText}>Enter valid email address</Text>
        )}

        <View style={styles.passwordContainer}>
          <TextInput
            style={[
              styles.input,
              styles.passwordInput,
              passwordError && styles.errorInput,
            ]}
            placeholder="Password"
            textContentType="password"
            value={password}
            onChangeText={handlePasswordChange}
            secureTextEntry={!isPasswordVisible}
            placeholderTextColor={COLORS.Grey}
            maxLength={20}
          />
          <TouchableOpacity
            style={styles.passwordVisibilityIcon}
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}>
            <MaterialCommunityIcons
              name={isPasswordVisible ? 'eye-off' : 'eye'}
              size={FONTSIZE.size_20}
              color={COLORS.Black}
            />
          </TouchableOpacity>
        </View>
        {passwordError && (
          <Text style={styles.errorText}>
            Password must be at least 8 characters long
          </Text>
        )}

        <TouchableOpacity
          style={[
            styles.loginButton,
            (emailError || passwordError) && styles.disabledButton,
          ]}
          onPress={handleLogin}
          disabled={emailError || passwordError}>
          <Text style={styles.loginButtonText}>LOGIN</Text>
        </TouchableOpacity>

        <View style={styles.signupContainer}>
          <Text style={styles.signupText}>
            Don't have an account,{' '}
            <Text
              style={styles.signupLinkText}
              onPress={() => navigation.navigate('StaffSignup')}>
              Sign Up
            </Text>
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.White,
  },
  scrollViewContent: {
    flexGrow: 1,
  },
  loadingContainer: {
    position: 'absolute',
    zIndex: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    width: '100%',
  },
  headerContainer: {
    backgroundColor: COLORS.Primary,
    height: height * 0.4,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  headerImage: {
    width: width * 0.7,
    height: '100%',
    resizeMode: 'contain',
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 40 : 10,
    left: 20,
    backgroundColor: COLORS.White,
    borderRadius: 30,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  formContainer: {
    paddingHorizontal: SPACING.space_20,
    paddingTop: SPACING.space_20,
  },
  heading: {
    fontSize: FONTSIZE.size_24,
    color: COLORS.Black,
    fontFamily: FONTFAMILY.poppins_semibold,
    marginBottom: SPACING.space_20,
    textAlign: 'center',
  },
  input: {
    marginBottom: SPACING.space_10,
    borderColor: COLORS.Primary,
    borderWidth: 1,
    borderRadius: BORDERRADIUS.radius_8,
    paddingHorizontal: SPACING.space_15,
    paddingVertical: SPACING.space_12,
    color: COLORS.Black,
    backgroundColor: COLORS.White,
    shadowColor: COLORS.Primary,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 50,
  },
  passwordVisibilityIcon: {
    position: 'absolute',
    right: 10,
    top: 15,
    zIndex: 1,
  },
  errorInput: {
    borderColor: COLORS.Red,
  },
  errorText: {
    color: COLORS.Red,
    fontSize: FONTSIZE.size_12,
    marginBottom: SPACING.space_10,
  },
  loginButton: {
    marginTop: SPACING.space_20,
    backgroundColor: COLORS.Primary,
    paddingVertical: SPACING.space_15,
    borderRadius: BORDERRADIUS.radius_8,
    alignItems: 'center',
    shadowColor: COLORS.Primary,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  disabledButton: {
    opacity: 0.5,
  },
  loginButtonText: {
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_16,
    color: COLORS.White,
  },
  signupContainer: {
    marginTop: SPACING.space_15,
    alignSelf: 'center',
    alignItems: 'center',
  },
  signupText: {
    color: COLORS.Black,
    fontSize: FONTSIZE.size_14,
    fontFamily: FONTFAMILY.poppins_medium,
  },
  signupLinkText: {
    color: COLORS.Primary,
    fontSize: FONTSIZE.size_14,
    fontFamily: FONTFAMILY.poppins_medium,
  },
});

export default StaffLogin;
