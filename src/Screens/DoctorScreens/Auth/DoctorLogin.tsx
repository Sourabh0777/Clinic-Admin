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
} from 'react-native';
import React, {useState} from 'react';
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
import {doctorLogin} from '../../../redux/actions/auth/authSlice';
import Snackbar from 'react-native-snackbar';
const {height, width} = Dimensions.get('screen');

const DoctorLogin = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const dispatch = useAppDispatch();
  const {isLoading} = useAppSelector(state => state.auth);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (emailRegex.test(text)) {
      setEmailError(false);
    } else {
      setEmailError(true);
    }
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (text.length >= 8) {
      setPasswordError(false);
    } else {
      setPasswordError(true);
    }
  };

  const handleLogin = async () => {
    const params = {
      email: email,
      password: password,
    };
    await dispatch(doctorLogin(params));
  };

  return (
    <ScrollView style={styles.container}>
      <StatusBar backgroundColor={COLORS.Primary} barStyle="light-content" />
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.Primary} />
        </View>
      )}
      <View
        style={{
          backgroundColor: COLORS.Primary,
          height: height * 0.4,
          alignItems: 'center',
        }}>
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
          style={{
            width: width * 0.7,
            height: '100%',
            resizeMode: 'cover',
          }}
        />
      </View>
      <View
        style={{
          marginTop: SPACING.space_10,
          marginHorizontal: SPACING.space_20,
        }}>
        <Text style={styles.heading}>Doctor Login</Text>
      </View>
      <View
        style={{
          marginVertical: SPACING.space_10,
          marginHorizontal: SPACING.space_20,
        }}>
        <TextInput
          style={styles.input}
          placeholder="E-mail Address"
          textContentType="emailAddress"
          placeholderTextColor={COLORS.Primary}
          value={email}
          onChangeText={handleEmailChange}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {emailError ? (
          <Text style={styles.error}>Enter valid email address</Text>
        ) : null}
        <TextInput
          style={styles.input}
          placeholder="Password"
          textContentType="password"
          value={password}
          onChangeText={handlePasswordChange}
          secureTextEntry
          placeholderTextColor={COLORS.Primary}
          maxLength={20}
        />
        {passwordError ? (
          <Text style={styles.error}>
            Password must be at least 8 characters long
          </Text>
        ) : null}
        <TouchableOpacity
          disabled={isLoading || emailError || passwordError}
          style={styles.button}
          onPress={handleLogin}>
          <Text
            style={{
              fontFamily: FONTFAMILY.poppins_semibold,
              fontSize: FONTSIZE.size_16,
              color: COLORS.White,
            }}>
            LOGIN
          </Text>
        </TouchableOpacity>
        <View
          style={{
            marginTop: SPACING.space_15,
            alignSelf: 'center',
            alignItems: 'center',
            flexDirection: 'row',
          }}>
          <Text
            style={{
              color: COLORS.Black,
              fontSize: FONTSIZE.size_14,
              fontFamily: FONTFAMILY.poppins_medium,
            }}>
            Don't have an account,{' '}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('DoctorSignup')}>
            <Text
              style={{
                color: COLORS.Primary,
                fontSize: FONTSIZE.size_14,
                fontFamily: FONTFAMILY.poppins_medium,
              }}>
              Sign Up
            </Text>
          </TouchableOpacity>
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
  loadingContainer: {
    position: 'absolute',
    zIndex: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    width: '100%',
  },
  heading: {
    fontSize: FONTSIZE.size_24,
    color: COLORS.Black,
    fontFamily: FONTFAMILY.poppins_semibold,
  },
  input: {
    marginTop: SPACING.space_10,
    borderColor: COLORS.Primary,
    borderWidth: 1,
    borderRadius: BORDERRADIUS.radius_4,
    paddingHorizontal: SPACING.space_20,
    color: COLORS.Black,
  },
  button: {
    marginTop: SPACING.space_10,
    backgroundColor: COLORS.Primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDERRADIUS.radius_4,
  },

  error: {
    color: COLORS.Red,
  },
  backButton: {
    backgroundColor: COLORS.White,
    height: 50,
    width: 50,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 10,
    left: 20,
    borderRadius: 25,
  },
});

export default DoctorLogin;
