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
import {Button} from '@rneui/themed';
import Snackbar from 'react-native-snackbar';
const {height, width} = Dimensions.get('screen');

const DoctorSignup = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState('Male');
  const [specialization, setSpecialization] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [experience, setExperience] = useState('');
  const [consultationFee, setConsultationFee] = useState('');

  const nextButtonHandler = () => {
    if (
      !firstName ||
      !lastName ||
      !gender ||
      !specialization ||
      !qualifications ||
      !experience ||
      !consultationFee
    ) {
      Snackbar.show({
        text: 'All fields required!',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });
    } else {
      navigation.navigate('DoctorSignup2', {
        firstName,
        lastName,
        gender,
        specialization,
        qualifications,
        experience,
        consultationFee,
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
        <Text style={styles.heading}>Doctor Signup</Text>
      </View>
      <View
        style={{
          marginVertical: SPACING.space_10,
          marginHorizontal: SPACING.space_20,
        }}>
        <TextInput
          style={styles.input}
          placeholder="First Name"
          placeholderTextColor={COLORS.Black}
          value={firstName}
          onChangeText={txt => setFirstName(txt)}
          maxLength={30}
        />
        <TextInput
          style={styles.input}
          placeholder="Last Name"
          placeholderTextColor={COLORS.Black}
          value={lastName}
          onChangeText={txt => setLastName(txt)}
          maxLength={30}
        />
        <View style={styles.buttonsContainer}>
          <Button
            title="Male"
            onPress={() => setGender('Male')}
            titleStyle={{
              color: gender == 'Male' ? COLORS.White : COLORS.Primary,
            }}
            buttonStyle={{
              backgroundColor:
                gender == 'Male' ? COLORS.Primary : COLORS.Secondary,
              paddingHorizontal: SPACING.space_20,
            }}
            containerStyle={styles.buttonContainer}
          />
          <Button
            title="Female"
            onPress={() => setGender('Female')}
            titleStyle={{
              color: gender == 'Female' ? COLORS.White : COLORS.Primary,
            }}
            buttonStyle={{
              backgroundColor:
                gender == 'Female' ? COLORS.Primary : COLORS.Secondary,
              paddingHorizontal: SPACING.space_20,
            }}
            containerStyle={styles.buttonContainer}
          />
          <Button
            title="Other"
            onPress={() => setGender('Other')}
            titleStyle={{
              color: gender == 'Other' ? COLORS.White : COLORS.Primary,
            }}
            buttonStyle={{
              backgroundColor:
                gender == 'Other' ? COLORS.Primary : COLORS.Secondary,
              paddingHorizontal: SPACING.space_20,
            }}
            containerStyle={styles.buttonContainer}
          />
        </View>
        <TextInput
          style={styles.input}
          placeholder="Specialization"
          placeholderTextColor={COLORS.Black}
          value={specialization}
          onChangeText={txt => setSpecialization(txt)}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Qualifications"
          value={qualifications}
          onChangeText={txt => setQualifications(txt)}
          placeholderTextColor={COLORS.Black}
          maxLength={20}
        />
        <TextInput
          style={styles.input}
          placeholder="Experience"
          value={experience}
          onChangeText={txt => setExperience(txt)}
          placeholderTextColor={COLORS.Black}
          maxLength={2}
          keyboardType="numeric"
        />
        <TextInput
          style={styles.input}
          placeholder="Consultation Fee"
          value={consultationFee}
          onChangeText={txt => setConsultationFee(txt)}
          placeholderTextColor={COLORS.Black}
          maxLength={4}
          keyboardType="numeric"
        />
        <TouchableOpacity style={styles.button} onPress={nextButtonHandler}>
          <Text
            style={{
              fontFamily: FONTFAMILY.poppins_semibold,
              fontSize: FONTSIZE.size_16,
              color: COLORS.White,
            }}>
            NEXT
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
  buttonsContainer: {
    flexDirection: 'row',
    marginHorizontal: SPACING.space_20,
    marginTop: SPACING.space_20,
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: SPACING.space_20,
  },
  buttonContainer: {
    borderRadius: BORDERRADIUS.radius_4,
    borderColor: COLORS.Primary,
    borderWidth: 0.5,
  },
});
export default DoctorSignup;
