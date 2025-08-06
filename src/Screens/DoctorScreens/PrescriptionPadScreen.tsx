import React, {useRef, useState, useEffect} from 'react';
import {
  StyleSheet,
  View,
  Text,
  GestureResponderEvent,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Platform,
  TouchableOpacity,
} from 'react-native';
import {Button} from '@rneui/base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {ParamListBase, useNavigation} from '@react-navigation/native';
import {Svg, Path} from 'react-native-svg';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Snackbar from 'react-native-snackbar';
import ViewShot, {captureRef} from 'react-native-view-shot';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import RNPrint from 'react-native-print';
import {AxiosError} from 'axios';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../../theme/theme';
import {API} from '../../api';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';

const PrescriptionPadScreen = ({route}: any) => {
  const {user, prescription} = route.params;
  const today = new Date();
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const viewShotRef = useRef(null);
  const [paths, setPaths] = useState<string[]>([]);
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [scale, setScale] = useState(1);
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const {width, height} = Dimensions.get('window');
  const [isLoading, setIsLoading] = useState(false);

  // Pinch gesture for zooming
  const pinchGesture = Gesture.Pinch()
    .onUpdate(e => {
      if (!isDrawing) {
        const newScale = Math.min(Math.max(scale * e.scale, 0.5), 3);
        setScale(newScale);
      }
    })
    .onEnd(() => {
      // Optional: Snap to specific zoom levels if desired
    });

  // Pan gesture for dragging
  const panGesture = Gesture.Pan().onUpdate(e => {
    if (!isDrawing) {
      setTranslateX(translateX + e.translationX / scale);
      setTranslateY(translateY + e.translationY / scale);
    }
  });

  // Combine gestures
  const composed = Gesture.Simultaneous(pinchGesture, panGesture);

  // Drawing logic
  const onTouchStart = () => {
    setIsDrawing(true);
  };

  const onTouchEnd = () => {
    if (currentPath.length > 0) {
      setPaths(prevPaths => [...prevPaths, currentPath.join(' ')]);
      setCurrentPath([]);
    }
    setIsDrawing(false);
  };

  const onTouchMove = (event: GestureResponderEvent) => {
    const {locationX, locationY} = event.nativeEvent;

    // Adjust coordinates based on scale and translation
    const adjustedX = (locationX - translateX) / scale;
    const adjustedY = (locationY - translateY) / scale;

    const newPoint = `${
      currentPath.length === 0 ? 'M' : 'L'
    }${adjustedX.toFixed(2)},${adjustedY.toFixed(2)} `;
    setCurrentPath(prevPath => [...prevPath, newPoint]);
  };

  // Clear canvas
  const clearCanvas = () => {
    setPaths([]);
    setCurrentPath([]);
  };

  // Undo last drawing
  const undoCanvas = () => {
    setPaths(prevPaths => prevPaths.slice(0, -1));
  };

  // Reset zoom and pan
  const resetZoom = () => {
    setScale(1);
    setTranslateX(0);
    setTranslateY(0);
  };

  // Save prescription to server
  const updatePrescriptionPad = async () => {
    try {
      setIsLoading(true);
      const cookie = await AsyncStorage.getItem('cookie');
      const params = JSON.stringify({canvasJson: paths});
      const response = await API.put(
        `/doctor/updatePrescription/${prescription._id}`,
        params,
        {
          headers: {
            'Content-Type': 'application/json',
            Cookie: JSON.parse(cookie || '{}'),
          },
        },
      );
      if (response) {
        Snackbar.show({
          text: 'Prescription Saved successfully',
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_SHORT,
        });
        navigation.goBack();
      }
    } catch (error) {
      const axiosError = error as AxiosError;
      console.log('ERROR AT UPDATE PRESCRIPTION::', {
        message: axiosError.message,
        data: axiosError.response?.data,
      });
      Snackbar.show({
        text: 'Failed to save prescription',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Print prescription
  const printPrescription = async () => {
    try {
      setIsLoading(true);
      if (!viewShotRef.current) {
        console.error('ViewShot ref is not set');
        return;
      }

      // Reset zoom and position for capture
      const originalScale = scale;
      const originalTranslateX = translateX;
      const originalTranslateY = translateY;

      setScale(1);
      setTranslateX(0);
      setTranslateY(0);

      // Wait for the state to update before capturing
      await new Promise(resolve => setTimeout(resolve, 100));

      const uri = await captureRef(viewShotRef, {
        format: 'png',
        quality: 1.0,
        result: 'base64',
      });

      // HTML template for A4 size
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Medical Prescription</title>
          <style>
            body {
              margin: 0;
              padding: 0;
              font-family: 'Helvetica', sans-serif;
              background-color: white;
            }
            .prescription {
              width: 100%;
              page-break-inside: avoid;
            }
            img {
              width: 100%;
              display: block;
            }
            @media print {
              body {
                width: 21cm;
                height: 29.7cm;
                margin: 0;
              }
              .prescription {
                max-width: 100%;
                height: auto;
              }
            }
          </style>
        </head>
        <body>
          <div class="prescription">
            <img src="data:image/png;base64,${uri}" alt="Medical Prescription" />
          </div>
        </body>
        </html>
      `;

      // Create PDF with A4 dimensions
      const options = {
        html,
        fileName: `Prescription_${user?.firstName || 'Patient'}_${
          today.toISOString().split('T')[0]
        }`,
        directory: 'Documents',
        base64: true,
        width: 2480,
        height: 3508,
        padding: 0,
      };

      const pdf = await RNHTMLtoPDF.convert(options);

      // Restore original zoom and position
      setScale(originalScale);
      setTranslateX(originalTranslateX);
      setTranslateY(originalTranslateY);

      if (pdf?.filePath) {
        await RNPrint.print({
          filePath: pdf.filePath,
          jobName: `Prescription_${user?.firstName || 'Patient'}`,
        });
        Snackbar.show({
          text: 'Prescription sent to printer',
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_SHORT,
        });
      } else {
        console.error('PDF file path is undefined');
        throw new Error('Failed to generate PDF');
      }
    } catch (error) {
      console.error('Error generating PDF: ', error);
      Snackbar.show({
        text: 'Failed to print prescription',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red || '#FF0000',
        duration: Snackbar.LENGTH_SHORT,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Save PDF to disk
  const savePdfToDisk = async () => {
    try {
      setIsLoading(true);
      if (!viewShotRef.current) {
        console.error('ViewShot ref is not set');
        return;
      }

      // Reset zoom and position for capture
      const originalScale = scale;
      const originalTranslateX = translateX;
      const originalTranslateY = translateY;

      setScale(1);
      setTranslateX(0);
      setTranslateY(0);

      // Wait for the state to update before capturing
      await new Promise(resolve => setTimeout(resolve, 100));

      const uri = await captureRef(viewShotRef, {
        format: 'png',
        quality: 1.0,
        result: 'base64',
      });

      // HTML template for A4 size
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Medical Prescription</title>
          <style>
            body {
              margin: 0;
              padding: 0;
              font-family: 'Helvetica', sans-serif;
              background-color: white;
            }
            .prescription {
              width: 100%;
              page-break-inside: avoid;
            }
            img {
              width: 100%;
              display: block;
            }
            @media print {
              body {
                width: 21cm;
                height: 29.7cm;
                margin: 0;
              }
              .prescription {
                max-width: 100%;
                height: auto;
              }
            }
          </style>
        </head>
        <body>
          <div class="prescription">
            <img src="data:image/png;base64,${uri}" alt="Medical Prescription" />
          </div>
        </body>
        </html>
      `;

      const options = {
        html,
        fileName: `Prescription_${user?.firstName || 'Patient'}_${
          today.toISOString().split('T')[0]
        }`,
        directory: 'Documents',
        base64: true,
        width: 2480,
        height: 3508,
        padding: 0,
      };

      const pdf = await RNHTMLtoPDF.convert(options);

      // Restore original zoom and position
      setScale(originalScale);
      setTranslateX(originalTranslateX);
      setTranslateY(originalTranslateY);

      if (pdf?.filePath) {
        Snackbar.show({
          text: `PDF saved to ${pdf.filePath}`,
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_LONG,
        });
      } else {
        throw new Error('Failed to generate PDF');
      }
    } catch (error) {
      console.error('Error saving PDF: ', error);
      Snackbar.show({
        text: 'Failed to save PDF',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red || '#FF0000',
        duration: Snackbar.LENGTH_SHORT,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Load existing canvas data if available
  useEffect(() => {
    if (prescription?.canvasJson && Array.isArray(prescription.canvasJson)) {
      setPaths(prescription.canvasJson);
    }
  }, [prescription]);

  // Format date
  const formatDate = () => {
    return today.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    });
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.White} />

        {/* Toolbar */}
        <View style={styles.toolbar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.toolbarButton}>
            <MaterialCommunityIcons
              name="arrow-left"
              size={FONTSIZE.size_24}
              color={COLORS.Primary}
            />
          </TouchableOpacity>

          <Text style={styles.toolbarTitle}>Prescription</Text>

          <TouchableOpacity onPress={resetZoom} style={styles.toolbarButton}>
            <MaterialCommunityIcons
              name="fit-to-screen"
              size={FONTSIZE.size_24}
              color={COLORS.Primary}
            />
          </TouchableOpacity>
        </View>

        {/* Prescription Pad */}
        <GestureDetector gesture={composed}>
          <View
            style={[
              styles.prescriptionContainer,
              {
                transform: [{scale}, {translateX}, {translateY}],
              },
            ]}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}>
            <ViewShot
              ref={viewShotRef}
              options={{format: 'png', quality: 1.0}}
              style={styles.viewShot}>
              <View style={styles.header}>
                <Text style={styles.headerText}>
                  MITTAL CLINIC & LABORATORY
                </Text>
                <Text style={styles.subHeaderText}>
                  Near Bus Stand, Adjoining Mittal Medicos, Barnala, Punjab
                </Text>
                <Text style={styles.subHeaderText}>Mob:- 9588557475</Text>
              </View>

              <View style={styles.patientDetails}>
                <View style={styles.patientColumn}>
                  <Text style={styles.patientInfo}>
                    Name: {user?.firstName} {user?.lastName}
                  </Text>
                  <Text style={styles.patientInfo}>Age: {user?.age} Years</Text>
                </View>
                <View style={styles.patientColumn}>
                  <Text style={styles.patientInfo}>Gender: {user?.gender}</Text>
                  <Text style={styles.patientInfo}>Date: {formatDate()}</Text>
                </View>
              </View>

              <View style={styles.contentContainer}>
                <View style={styles.vitalsContainer}>
                  <Text style={styles.vitalsTitle}>BP-</Text>
                  <Text style={styles.vitalsTitle}>Pulse-</Text>
                  <Text style={styles.vitalsTitle}>RR-</Text>
                  <Text style={styles.vitalsTitle}>Temp-</Text>
                  <Text style={styles.vitalsTitle}>SPO2-</Text>
                  <Text style={styles.vitalsTitle}>Pallor- Yes/No</Text>
                  <Text style={styles.vitalsTitle}>Icterus- Yes/No</Text>
                  <Text style={styles.vitalsTitle}>Cyanosis- Yes/No</Text>
                  <Text style={styles.vitalsTitle}>Clubbing- Yes/No</Text>
                  <Text style={styles.vitalsTitle}>JVP-</Text>
                  <Text style={styles.vitalsTitle}>Lymphadenopathy-</Text>
                  <Text style={styles.vitalsTitle}>Edema-</Text>
                  <Text style={styles.vitalsTitle}>R/S-</Text>
                </View>
                <View style={styles.padContainer}>
                  <Svg height="100%" width="100%" style={styles.svg}>
                    {paths.map((path, index) => (
                      <Path
                        key={index}
                        d={path}
                        stroke={COLORS.Black}
                        fill="transparent"
                        strokeWidth={2}
                      />
                    ))}
                    {currentPath.length > 0 && (
                      <Path
                        d={currentPath.join('')}
                        stroke={COLORS.Black}
                        fill="transparent"
                        strokeWidth={2}
                      />
                    )}
                  </Svg>
                </View>
              </View>
              <View style={styles.footer}>
                <Text style={styles.footerText}>Doctor's Signature</Text>
              </View>
            </ViewShot>
          </View>
        </GestureDetector>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Button
            icon={
              <MaterialCommunityIcons
                name="undo"
                size={FONTSIZE.size_20}
                color={COLORS.White}
              />
            }
            title="Undo"
            onPress={undoCanvas}
            loading={isLoading}
            containerStyle={styles.buttonContainer}
            titleStyle={styles.buttonTitle}
            buttonStyle={styles.button}
          />
          <Button
            icon={
              <MaterialCommunityIcons
                name="content-save"
                size={FONTSIZE.size_20}
                color={COLORS.White}
              />
            }
            title="Save"
            onPress={updatePrescriptionPad}
            loading={isLoading}
            containerStyle={styles.buttonContainer}
            titleStyle={styles.buttonTitle}
            buttonStyle={styles.button}
          />
          <Button
            icon={
              <MaterialCommunityIcons
                name="delete"
                size={FONTSIZE.size_20}
                color={COLORS.White}
              />
            }
            title="Clear"
            onPress={clearCanvas}
            loading={isLoading}
            containerStyle={styles.buttonContainer}
            titleStyle={styles.buttonTitle}
            buttonStyle={styles.button}
          />
          <Button
            icon={
              <MaterialCommunityIcons
                name="printer"
                size={FONTSIZE.size_20}
                color={COLORS.White}
              />
            }
            title="Print"
            onPress={printPrescription}
            loading={isLoading}
            containerStyle={styles.buttonContainer}
            titleStyle={styles.buttonTitle}
            buttonStyle={styles.button}
          />
          <Button
            icon={
              <MaterialCommunityIcons
                name="file-pdf-box"
                size={FONTSIZE.size_20}
                color={COLORS.White}
              />
            }
            title="PDF"
            onPress={savePdfToDisk}
            loading={isLoading}
            containerStyle={styles.buttonContainer}
            titleStyle={styles.buttonTitle}
            buttonStyle={styles.button}
          />
        </View>

        {/* Drawing Instructions */}
        <View style={styles.helpText}>
          <Text style={styles.helpTextContent}>
            <MaterialCommunityIcons
              name="gesture-tap"
              size={16}
              color={COLORS.Grey}
            />
            Draw with your finger •
            <MaterialCommunityIcons
              name="gesture-spread"
              size={16}
              color={COLORS.Grey}
            />
            Pinch to zoom •
            <MaterialCommunityIcons
              name="gesture-swipe"
              size={16}
              color={COLORS.Grey}
            />
            Drag to move
          </Text>
        </View>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.White,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.space_16,
    paddingVertical: SPACING.space_10,
    borderBottomColor: COLORS.Grey + '20',
    borderBottomWidth: 1,
    backgroundColor: COLORS.White,
    elevation: 3,
    shadowColor: COLORS.Black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  toolbarButton: {
    padding: SPACING.space_8,
  },
  toolbarTitle: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_18,
    color: COLORS.Black,
  },
  prescriptionContainer: {
    flex: 1,
    backgroundColor: COLORS.White,
    margin: SPACING.space_8,
    borderRadius: BORDERRADIUS.radius_8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.Grey + '30',
    shadowColor: COLORS.Black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  viewShot: {
    width: '100%',
    backgroundColor: COLORS.White,
  },
  header: {
    alignItems: 'center',
    paddingVertical: SPACING.space_16,
    backgroundColor: COLORS.White,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.Grey + '30',
  },
  headerText: {
    fontSize: FONTSIZE.size_24,
    fontFamily: FONTFAMILY.poppins_bold,
    color: COLORS.Black,
    textAlign: 'center',
  },
  subHeaderText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
    opacity: 0.6,
    textAlign: 'center',
  },
  patientDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.space_20,
    paddingVertical: SPACING.space_16,
    borderBottomColor: COLORS.Grey + '50',
    borderBottomWidth: 1,
  },
  patientColumn: {
    flex: 1,
  },
  patientInfo: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
    marginBottom: SPACING.space_4,
  },
  contentContainer: {
    flexDirection: 'row',
    flex: 1,
    minHeight: 400,
  },
  vitalsContainer: {
    paddingHorizontal: SPACING.space_12,
    paddingVertical: SPACING.space_16,
    width: '28%',
    borderRightColor: COLORS.Grey + '50',
    borderRightWidth: 1,
    backgroundColor: COLORS.Grey + '10',
  },
  vitalsTitle: {
    fontSize: FONTSIZE.size_14,
    fontFamily: FONTFAMILY.poppins_medium,
    color: COLORS.Black,
    marginVertical: SPACING.space_6,
  },
  padContainer: {
    flex: 1,
    position: 'relative',
  },
  svg: {
    backgroundColor: 'transparent',
  },
  footer: {
    alignItems: 'flex-end',
    paddingHorizontal: SPACING.space_20,
    paddingVertical: SPACING.space_16,
    borderTopColor: COLORS.Grey + '50',
    borderTopWidth: 1,
  },
  footerText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: SPACING.space_8,
    paddingVertical: SPACING.space_10,
    backgroundColor: COLORS.White,
    borderTopColor: COLORS.Grey + '20',
    borderTopWidth: 1,
  },
  buttonContainer: {
    borderRadius: BORDERRADIUS.radius_8,
  },
  button: {
    backgroundColor: COLORS.Primary,
    paddingHorizontal: SPACING.space_10,
  },
  buttonTitle: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_12,
    marginLeft: SPACING.space_4,
  },
  helpText: {
    alignItems: 'center',
    paddingVertical: SPACING.space_4,
    backgroundColor: COLORS.Grey + '10',
  },
  helpTextContent: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_12,
    color: COLORS.Grey,
    textAlign: 'center',
  },
});

export default PrescriptionPadScreen;
