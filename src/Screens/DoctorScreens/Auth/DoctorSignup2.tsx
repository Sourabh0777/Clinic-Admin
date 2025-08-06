import {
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
import {ParamListBase, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {API} from '../../../api';
import Snackbar from 'react-native-snackbar';
const {height, width} = Dimensions.get('screen');

const DoctorSignup2 = ({route}: any) => {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const {
    firstName,
    lastName,
    gender,
    specialization,
    qualifications,
    experience,
    consultationFee,
  } = route.params;

  const [mobileNumber, setMobileNumber] = useState('');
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

  //Doctor Signup Function
  const signupHandler = async () => {
    try {
      const params = {
        firstName,
        lastName,
        gender,
        specialization,
        qualifications,
        experience,
        consultationFee,
        mobileNumber,
        emailAddress: email,
        password,
      };
      const response = await API.post('/doctor/signup', params);
      if (response) {
        Snackbar.show({
          text: 'Doctor registered successfully. Please login',
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_SHORT,
        });
        navigation.navigate('DoctorLogin');
      }
    } catch (error) {
      console.log(error);
      Snackbar.show({
        text: 'Something went wrong. Try again!',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });
    }
  };
  return (
    <ScrollView style={styles.container}>
      <StatusBar backgroundColor={COLORS.Primary} barStyle="light-content" />

      <View
        style={{
          backgroundColor: COLORS.Primary,
          height: height * 0.2,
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
            width: '100%',
            height: '100%',
            resizeMode: 'contain',
          }}
        />
      </View>
      <View
        style={{
          marginTop: SPACING.space_10,
          marginHorizontal: SPACING.space_20,
        }}>
        <Text style={styles.heading}>Doctor Signup (Step 2)</Text>
      </View>
      <View
        style={{
          marginVertical: SPACING.space_10,
          marginHorizontal: SPACING.space_20,
        }}>
        <TextInput
          style={styles.input}
          placeholder="Mobile Number"
          placeholderTextColor={COLORS.Black}
          value={mobileNumber}
          onChangeText={txt => setMobileNumber(txt)}
          maxLength={10}
          keyboardType="numeric"
        />

        <TextInput
          style={styles.input}
          placeholder="E-mail Address"
          textContentType="emailAddress"
          placeholderTextColor={COLORS.Black}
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
          placeholderTextColor={COLORS.Black}
          maxLength={20}
        />
        {passwordError ? (
          <Text style={styles.error}>
            Password must be at least 8 characters long
          </Text>
        ) : null}
        <TouchableOpacity style={styles.button} onPress={signupHandler}>
          <Text
            style={{
              fontFamily: FONTFAMILY.poppins_semibold,
              fontSize: FONTSIZE.size_16,
              color: COLORS.White,
            }}>
            REGISTER
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.White,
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
    zIndex: 9999,
  },
});
export default DoctorSignup2;
