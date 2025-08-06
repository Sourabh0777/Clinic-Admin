import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import {Button} from '@rneui/themed';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../../theme/theme';
import {API} from '../../api';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ParamListBase, useNavigation} from '@react-navigation/native';

const RescheduleAppointmentScreen = ({route}: any) => {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();

  const {appointment} = route.params;
  const [newDate, setNewDate] = useState(new Date());
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);

  // Set minimum date to today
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
    setNewDate(selectedDate);
  };

  const handleReschedule = async () => {
    setIsSubmitting(true);

    try {
      const cookie = await AsyncStorage.getItem('cookie');

      // Validate the cookie
      if (!cookie) {
        Alert.alert('Error', 'Session expired. Please login again.');
        setIsSubmitting(false);
        return;
      }

      const response = await API.post(
        `/appointment/reschedule/${appointment._id}`,
        {
          appointmentDate: newDate.toISOString(),
          appointmentNotes: notes,
        },
        {
          headers: {
            Cookie: JSON.parse(cookie || '{}'),
          },
        },
      );

      Alert.alert('Success', 'Appointment rescheduled successfully', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.error('Error rescheduling appointment:', error);
      Alert.alert(
        'Error',
        'Failed to reschedule appointment. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Reschedule Appointment</Text>
        <Text style={styles.subtitle}>
          Appointment ID: {appointment.appointmentId}
        </Text>

        <View style={styles.patientInfoContainer}>
          <Text style={styles.patientName}>
            {appointment.user?.firstName || ''}{' '}
            {appointment.user?.lastName || ''}
          </Text>
          <Text style={styles.patientDetails}>
            {appointment.user?.age || 'N/A'} years •{' '}
            {appointment.user?.gender || 'N/A'}
          </Text>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.datePickerLabel}>Select New Date and Time:</Text>
          <TouchableOpacity
            onPress={showDatePicker}
            style={styles.datePickerButton}>
            <Text style={styles.datePickerButtonText}>
              {newDate.toDateString()}{' '}
              {newDate.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </TouchableOpacity>

          <DateTimePickerModal
            isVisible={isDatePickerVisible}
            mode="datetime"
            onConfirm={handleConfirmDate}
            onCancel={hideDatePicker}
            minimumDate={today}
            date={newDate}
          />
        </View>

        <TextInput
          style={styles.notesInput}
          placeholder="Notes for rescheduling (optional)"
          placeholderTextColor="#666"
          value={notes}
          onChangeText={setNotes}
          multiline={true}
          numberOfLines={4}
        />

        <Button
          title="Reschedule Appointment"
          onPress={handleReschedule}
          loading={isSubmitting}
          disabled={isSubmitting}
          buttonStyle={styles.completeRescheduleButton}
          containerStyle={styles.fullButton}
          titleStyle={styles.buttonTitle}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.White,
  },
  content: {
    padding: SPACING.space_20,
  },
  title: {
    fontFamily: FONTFAMILY.poppins_bold,
    fontSize: FONTSIZE.size_24,
    color: COLORS.Primary,
    marginBottom: SPACING.space_4,
  },
  subtitle: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Grey,
    marginBottom: SPACING.space_20,
  },
  patientInfoContainer: {
    backgroundColor: COLORS.Primary,
    borderRadius: BORDERRADIUS.radius_10,
    padding: SPACING.space_16,
    marginBottom: SPACING.space_20,
  },
  patientName: {
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_18,
    color: COLORS.White,
    marginBottom: SPACING.space_4,
  },
  patientDetails: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
    opacity: 0.9,
  },
  inputContainer: {
    marginVertical: SPACING.space_10,
  },
  datePickerLabel: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_16,
    color: COLORS.Black,
    marginBottom: SPACING.space_8,
  },
  datePickerButton: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: BORDERRADIUS.radius_8,
    padding: SPACING.space_12,
    backgroundColor: COLORS.Secondary,
  },
  datePickerButtonText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_16,
    color: COLORS.Black,
  },
  notesInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: BORDERRADIUS.radius_8,
    padding: SPACING.space_12,
    marginTop: SPACING.space_16,
    marginBottom: SPACING.space_16,
    color: COLORS.Black,
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_16,
    textAlignVertical: 'top',
    minHeight: 100,
  },
  completeRescheduleButton: {
    backgroundColor: COLORS.Primary,
    borderRadius: BORDERRADIUS.radius_8,
    paddingVertical: SPACING.space_12,
  },
  fullButton: {
    width: '100%',
  },
  buttonTitle: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_16,
  },
});

export default RescheduleAppointmentScreen;
