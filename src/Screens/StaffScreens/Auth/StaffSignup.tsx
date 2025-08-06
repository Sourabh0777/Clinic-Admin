import React, {useState} from 'react';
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
  Modal,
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
import {ParamListBase, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Snackbar from 'react-native-snackbar';
import {useDispatch} from 'react-redux';
import {staffSignup} from '../../../redux/actions/auth/authSlice';
import {AppDispatch} from '../../../redux/store';

const {height, width} = Dimensions.get('screen');

const STAFF_ROLES = [
  'Nurse',
  'Receptionist',
  'Lab Technician',
  'Support Staff',
];

const StaffSignup = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const dispatch = useDispatch<AppDispatch>();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState('');
  const [password, setPassword] = useState('');

  const [isRoleModalVisible, setIsRoleModalVisible] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [firstNameError, setFirstNameError] = useState(false);
  const [lastNameError, setLastNameError] = useState(false);
  const [roleError, setRoleError] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleEmailChange = (text: string) => {
    setEmail(text);
    setEmailError(!emailRegex.test(text));
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    setPasswordError(text.length < 8);
  };

  const validateForm = () => {
    const errors = {
      firstName: !firstName.trim(),
      lastName: !lastName.trim(),
      email: !emailRegex.test(email),
      password: password.length < 8,
      role: !role.trim(),
    };

    setFirstNameError(errors.firstName);
    setLastNameError(errors.lastName);
    setEmailError(errors.email);
    setPasswordError(errors.password);
    setRoleError(errors.role);

    return !Object.values(errors).some(error => error);
  };

  const signupHandler = async () => {
    if (!validateForm()) return;

    try {
      const params = {
        firstName,
        lastName,
        emailAddress: email,
        password,
        role,
        phoneNumber: mobileNumber,
        address,
      };

      await dispatch(staffSignup(params));

      Snackbar.show({
        text: 'Staff registered successfully. Please login',
        textColor: COLORS.White,
        backgroundColor: COLORS.Green,
        duration: Snackbar.LENGTH_SHORT,
      });

      navigation.navigate('StaffLogin');
    } catch (error) {
      console.error(error);
      Snackbar.show({
        text: 'Something went wrong. Try again!',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });
    }
  };

  const RoleSelectionModal = () => (
    <Modal
      transparent={true}
      visible={isRoleModalVisible}
      animationType="slide"
      onRequestClose={() => setIsRoleModalVisible(false)}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Select Your Role</Text>
          {STAFF_ROLES.map(staffRole => (
            <TouchableOpacity
              key={staffRole}
              style={styles.modalOption}
              onPress={() => {
                setRole(staffRole);
                setIsRoleModalVisible(false);
              }}>
              <Text style={styles.modalOptionText}>{staffRole}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.modalCancelButton}
            onPress={() => setIsRoleModalVisible(false)}>
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <ScrollView
      style={styles.container}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.scrollViewContent}>
      <StatusBar backgroundColor={COLORS.Primary} barStyle="light-content" />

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
        <Text style={styles.heading}>Staff Registration</Text>

        <View style={styles.nameContainer}>
          <View style={styles.halfInputContainer}>
            <TextInput
              style={[styles.input, firstNameError && styles.errorInput]}
              placeholder="First Name"
              placeholderTextColor={COLORS.Grey}
              value={firstName}
              onChangeText={setFirstName}
            />
            {firstNameError && (
              <Text style={styles.errorText}>First name is required</Text>
            )}
          </View>
          <View style={styles.halfInputContainer}>
            <TextInput
              style={[styles.input, lastNameError && styles.errorInput]}
              placeholder="Last Name"
              placeholderTextColor={COLORS.Grey}
              value={lastName}
              onChangeText={setLastName}
            />
            {lastNameError && (
              <Text style={styles.errorText}>Last name is required</Text>
            )}
          </View>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Mobile Number"
          placeholderTextColor={COLORS.Grey}
          value={mobileNumber}
          onChangeText={setMobileNumber}
          maxLength={10}
          keyboardType="numeric"
        />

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
          <Text style={styles.errorText}>Enter a valid email address</Text>
        )}

        <TextInput
          style={styles.input}
          placeholder="Address"
          placeholderTextColor={COLORS.Grey}
          value={address}
          onChangeText={setAddress}
        />

        <TouchableOpacity
          style={[
            styles.input,
            styles.dropdownInput,
            roleError && styles.errorInput,
          ]}
          onPress={() => setIsRoleModalVisible(true)}>
          <Text style={role ? styles.inputText : styles.placeholderText}>
            {role || 'Select Role'}
          </Text>
          <MaterialCommunityIcons
            name="menu-down"
            size={FONTSIZE.size_24}
            color={COLORS.Black}
          />
        </TouchableOpacity>
        {roleError && <Text style={styles.errorText}>Role is required</Text>}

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

        <TouchableOpacity style={styles.registerButton} onPress={signupHandler}>
          <Text style={styles.registerButtonText}>REGISTER</Text>
        </TouchableOpacity>
      </View>

      <RoleSelectionModal />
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
  headerContainer: {
    backgroundColor: COLORS.Primary,
    height: height * 0.25,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  headerImage: {
    width: '100%',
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
  nameContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInputContainer: {
    width: '48%',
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
  dropdownInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inputText: {
    color: COLORS.Black,
  },
  placeholderText: {
    color: COLORS.Grey,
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
  registerButton: {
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
  registerButtonText: {
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_16,
    color: COLORS.White,
  },
  // Modal Styles (mostly unchanged)
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width * 0.8,
    backgroundColor: COLORS.White,
    borderRadius: BORDERRADIUS.radius_10,
    padding: SPACING.space_20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: FONTSIZE.size_18,
    fontFamily: FONTFAMILY.poppins_semibold,
    marginBottom: SPACING.space_20,
    textAlign: 'center',
    color: COLORS.Black,
  },
  modalOption: {
    paddingVertical: SPACING.space_15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.LightGrey,
  },
  modalOptionText: {
    fontSize: FONTSIZE.size_16,
    textAlign: 'center',
    color: COLORS.Black,
  },
  modalCancelButton: {
    marginTop: SPACING.space_20,
    padding: SPACING.space_10,
  },
  modalCancelText: {
    color: COLORS.Red,
    textAlign: 'center',
    fontFamily: FONTFAMILY.poppins_semibold,
  },
});

export default StaffSignup;
