import {
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../../theme/theme';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {Button} from '@rneui/base';
import HeaderWithBackButton from '../../components/HeaderWithBackButton';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {CreatePdf} from '../../Utils/CreatePDF';
import {
  ParamListBase,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Snackbar from 'react-native-snackbar';
import {API} from '../../api';

const BillingScreen = ({route}: any) => {
  const isFocused = useIsFocused();
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const [doctorDetails, setDoctorDetails] = useState<any>();
  const [date, setDate] = useState(new Date());
  const [fee, setFee] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentStatus, setPaymentStatus] = useState('Unpaid');
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Loader state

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
  };

  //FIXME:
  const getAuthData = async () => {
    try {
      const authData = await AsyncStorage.getItem('authData');
      if (authData !== null) {
        setDoctorDetails(JSON.parse(authData));
      } else {
        console.log('No authData found');
      }
    } catch (error) {
      console.error('Failed to load authData', error);
    }
  };

  const createAppointmentHandler = async () => {
    setIsLoading(true); // Show loader

    const params = {
      user: route.params.patient._id,
      doctor: doctorDetails.user?.id,
      appointmentDate: date,
      appointmentType: route.params.appointmentType,
      paymentStatus,
      paymentMethod,
      totalAmount: fee,
    };

    try {
      const cookie = await AsyncStorage.getItem('cookie');
      const response = await API.post(
        '/appointment/createAppointment',
        params,
        {
          headers: {
            Cookie: JSON.parse(cookie || '{}'),
          },
        },
      );

      if (response) {
        Snackbar.show({
          text: 'Appointment created successfully',
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_SHORT,
        });
        await CreatePdf(response.data?.appointment);
        setIsLoading(false); // Hide loader
        navigation.navigate('BottomTab');
      }
    } catch (error) {
      console.log('ERROR AT CREATE APPOINTMENT::', error);
      Snackbar.show({
        text: 'Something went wrong. Please try again.',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });
      setIsLoading(false); // Hide loader
      navigation.navigate('BottomTab');
    }
  };

  useEffect(() => {
    if (isFocused) {
      getAuthData();
    }
    return () => {};
  }, [isFocused]);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.Primary} barStyle="light-content" />
      <HeaderWithBackButton title="Billing & Fees" />
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Date:</Text>
        <TouchableOpacity onPress={showDatePicker} style={styles.input}>
          <Text>{date.toDateString()}</Text>
        </TouchableOpacity>
        <DateTimePickerModal
          isVisible={isDatePickerVisible}
          mode="date"
          onConfirm={handleConfirmDate}
          onCancel={hideDatePicker}
          minimumDate={today}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Fee Amount:</Text>
        <TextInput
          style={styles.textInput}
          keyboardType="numeric"
          inputMode="numeric"
          onChangeText={txt => setFee(Number(txt))}
          placeholder="Enter fee amount"
          maxLength={10}
          value={fee.toString()}
        />
      </View>
      <Text style={[styles.label, {marginHorizontal: SPACING.space_20}]}>
        Payment Method:
      </Text>
      <View style={styles.buttonsContainer}>
        <Button
          title="Cash"
          onPress={() => setPaymentMethod('Cash')}
          titleStyle={{
            color: paymentMethod == 'Cash' ? COLORS.White : COLORS.Primary,
          }}
          buttonStyle={{
            backgroundColor:
              paymentMethod == 'Cash' ? COLORS.Primary : COLORS.Secondary,
            paddingHorizontal: SPACING.space_32,
          }}
          containerStyle={styles.buttonContainer}
        />
        <Button
          title="UPI"
          onPress={() => setPaymentMethod('UPI')}
          titleStyle={{
            color: paymentMethod == 'UPI' ? COLORS.White : COLORS.Primary,
          }}
          buttonStyle={{
            backgroundColor:
              paymentMethod == 'UPI' ? COLORS.Primary : COLORS.Secondary,
            paddingHorizontal: SPACING.space_32,
          }}
          containerStyle={styles.buttonContainer}
        />
        <Button
          title="Card"
          onPress={() => setPaymentMethod('Card')}
          titleStyle={{
            color: paymentMethod == 'Card' ? COLORS.White : COLORS.Primary,
          }}
          buttonStyle={{
            backgroundColor:
              paymentMethod == 'Card' ? COLORS.Primary : COLORS.Secondary,
            paddingHorizontal: SPACING.space_32,
          }}
          containerStyle={styles.buttonContainer}
        />
      </View>
      <Text style={[styles.label, {marginHorizontal: SPACING.space_20}]}>
        Payment Status:
      </Text>
      <View style={styles.buttonsContainer}>
        <Button
          title="Unpaid"
          onPress={() => setPaymentStatus('Unpaid')}
          titleStyle={{
            color: paymentStatus == 'Unpaid' ? COLORS.White : COLORS.Primary,
          }}
          buttonStyle={{
            backgroundColor:
              paymentStatus == 'Unpaid' ? COLORS.Primary : COLORS.Secondary,
            paddingHorizontal: SPACING.space_32,
          }}
          containerStyle={styles.buttonContainer}
        />
        <Button
          title="Paid"
          onPress={() => setPaymentStatus('Paid')}
          titleStyle={{
            color: paymentStatus == 'Paid' ? COLORS.White : COLORS.Primary,
          }}
          buttonStyle={{
            backgroundColor:
              paymentStatus == 'Paid' ? COLORS.Primary : COLORS.Secondary,
            paddingHorizontal: SPACING.space_32,
          }}
          containerStyle={styles.buttonContainer}
        />
      </View>
      <Button
        title="Confirm Appointment"
        onPress={createAppointmentHandler}
        titleStyle={{
          color: COLORS.White,
        }}
        buttonStyle={{
          backgroundColor: COLORS.Primary,
          paddingHorizontal: SPACING.space_20,
        }}
        containerStyle={[
          styles.buttonContainer,
          {marginHorizontal: SPACING.space_20},
        ]}
      />
      {isLoading && ( // Loader
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.Primary} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inputContainer: {
    marginHorizontal: SPACING.space_20,
    marginVertical: SPACING.space_10,
  },
  label: {
    fontSize: FONTSIZE.size_20,
    color: COLORS.Black,
    fontFamily: FONTFAMILY.poppins_medium,
  },
  input: {
    fontSize: FONTSIZE.size_20,
    paddingVertical: SPACING.space_10,
    paddingHorizontal: SPACING.space_20,
    borderWidth: 1,
    borderColor: COLORS.Black,
    borderRadius: BORDERRADIUS.radius_4,
    backgroundColor: COLORS.White,
  },
  textInput: {
    fontSize: FONTSIZE.size_20,
    paddingVertical: SPACING.space_10,
    paddingHorizontal: SPACING.space_20,
    borderWidth: 1,
    borderColor: COLORS.Black,
    borderRadius: BORDERRADIUS.radius_4,
    backgroundColor: COLORS.White,
  },
  buttonStyle: {
    borderRadius: BORDERRADIUS.radius_4,
    paddingHorizontal: SPACING.space_20,
  },
  buttonsContainer: {
    flexDirection: 'row',
    marginHorizontal: SPACING.space_20,
    marginVertical: SPACING.space_20,
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: SPACING.space_20,
  },
  buttonContainer: {
    borderRadius: BORDERRADIUS.radius_4,
    borderColor: COLORS.Primary,
    borderWidth: 0.5,
  },
  loaderContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default BillingScreen;
