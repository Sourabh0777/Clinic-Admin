import {
  StatusBar,
  StyleSheet,
  View,
  Text,
  ScrollView,
  TextInput,
  Modal,
  TouchableOpacity,
} from 'react-native';
import React, {useState, useCallback, useEffect} from 'react';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../../theme/theme';
import HeaderWithBackButton from '../../components/HeaderWithBackButton';
import {Card, Button} from '@rneui/themed';
import {
  ParamListBase,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import UploadFilesComponent from '../../components/UploadFilesComponent';
import ExpandableItems from '../../components/ExpandableItems';
import VitalsCard from '../../components/VitalsCard';
import HistoryTabs from '../../components/HistoryTabs';
import UserDetailsSection from '../../components/UserDetailsSection';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {API} from '../../api';
import Snackbar from 'react-native-snackbar';

const PatientScreen = ({route}: any) => {
  const {user} = route.params;
  const [doctorDetails, setDoctorDetails] = useState<any>();
  const [refresh, setRefresh] = useState<boolean>(false);
  const [doctorNotes, setDoctorNotes] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const isFocused = useIsFocused();

  const refreshData = useCallback(() => {
    setRefresh(prev => !prev);
  }, []);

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

  useEffect(() => {
    if (isFocused) {
      getAuthData();
    }
    return () => {};
  }, [isFocused]);

  // Function to open delete confirmation modal
  const showDeleteModal = () => {
    setDeleteModalVisible(true);
  };

  const deletePatient = async () => {
    if (confirmText !== 'DELETE') {
      return;
    }

    try {
      setDeleteLoading(true);
      const cookie = await AsyncStorage.getItem('cookie');

      // Validate the cookie
      if (!cookie) {
        setDeleteLoading(false);
        return;
      }

      // Update the API endpoint to match the new route
      const res = await API.delete(`/user/deleteUser/${user._id}`, {
        headers: {
          Cookie: JSON.parse(cookie || '{}'),
        },
      });

      // After successful deletion
      setDeleteModalVisible(false);
      setConfirmText('');

      // Show success message and navigate back
      Snackbar.show({
        text: 'Patient data deleted successfully',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
      });
      navigation.goBack();
    } catch (error) {
      // Handle error
      console.error('Error deleting patient:', error);
      setDeleteLoading(false);
      setConfirmText('');

      // Optionally show an error message to the user
      Snackbar.show({
        text: 'Failed to delete patient data.',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.Primary} barStyle="light-content" />
      {/* Header */}
      <HeaderWithBackButton title="Patient Details" />
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}>
        <UserDetailsSection
          user={user}
          doctor={doctorDetails?.user}
          prescription={null}
          screenType="patientScreen"
        />

        <VitalsCard />
        <HistoryTabs />

        <UploadFilesComponent
          userId={user._id}
          doctorId={doctorDetails?.user?.id}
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

        {/* Delete Patient Section */}
        <Card containerStyle={[styles.cardContainer, styles.dangerCard]}>
          <Card.Title style={styles.dangerCardTitle}>Danger Zone</Card.Title>
          <Card.Divider color={COLORS.Red} />
          <Text style={styles.dangerText}>
            Permanently delete this patient and all associated data including
            medical records, prescriptions, notes, and uploaded files. This
            action cannot be undone.
          </Text>
          <Button
            title={deleteLoading ? 'Deleting...' : 'Delete Patient Record'}
            icon={
              <Icon
                name="delete-forever"
                size={20}
                color="white"
                style={{marginRight: 10}}
              />
            }
            buttonStyle={styles.deleteButton}
            loading={deleteLoading}
            disabled={deleteLoading}
            onPress={showDeleteModal}
          />
        </Card>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Delete Patient Record</Text>
            <Text style={styles.modalText}>
              Are you sure you want to delete {user.firstName} {user.lastName}'s
              record? This action cannot be undone.
            </Text>
            <Text style={styles.confirmInstructionText}>
              Type "DELETE" below to permanently remove all data
            </Text>
            <TextInput
              style={styles.confirmInput}
              value={confirmText}
              onChangeText={setConfirmText}
              placeholder="Type DELETE to confirm"
              autoCapitalize="characters"
            />
            <View style={styles.modalButtonsContainer}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setDeleteModalVisible(false);
                  setConfirmText('');
                }}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  confirmText !== 'DELETE' && styles.disabledButton,
                ]}
                disabled={confirmText !== 'DELETE' || deleteLoading}
                onPress={deletePatient}>
                <Text style={styles.confirmButtonText}>
                  {deleteLoading ? 'Deleting...' : 'Delete'}
                </Text>
              </TouchableOpacity>
            </View>
            {confirmText !== '' && confirmText !== 'DELETE' && (
              <Text style={styles.errorText}>
                Please type "DELETE" exactly to confirm
              </Text>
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
  PatientContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    backgroundColor: COLORS.Primary,
  },
  ButtonContainer: {
    backgroundColor: COLORS.Secondary,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    borderRadius: BORDERRADIUS.radius_4,
    marginTop: 10,
    marginBottom: -30,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  cardContainer: {
    borderRadius: BORDERRADIUS.radius_10,
    marginHorizontal: SPACING.space_16,
    marginVertical: SPACING.space_10,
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
  bottomPadding: {
    height: 20,
  },
  dangerCard: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.Red,
    marginBottom: 30,
  },
  dangerCardTitle: {
    fontSize: FONTSIZE.size_16,
    fontFamily: FONTFAMILY.poppins_semibold,
    color: COLORS.Red,
    textAlign: 'left',
  },
  dangerText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
    marginBottom: SPACING.space_16,
  },
  deleteButton: {
    backgroundColor: COLORS.Red,
    borderRadius: BORDERRADIUS.radius_8,
    paddingVertical: SPACING.space_12,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: 'white',
    borderRadius: BORDERRADIUS.radius_10,
    padding: SPACING.space_20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: FONTSIZE.size_18,
    fontFamily: FONTFAMILY.poppins_semibold,
    color: COLORS.Red,
    marginBottom: SPACING.space_10,
  },
  modalText: {
    fontSize: FONTSIZE.size_14,
    fontFamily: FONTFAMILY.poppins_regular,
    color: COLORS.Black,
    marginBottom: SPACING.space_16,
  },
  confirmInstructionText: {
    fontSize: FONTSIZE.size_14,
    fontFamily: FONTFAMILY.poppins_medium,
    color: COLORS.Black,
    marginBottom: SPACING.space_8,
  },
  confirmInput: {
    borderWidth: 1,
    borderColor: COLORS.LightGrey,
    borderRadius: BORDERRADIUS.radius_8,
    padding: SPACING.space_12,
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    marginBottom: SPACING.space_16,
  },
  modalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: SPACING.space_12,
    marginRight: SPACING.space_10,
    alignItems: 'center',
    borderRadius: BORDERRADIUS.radius_8,
    borderWidth: 1,
    borderColor: COLORS.LightGrey,
  },
  cancelButtonText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
  },
  confirmButton: {
    flex: 1,
    paddingVertical: SPACING.space_12,
    alignItems: 'center',
    backgroundColor: COLORS.Red,
    borderRadius: BORDERRADIUS.radius_8,
  },
  confirmButtonText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: 'white',
  },
  disabledButton: {
    backgroundColor: COLORS.LightGrey,
  },
  errorText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_12,
    color: COLORS.Red,
    marginTop: SPACING.space_8,
    textAlign: 'center',
  },
});

export default PatientScreen;
