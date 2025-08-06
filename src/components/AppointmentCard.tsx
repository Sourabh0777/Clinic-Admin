import React, {useState} from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {Button, Icon} from '@rneui/themed';
import {ParamListBase, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {API} from '../api';

interface AppointmentCardParams {
  appointment: any;
  refreshData: any;
}

const AppointmentCard = ({appointment, refreshData}: AppointmentCardParams) => {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const [modalVisible, setModalVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Get appointment status
  const status = appointment.status || 'pending';

  // Format date and time for display
  const formattedDate = new Date(appointment.appointmentDate);
  const formattedTime = appointment.appointmentTime || '00:00';

  // Get background colors based on status
  const getGradientColors = () => {
    switch (status) {
      case 'confirmed':
        return [COLORS.Green, '#134e4a'];
      case 'cancelled':
        return ['#991b1b', COLORS.Red];
      default: // pending
        return [COLORS.Primary, COLORS.Secondary];
    }
  };

  // Get status badge color
  const getStatusColor = () => {
    switch (status) {
      case 'confirmed':
        return COLORS.Green;
      case 'completed':
        return COLORS.Green;
      case 'cancelled':
        return COLORS.Red;
      default: // pending
        return '#f59e0b'; // Amber color for pending
    }
  };

  // Accept appointment handler
  const onAcceptHandler = async () => {
    navigation.navigate('PatientOPD', {appointment});
  };

  // Reject appointment handler
  const onRejectHandler = async () => {
    // Validate that a reason was provided
    if (!cancelReason.trim()) {
      setErrorMessage('Please provide a reason for cancellation');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    const params = {
      status: 'cancelled',
      cancelReason: cancelReason.trim(),
    };

    try {
      const cookie = await AsyncStorage.getItem('cookie');
      await API.put(`/appointment/update/${appointment._id}`, params, {
        headers: {
          Cookie: JSON.parse(cookie || '{}'),
        },
      });
      setModalVisible(false);
      setCancelReason('');
      refreshData();
    } catch (error) {
      console.error('Error rejecting appointment:', error);
      setErrorMessage('Failed to cancel appointment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  //Reschedule Appointment Handler
  const onRescheduleHandler = async () => {
    navigation.navigate('RescheduleAppointment', {appointment});
  };

  // Toggle expanded view
  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  return (
    <LinearGradient
      colors={getGradientColors()}
      start={{x: 0, y: 0}}
      end={{x: 1, y: 1}}
      style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.idContainer}>
          <Icon
            name="calendar-check-o"
            type="font-awesome"
            color={COLORS.White}
            size={16}
            containerStyle={styles.idIcon}
          />
          <Text style={styles.idText}>
            {appointment.appointmentId || 'ID not available'}
          </Text>
        </View>
        <View style={[styles.statusBadge, {backgroundColor: getStatusColor()}]}>
          <Text style={styles.statusText}>{status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.patientInfo}>
          <Icon
            name="user"
            type="font-awesome"
            color={COLORS.White}
            size={24}
            containerStyle={styles.patientIcon}
          />
          <View style={styles.patientDetails}>
            <Text style={styles.name}>
              {appointment.user?.firstName || ''}{' '}
              {appointment.user?.lastName || ''}
            </Text>
            <Text style={styles.details}>
              {appointment.user?.age || 'N/A'} years •{' '}
              {appointment.user?.gender || 'N/A'}
            </Text>
          </View>
        </View>

        <View style={styles.appointmentTimeContainer}>
          <View style={styles.timeItem}>
            <Icon
              name="calendar"
              type="font-awesome"
              color={COLORS.White}
              size={16}
              containerStyle={styles.timeIcon}
            />
            <Text style={styles.timeText}>
              {formattedDate.toLocaleDateString('en-GB', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>

          <View style={styles.timeItem}>
            <Icon
              name="clock-o"
              type="font-awesome"
              color={COLORS.White}
              size={16}
              containerStyle={styles.timeIcon}
            />
            <Text style={styles.timeText}>{formattedTime}</Text>
          </View>
        </View>

        {expanded && (
          <View style={styles.expandedContent}>
            <View style={styles.contactItem}>
              <Icon
                name="phone"
                type="font-awesome"
                color={COLORS.White}
                size={16}
                containerStyle={styles.contactIcon}
              />
              <Text style={styles.contactText}>
                {appointment.user?.mobileNumber || 'No contact number'}
              </Text>
            </View>

            {appointment.reason && (
              <View style={styles.reasonContainer}>
                <Text style={styles.reasonLabel}>Reason for visit:</Text>
                <Text style={styles.reasonText}>{appointment.reason}</Text>
              </View>
            )}

            {appointment.notes && (
              <View style={styles.notesContainer}>
                <Text style={styles.notesLabel}>Notes:</Text>
                <Text style={styles.notesText}>{appointment.notes}</Text>
              </View>
            )}
          </View>
        )}

        <TouchableOpacity style={styles.expandButton} onPress={toggleExpanded}>
          <Text style={styles.expandButtonText}>
            {expanded ? 'Show Less' : 'Show More'}
          </Text>
          <Icon
            name={expanded ? 'chevron-up' : 'chevron-down'}
            type="font-awesome"
            color={COLORS.White}
            size={14}
          />
        </TouchableOpacity>

        {status === 'pending' && (
          <View style={styles.buttonContainer}>
            <Button
              title="Accept"
              buttonStyle={styles.acceptButton}
              containerStyle={styles.button}
              onPress={onAcceptHandler}
              icon={{
                name: 'check',
                type: 'font-awesome',
                color: COLORS.White,
                size: 16,
              }}
              iconPosition="left"
              titleStyle={styles.buttonTitle}
            />
            <Button
              title="Reject"
              buttonStyle={styles.rejectButton}
              containerStyle={styles.button}
              onPress={() => setModalVisible(true)}
              icon={{
                name: 'times',
                type: 'font-awesome',
                color: COLORS.White,
                size: 16,
              }}
              iconPosition="left"
              titleStyle={styles.buttonTitle}
            />
          </View>
        )}

        {status === 'confirmed' && (
          <View style={styles.confirmedButtonContainer}>
            <Button
              title="Start Consultation"
              buttonStyle={styles.consultButton}
              containerStyle={styles.fullButton}
              onPress={() => navigation.navigate('PatientOPD', {appointment})}
              icon={{
                name: 'stethoscope',
                type: 'font-awesome',
                color: COLORS.White,
                size: 16,
              }}
              iconPosition="left"
              titleStyle={styles.buttonTitle}
            />
          </View>
        )}

        {status === 'cancelled' && (
          <View style={styles.cancelledContainer}>
            <Text style={styles.cancelledText}>
              This appointment has been cancelled
            </Text>
            <Button
              title="Reschedule"
              buttonStyle={styles.rescheduleButton}
              containerStyle={styles.fullButton}
              onPress={onRescheduleHandler}
              icon={{
                name: 'refresh',
                type: 'font-awesome',
                color: COLORS.White,
                size: 16,
              }}
              iconPosition="left"
              titleStyle={styles.buttonTitle}
            />
          </View>
        )}
      </View>

      {/* Rejection Confirmation Modal */}
      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Icon
              name="exclamation-triangle"
              type="font-awesome"
              color={COLORS.Red}
              size={36}
              containerStyle={styles.modalIcon}
            />
            <Text style={styles.modalTitle}>Cancel Appointment</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to cancel this appointment? Please provide a
              reason for cancellation.
            </Text>

            <TextInput
              style={styles.reasonInput}
              placeholder="Reason for cancellation"
              placeholderTextColor="#666"
              value={cancelReason}
              onChangeText={setCancelReason}
              multiline={true}
              numberOfLines={3}
            />

            {errorMessage ? (
              <Text style={styles.errorMessage}>{errorMessage}</Text>
            ) : null}

            <View style={styles.modalButtonsContainer}>
              <Button
                title="Yes, Cancel"
                onPress={onRejectHandler}
                containerStyle={styles.modalButton}
                loading={isSubmitting}
                disabled={isSubmitting}
                buttonStyle={{
                  backgroundColor: COLORS.Red,
                  paddingVertical: SPACING.space_10,
                }}
              />
              <Button
                title="No, Keep"
                onPress={() => {
                  setModalVisible(false);
                  setCancelReason('');
                  setErrorMessage('');
                }}
                containerStyle={styles.modalButton}
                disabled={isSubmitting}
                buttonStyle={{
                  backgroundColor: COLORS.Green,
                  paddingVertical: SPACING.space_10,
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDERRADIUS.radius_15,
    marginBottom: SPACING.space_20,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: COLORS.Black,
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.space_16,
    paddingVertical: SPACING.space_10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  idContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  idIcon: {
    marginRight: SPACING.space_8,
  },
  idText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
  },
  statusBadge: {
    paddingHorizontal: SPACING.space_12,
    paddingVertical: SPACING.space_4,
    borderRadius: BORDERRADIUS.radius_20,
  },
  statusText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_12,
    color: COLORS.White,
  },
  cardContent: {
    padding: SPACING.space_16,
  },
  patientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.space_16,
  },
  patientIcon: {
    marginRight: SPACING.space_16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: SPACING.space_10,
    borderRadius: BORDERRADIUS.radius_25,
  },
  patientDetails: {
    flex: 1,
  },
  name: {
    fontFamily: FONTFAMILY.poppins_bold,
    fontSize: FONTSIZE.size_18,
    color: COLORS.White,
  },
  details: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
    opacity: 0.9,
  },
  appointmentTimeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.space_16,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: BORDERRADIUS.radius_8,
    padding: SPACING.space_12,
  },
  timeItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeIcon: {
    marginRight: SPACING.space_8,
  },
  timeText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
  },
  expandedContent: {
    marginTop: SPACING.space_10,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: BORDERRADIUS.radius_8,
    padding: SPACING.space_12,
    marginBottom: SPACING.space_16,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.space_8,
  },
  contactIcon: {
    marginRight: SPACING.space_8,
  },
  contactText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
  },
  reasonContainer: {
    marginTop: SPACING.space_8,
  },
  reasonLabel: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
    marginBottom: SPACING.space_4,
  },
  reasonText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
    opacity: 0.9,
  },
  notesContainer: {
    marginTop: SPACING.space_8,
  },
  notesLabel: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
    marginBottom: SPACING.space_4,
  },
  notesText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
    opacity: 0.9,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.space_16,
  },
  expandButtonText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
    marginRight: SPACING.space_8,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    marginHorizontal: SPACING.space_8,
  },
  acceptButton: {
    backgroundColor: COLORS.Green,
    borderRadius: BORDERRADIUS.radius_8,
    paddingVertical: SPACING.space_12,
  },
  rejectButton: {
    backgroundColor: COLORS.Red,
    borderRadius: BORDERRADIUS.radius_8,
    paddingVertical: SPACING.space_12,
  },
  buttonTitle: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    marginLeft: SPACING.space_8,
  },
  confirmedButtonContainer: {
    marginTop: SPACING.space_8,
  },
  consultButton: {
    backgroundColor: '#047857', // Darker green
    borderRadius: BORDERRADIUS.radius_8,
    paddingVertical: SPACING.space_12,
  },
  fullButton: {
    width: '100%',
  },
  cancelledContainer: {
    alignItems: 'center',
  },
  cancelledText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
    opacity: 0.8,
    marginBottom: SPACING.space_10,
  },
  rescheduleButton: {
    backgroundColor: '#6366f1', // Indigo color
    borderRadius: BORDERRADIUS.radius_8,
    paddingVertical: SPACING.space_12,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalContent: {
    backgroundColor: COLORS.White,
    padding: SPACING.space_24,
    borderRadius: BORDERRADIUS.radius_15,
    width: '85%',
    alignItems: 'center',
  },
  modalIcon: {
    marginBottom: SPACING.space_16,
  },
  modalTitle: {
    fontSize: FONTSIZE.size_20,
    fontFamily: FONTFAMILY.poppins_semibold,
    marginBottom: SPACING.space_12,
    color: COLORS.Black,
  },
  modalMessage: {
    fontSize: FONTSIZE.size_16,
    fontFamily: FONTFAMILY.poppins_regular,
    marginBottom: SPACING.space_20,
    textAlign: 'center',
    color: COLORS.Black,
  },
  reasonInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: BORDERRADIUS.radius_8,
    padding: SPACING.space_12,
    marginBottom: SPACING.space_16,
    color: COLORS.Black,
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_16,
    textAlignVertical: 'top',
    minHeight: 80,
  },
  errorMessage: {
    color: COLORS.Red,
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    marginBottom: SPACING.space_12,
    textAlign: 'center',
  },
  modalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  modalButton: {
    width: '45%',
    borderRadius: BORDERRADIUS.radius_8,
  },
  completeRescheduleButton: {
    backgroundColor: '#4f46e5', // Indigo color
    borderRadius: BORDERRADIUS.radius_8,
    paddingVertical: SPACING.space_12,
  },
  datePickerContainer: {
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: BORDERRADIUS.radius_8,
    padding: SPACING.space_12,
    marginBottom: SPACING.space_16,
  },
  datePickerLabel: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
    marginBottom: SPACING.space_8,
  },
  notesInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: BORDERRADIUS.radius_8,
    padding: SPACING.space_12,
    marginBottom: SPACING.space_16,
    color: COLORS.Black,
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_16,
    textAlignVertical: 'top',
    minHeight: 100,
  },
});

export default AppointmentCard;
