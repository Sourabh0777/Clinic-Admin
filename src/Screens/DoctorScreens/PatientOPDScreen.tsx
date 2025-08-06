import {
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Modal,
  ActivityIndicator,
  ScrollView,
  TextInput,
} from 'react-native';
import React, {useState, useCallback} from 'react';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../../theme/theme';
import HeaderWithBackButton from '../../components/HeaderWithBackButton';
import {Button, Card, Icon} from '@rneui/themed';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {API} from '../../api';
import ExpandableItems from '../../components/ExpandableItems';
import UploadFilesComponent from '../../components/UploadFilesComponent';
import UserDetailsSection from '../../components/UserDetailsSection';
import Snackbar from 'react-native-snackbar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ParamListBase,
  useNavigation,
  useFocusEffect,
} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import VitalsCard from '../../components/VitalsCard';
import HistoryTabs from '../../components/HistoryTabs';

const PatientOPDScreen = ({route}: any) => {
  const {user, doctor, prescription} = route.params.appointment;
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const [refresh, setRefresh] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  // Notes section
  const [doctorNotes, setDoctorNotes] = useState('');

  const refreshData = useCallback(() => {
    setRefresh(prev => !prev);
  }, []);

  // Complete Appointment Modal State
  const [modalVisible, setModalVisible] = useState(false);
  // Date State
  const [date, setDate] = useState(new Date());
  const [isDatePickerVisible, setDatePickerVisibility] =
    useState<boolean>(false);

  // Loading indicator for completing appointment
  const [completingAppointment, setCompletingAppointment] = useState(false);

  // DateModalPicker Functions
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

  // Modal Functions
  const handleCompleteAppointment = () => {
    setModalVisible(true);
  };

  const handleUpdateCompleteAppointment = async () => {
    setCompletingAppointment(true);
    const params = {
      nextCheckupDate: date,
      doctorNotes: doctorNotes,
    };
    try {
      const cookie = await AsyncStorage.getItem('cookie');
      const response = await API.put(
        `/doctor/completeAppointment/${route.params.appointment._id}`,
        params,
        {
          headers: {
            Cookie: JSON.parse(cookie || '{}'),
          },
        },
      );

      if (response) {
        await Snackbar.show({
          text: 'Appointment completed successfully.',
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_SHORT,
        });
        setModalVisible(false); // Close the modal after success
      }
      navigation.navigate('BottomTab');
    } catch (error) {
      console.log('ERROR WHILE COMPLETE APPOINTMENT: ', error);
      Snackbar.show({
        text: 'Something went wrong. Try again!',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });
    } finally {
      setCompletingAppointment(false);
    }
  };

  // Simulate data fetching with useEffect
  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        try {
          // Simulate a delay for data fetching
          await new Promise(resolve => setTimeout(resolve, 1000));
          setLoading(false);
        } catch (error) {
          setLoading(false);
        }
      };
      fetchData();
    }, []),
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.Primary} barStyle="light-content" />
      {/* Header */}
      <HeaderWithBackButton title="Patient OPD" />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.Primary} />
        </View>
      ) : (
        <ScrollView
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}>
          <UserDetailsSection
            user={user}
            doctor={doctor}
            prescription={prescription}
            screenType="opdScreen"
          />
          <VitalsCard />
          <HistoryTabs />
          <UploadFilesComponent
            userId={user._id}
            doctorId={doctor._id}
            refreshData={refreshData}
          />
          <ExpandableItems user={user} refresh={refresh} />

          <Card containerStyle={styles.cardContainer}>
            <Card.Title style={styles.cardTitle}>Doctor Notes</Card.Title>
            <Card.Divider />
            <TextInput
              style={styles.notesInput}
              multiline
              numberOfLines={4}
              placeholder="Add your notes here..."
              value={doctorNotes}
              onChangeText={setDoctorNotes}
            />
          </Card>

          <Button
            title="Complete Appointment"
            onPress={handleCompleteAppointment}
            containerStyle={styles.completeButtonContainer}
            buttonStyle={styles.completeButton}
            icon={{
              name: 'check-circle',
              type: 'font-awesome',
              size: 20,
              color: 'white',
            }}
            iconRight
            iconContainerStyle={{marginLeft: 10}}
          />

          <View style={styles.bottomPadding} />
        </ScrollView>
      )}
      {/* Complete Appointment Modal Code Goes Here */}
      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Complete Appointment</Text>
            <Card.Divider />

            <Text style={styles.modalSectionTitle}>Set Follow-Up Date</Text>
            <TouchableOpacity
              onPress={showDatePicker}
              style={styles.dateButtonStyle}>
              <Icon
                name="calendar"
                type="font-awesome"
                size={16}
                color={COLORS.Primary}
              />
              <Text style={styles.dateButtonText}>{date.toDateString()}</Text>
            </TouchableOpacity>
            <DateTimePickerModal
              isVisible={isDatePickerVisible}
              mode="date"
              onConfirm={handleConfirmDate}
              onCancel={hideDatePicker}
              minimumDate={today}
            />

            <View style={styles.modalButtonsContainer}>
              <Button
                title="Cancel"
                type="outline"
                onPress={() => setModalVisible(false)}
                containerStyle={styles.modalButtonContainer}
                buttonStyle={styles.cancelButton}
              />
              <Button
                title={completingAppointment ? 'Completing...' : 'Complete'}
                onPress={handleUpdateCompleteAppointment}
                containerStyle={styles.modalButtonContainer}
                buttonStyle={styles.confirmButton}
                disabled={completingAppointment}
              />
            </View>
            {completingAppointment && (
              <ActivityIndicator
                size="small"
                color={COLORS.Primary}
                style={styles.modalLoader}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContainer: {
    borderRadius: BORDERRADIUS.radius_10,
    marginHorizontal: SPACING.space_16,
    marginVertical: 40,
    padding: SPACING.space_12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: FONTSIZE.size_16,
    fontFamily: FONTFAMILY.poppins_semibold,
    color: COLORS.Primary,
    textAlign: 'left',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: COLORS.LightGrey,
    borderRadius: BORDERRADIUS.radius_8,
    padding: SPACING.space_12,
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    textAlignVertical: 'top',
    backgroundColor: '#F8F9FA',
    minHeight: 100,
  },
  completeButtonContainer: {
    borderRadius: BORDERRADIUS.radius_8,
    margin: SPACING.space_20,
  },
  completeButton: {
    backgroundColor: COLORS.Primary,
    paddingVertical: SPACING.space_12,
  },
  bottomPadding: {
    height: 20,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: COLORS.White,
    padding: SPACING.space_20,
    borderRadius: BORDERRADIUS.radius_15,
    width: '85%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: FONTSIZE.size_20,
    fontFamily: FONTFAMILY.poppins_semibold,
    marginBottom: SPACING.space_10,
    color: COLORS.Primary,
  },
  modalSectionTitle: {
    fontSize: FONTSIZE.size_16,
    fontFamily: FONTFAMILY.poppins_medium,
    marginTop: SPACING.space_16,
    marginBottom: SPACING.space_8,
    alignSelf: 'flex-start',
  },
  dateButtonStyle: {
    paddingVertical: SPACING.space_12,
    paddingHorizontal: SPACING.space_20,
    borderWidth: 1,
    borderColor: COLORS.LightGrey,
    borderRadius: BORDERRADIUS.radius_8,
    backgroundColor: '#F8F9FA',
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateButtonText: {
    marginLeft: SPACING.space_8,
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
  },
  modalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: SPACING.space_24,
  },
  modalButtonContainer: {
    flex: 1,
    marginHorizontal: SPACING.space_8,
    borderRadius: BORDERRADIUS.radius_8,
  },
  cancelButton: {
    borderColor: COLORS.Primary,
  },
  confirmButton: {
    backgroundColor: COLORS.Primary,
  },
  modalLoader: {
    marginTop: SPACING.space_10,
  },
});

export default PatientOPDScreen;
