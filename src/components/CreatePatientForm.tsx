import {
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
} from 'react-native';
import React, {useState} from 'react';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {Button} from '@rneui/themed';
import {useAppDispatch, useAppSelector} from '../redux/hooks';
import {createUser} from '../redux/actions/doctor/doctorSlice';
import Snackbar from 'react-native-snackbar';

const CreatePatientForm = () => {
  //Form States
  const [firstName, setFirstName] = useState<string>('');
  const [lastName, setLastName] = useState<string>('');
  const [gender, setGender] = useState<string>('Male');
  const [phoneNo, setPhoneNo] = useState<string>('');
  const [age, setAge] = useState<string>('1');
  //Date State
  const [date, setDate] = useState<Date>(new Date());
  const [isDatePickerVisible, setDatePickerVisibility] =
    useState<boolean>(false);
  const dispatch = useAppDispatch();
  const {isLoading, isError, isSuccess} = useAppSelector(state => state.doctor);

  //DateModalPicker Functions
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };
  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };
  const handleConfirmDate = (selectedDate: Date) => {
    hideDatePicker();
    setDate(selectedDate);
    const calculatedAge = today.getFullYear() - selectedDate.getFullYear();
    if (calculatedAge == 0) {
      setAge('1');
    } else {
      setAge(calculatedAge.toString());
    }
  };

  //Form Submit Handler
  const formSubmitHandler = () => {
    const params = {
      firstName,
      lastName,
      gender,
      mobileNumber: phoneNo,
      age,
    };
    if (firstName.length > 1 && gender.length > 2 && phoneNo.length > 9) {
      dispatch(createUser(params));
    } else {
      Snackbar.show({
        text: 'Fill all required fields.',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });
    }
  };

  return (
    <>
      <TextInput
        placeholder="First Name"
        style={styles.inputStyle}
        placeholderTextColor={COLORS.Primary}
        value={firstName}
        onChangeText={(txt: string) => setFirstName(txt)}
        maxLength={30}
      />

      <TextInput
        placeholder="Last Name"
        style={styles.inputStyle}
        placeholderTextColor={COLORS.Primary}
        value={lastName}
        onChangeText={(txt: string) => setLastName(txt)}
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
        placeholder="Phone Number"
        style={styles.inputStyle}
        placeholderTextColor={COLORS.Primary}
        value={phoneNo}
        onChangeText={(txt: string) => setPhoneNo(txt)}
        keyboardType="phone-pad"
        maxLength={11}
      />
      <Text
        style={{
          fontFamily: FONTFAMILY.poppins_medium,
          color: COLORS.Black,
          fontSize: FONTSIZE.size_16,
          marginHorizontal: SPACING.space_20,
          marginTop: SPACING.space_20,
        }}>
        Select Date of Birth:
      </Text>
      <TouchableOpacity
        onPress={showDatePicker}
        style={[styles.inputStyle, {paddingVertical: SPACING.space_15}]}>
        <Text
          style={{
            color: COLORS.Primary,
            fontSize: FONTSIZE.size_14,
          }}>
          {date.toDateString()}
        </Text>
      </TouchableOpacity>

      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="date"
        onConfirm={handleConfirmDate}
        onCancel={hideDatePicker}
        maximumDate={today}
      />
      <Text
        style={{
          fontFamily: FONTFAMILY.poppins_medium,
          color: COLORS.Black,
          fontSize: FONTSIZE.size_16,
          marginHorizontal: SPACING.space_20,
          marginTop: SPACING.space_20,
        }}>
        Enter Age (in years):
      </Text>
      <TextInput
        placeholder="Age"
        style={styles.inputStyle}
        placeholderTextColor={COLORS.Primary}
        value={age}
        onChangeText={(txt: string) => setAge(txt)}
        keyboardType="numeric"
        maxLength={3}
      />
      <Button
        title="Create Patient"
        onPress={formSubmitHandler}
        loading={isLoading}
        disabled={isLoading}
        titleStyle={{fontSize: FONTSIZE.size_18, color: COLORS.White}}
        containerStyle={{marginHorizontal: 20, marginTop: SPACING.space_10}}
        buttonStyle={[styles.buttonStyle, {backgroundColor: COLORS.Primary}]}
      />
    </>
  );
};

const styles = StyleSheet.create({
  inputStyle: {
    borderWidth: 1,
    borderColor: COLORS.Primary,
    borderRadius: BORDERRADIUS.radius_4,
    marginHorizontal: SPACING.space_20,
    paddingHorizontal: SPACING.space_20,
    paddingVertical: SPACING.space_10,
    marginTop: SPACING.space_10,
    color: COLORS.Primary,
  },
  buttonStyle: {
    borderRadius: BORDERRADIUS.radius_4,
    paddingHorizontal: SPACING.space_20,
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
  errorText: {
    color: COLORS.Red,
    marginBottom: SPACING.space_10,
  },
});

export default CreatePatientForm;
