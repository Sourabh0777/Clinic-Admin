import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  View,
  ActivityIndicator,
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
import Snackbar from 'react-native-snackbar';
import DocumentPicker, {
  DocumentPickerResponse,
} from 'react-native-document-picker';
import {Icon} from '@rneui/themed';
import {API} from '../api';

interface UploadFilesComponentParams {
  userId: any;
  doctorId: any;
  refreshData: any;
}

const UploadFilesComponent = ({
  userId,
  doctorId,
  refreshData,
}: UploadFilesComponentParams) => {
  const [labReportModalVisible, setLabReportModalVisible] = useState(false);
  const [prescriptionModalVisible, setPrescriptionModalVisible] =
    useState(false);
  const [file, setFile] = useState<DocumentPickerResponse>();
  const [reportName, setReportName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const selectFileHandler = async () => {
    try {
      const pickedFile = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.allFiles],
      });
      setFile(pickedFile);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log('File selection was cancelled.');
      } else {
        console.log('DocumentPicker error:', err);
        throw err;
      }
    }
  };

  const uploadFileHandler = async (isPrescription: boolean) => {
    setIsLoading(true);
    const formData = new FormData();
    formData.append('report', {
      uri: file?.uri,
      type: file?.type,
      name: file?.name,
    });
    formData.append('user', userId);
    formData.append('doctor', doctorId);
    formData.append('reportName', isPrescription ? 'Prescription' : reportName);

    try {
      const response = await API.post('/lab/uploadReports', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.status === 200) {
        Snackbar.show({
          text: 'File uploaded successfully.',
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_SHORT,
        });
        if (isPrescription) {
          setPrescriptionModalVisible(false);
        } else {
          setLabReportModalVisible(false);
        }
        setFile(undefined);
        setReportName('');
        refreshData();
      } else {
        throw new Error('Failed to upload');
      }
    } catch (error) {
      console.log('ERROR WHILE UPLOADING FILE: ', error);
      Snackbar.show({
        text: 'File upload unsuccessful, Try again!',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to get file icon based on file type
  const getFileIcon = () => {
    if (!file) return 'file-document';
    const fileType = file.type?.toLowerCase() || '';
    if (fileType.includes('pdf')) {
      return 'file-pdf-box';
    } else if (fileType.includes('image')) {
      return 'file-image';
    } else if (fileType.includes('word') || fileType.includes('document')) {
      return 'file-word';
    } else {
      return 'file-document';
    }
  };

  const renderModal = (isPrescription: boolean) => {
    const modalVisible = isPrescription
      ? prescriptionModalVisible
      : labReportModalVisible;
    const setModalVisible = isPrescription
      ? setPrescriptionModalVisible
      : setLabReportModalVisible;
    const title = isPrescription ? 'Upload Prescription' : 'Upload Lab Report';

    return (
      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="slide"
        onRequestClose={() => {
          setModalVisible(false);
          setFile(undefined);
          if (!isPrescription) setReportName('');
        }}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{title}</Text>
              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  setFile(undefined);
                  if (!isPrescription) setReportName('');
                }}>
                <Icon name="close" size={24} color={COLORS.Grey} />
              </TouchableOpacity>
            </View>

            {!isPrescription && (
              <TextInput
                placeholder="Enter Report Name"
                style={styles.inputStyle}
                placeholderTextColor={COLORS.Grey}
                value={reportName}
                onChangeText={(txt: string) => setReportName(txt)}
                maxLength={30}
              />
            )}

            <TouchableOpacity
              style={styles.fileSelectContainer}
              onPress={selectFileHandler}
              activeOpacity={0.7}>
              {file ? (
                <View style={styles.selectedFileContainer}>
                  <Icon
                    name={getFileIcon()}
                    size={32}
                    color={COLORS.Primary}
                    type="material-community"
                  />
                  <Text
                    style={styles.selectedFileName}
                    numberOfLines={1}
                    ellipsizeMode="middle">
                    {file.name}
                  </Text>
                </View>
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <Icon name="cloud-upload" size={40} color={COLORS.Primary} />
                  <Text style={styles.uploadText}>Select a file</Text>
                  <Text style={styles.uploadSubtext}>Tap to browse files</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.uploadButton,
                !file || (!isPrescription && reportName.length <= 0)
                  ? styles.disabledButton
                  : null,
              ]}
              disabled={!file || (!isPrescription && reportName.length <= 0)}
              onPress={() => uploadFileHandler(isPrescription)}>
              <Text style={styles.uploadButtonText}>Upload</Text>
              <Icon name="upload" size={20} color={COLORS.White} />
            </TouchableOpacity>

            {isLoading && (
              <View style={styles.loaderContainer}>
                <View style={styles.loaderBox}>
                  <ActivityIndicator size="large" color={COLORS.Primary} />
                  <Text style={styles.loaderText}>Uploading...</Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Medical Documents</Text>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.uploadCard}
          onPress={() => setLabReportModalVisible(true)}>
          <View style={[styles.iconContainer, styles.labReportIcon]}>
            <Icon
              name="test-tube"
              size={28}
              color={COLORS.White}
              type="fontisto"
            />
          </View>
          <Text style={styles.uploadCardTitle}>Lab Report</Text>
          <Text style={styles.uploadCardSubtitle}>Upload test results</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.uploadCard}
          onPress={() => setPrescriptionModalVisible(true)}>
          <View style={[styles.iconContainer, styles.prescriptionIcon]}>
            <Icon
              name="file-document-outline"
              size={28}
              color={COLORS.White}
              type="material-community"
            />
          </View>
          <Text style={styles.uploadCardTitle}>Prescription</Text>
          <Text style={styles.uploadCardSubtitle}>
            Upload medication details
          </Text>
        </TouchableOpacity>
      </View>
      {renderModal(false)}
      {renderModal(true)}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.space_16,
    paddingVertical: SPACING.space_20,
  },
  sectionTitle: {
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_20,
    color: COLORS.Grey,
    marginBottom: SPACING.space_16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'stretch',
  },
  uploadCard: {
    backgroundColor: COLORS.White,
    width: '48%',
    borderRadius: BORDERRADIUS.radius_10,
    padding: SPACING.space_16,
    shadowColor: COLORS.Black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    alignItems: 'center',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.space_12,
  },
  labReportIcon: {
    backgroundColor: COLORS.Primary,
  },
  prescriptionIcon: {
    backgroundColor: COLORS.Green,
  },
  uploadCardTitle: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_16,
    color: COLORS.Black,
    marginBottom: SPACING.space_4,
  },
  uploadCardSubtitle: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_12,
    color: COLORS.Grey,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalContent: {
    backgroundColor: COLORS.White,
    borderRadius: BORDERRADIUS.radius_15,
    width: '90%',
    maxWidth: 350,
    padding: SPACING.space_24,
    shadowColor: COLORS.Black,
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.space_20,
  },
  modalTitle: {
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_20,
    color: COLORS.Black,
  },
  inputStyle: {
    borderWidth: 1.5,
    borderColor: COLORS.LightGrey,
    borderRadius: BORDERRADIUS.radius_8,
    paddingHorizontal: SPACING.space_16,
    paddingVertical: SPACING.space_12,
    marginBottom: SPACING.space_16,
    fontSize: FONTSIZE.size_14,
    fontFamily: FONTFAMILY.poppins_regular,
    color: COLORS.Black,
    backgroundColor: COLORS.White,
    width: '100%',
  },
  fileSelectContainer: {
    borderWidth: 2,
    borderColor: COLORS.LightGrey,
    borderStyle: 'dashed',
    borderRadius: BORDERRADIUS.radius_10,
    minHeight: 120,
    marginBottom: SPACING.space_20,
    width: '100%',
    overflow: 'hidden',
  },
  uploadPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.space_20,
  },
  uploadText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_16,
    color: COLORS.Primary,
    marginTop: SPACING.space_8,
  },
  uploadSubtext: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_12,
    color: COLORS.Grey,
    marginTop: SPACING.space_4,
  },
  selectedFileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.space_16,
    backgroundColor: COLORS.White,
    borderRadius: BORDERRADIUS.radius_8,
    margin: SPACING.space_12,
  },
  selectedFileName: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
    marginLeft: SPACING.space_12,
    flex: 1,
  },
  uploadButton: {
    backgroundColor: COLORS.Primary,
    borderRadius: BORDERRADIUS.radius_8,
    paddingVertical: SPACING.space_15,
    paddingHorizontal: SPACING.space_20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  uploadButtonText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_16,
    color: COLORS.White,
    marginRight: SPACING.space_8,
  },
  disabledButton: {
    backgroundColor: COLORS.LightGrey,
    opacity: 0.7,
  },
  loaderContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: BORDERRADIUS.radius_15,
  },
  loaderBox: {
    backgroundColor: COLORS.White,
    padding: SPACING.space_20,
    borderRadius: BORDERRADIUS.radius_10,
    alignItems: 'center',
  },
  loaderText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Primary,
    marginTop: SPACING.space_8,
  },
});

export default UploadFilesComponent;
