import React, {useEffect, useRef, useState} from 'react';
import {StyleSheet, View, Text, Dimensions} from 'react-native';
import {Button} from '@rneui/base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {ParamListBase, useNavigation} from '@react-navigation/native';
import {Svg, Path} from 'react-native-svg';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import ViewShot, {captureRef} from 'react-native-view-shot';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../../theme/theme';
import RNPrint from 'react-native-print';
const {width, height} = Dimensions.get('screen');

const ViewPrescription = ({route}: any) => {
  const {user, doctor, prescription} = route.params.appointment;

  const formattedDate = new Date(prescription?.createdAt);
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const viewShotRef = useRef<ViewShot>(null);
  const [paths, setPaths] = useState<string[]>([]);
  const printPrescription = async () => {
    try {
      if (!viewShotRef.current) {
        console.error('ViewShot ref is not set');
        return;
      }

      const uri = await captureRef(viewShotRef, {
        format: 'png',
        quality: 0.9,
        result: 'base64',
      });

      const html = `
        <html>
          <body style="margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; height: 100vh;">
            <img src="data:image/png;base64,${uri}" style="width: 100%; height: 100%;" />
          </body>
        </html>
      `;
      const options = {
        html,
        fileName: 'Prescription',
        directory: 'Documents',
        base64: true,
        width: 2480,
        height: 3508,
      };
      const pdf = await RNHTMLtoPDF.convert(options);

      if (pdf) {
      }
      await RNPrint.print({filePath: pdf.filePath});
    } catch (error) {
      console.error('Error generating PDF: ', error);
    }
  };
  useEffect(() => {
    setPaths(prescription?.prescriptionData?.paths);
  }, []);
  return (
    <View style={styles.container}>
      <ViewShot
        ref={viewShotRef}
        options={{format: 'png', quality: 0.9, result: 'base64'}}
        style={styles.viewShot}>
        <View style={styles.header}>
          <Text style={styles.headerText}>MITTAL CLINIC & LABORATORY</Text>
          <Text style={styles.subHeaderText}>
            Near Bus Stand, Adjoining Mittal Medicos, Barnala, Punjab
          </Text>
          <Text style={styles.subHeaderText}>Mob:- 9588557475</Text>
        </View>

        <View style={styles.patientDetails}>
          <Text>
            Name: {user?.firstName} {user?.lastName}
          </Text>
          <Text>Age: {user?.age} Years</Text>
          <Text>Gender: {user?.gender}</Text>
          <Text>
            Date:{' '}
            {formattedDate.toLocaleDateString('en-GB', {
              day: '2-digit',
              month: '2-digit',
              year: '2-digit',
            })}
          </Text>
        </View>

        <View style={{flex: 1, flexDirection: 'row'}}>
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
            <Svg height={height * 0.9} width={width}>
              <Path
                d={paths.join('')}
                stroke={COLORS.Black}
                fill={'transparent'}
                strokeWidth={2}
              />
            </Svg>
          </View>
        </View>
      </ViewShot>

      <View
        style={{
          flexDirection: 'row',
          alignSelf: 'center',
          paddingHorizontal: SPACING.space_20,
          alignItems: 'center',
          position: 'absolute',
          gap: 20,
          bottom: 10,
        }}>
        <Button
          title={
            <MaterialCommunityIcons
              name="arrow-left"
              size={FONTSIZE.size_30}
              color={COLORS.White}
            />
          }
          onPress={() => {
            navigation.goBack();
          }}
          containerStyle={styles.buttonContainer}
          titleStyle={styles.buttonTitle}
          buttonStyle={{backgroundColor: COLORS.Primary}}
        />

        <Button
          title="Print"
          onPress={printPrescription}
          containerStyle={styles.buttonContainer}
          titleStyle={styles.buttonTitle}
          buttonStyle={{backgroundColor: COLORS.Primary}}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.White,
    height: height,
  },
  viewShot: {
    width: '100%',
    minHeight: height,
    backgroundColor: COLORS.White,
  },
  header: {
    alignItems: 'center',
    marginVertical: SPACING.space_10,
    height: height * 0.08,
  },
  headerText: {
    fontSize: FONTSIZE.size_24,
    fontFamily: FONTFAMILY.poppins_bold,
  },
  subHeaderText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
    opacity: 0.5,
  },
  patientDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.space_20,
    paddingVertical: SPACING.space_10,
    borderBottomColor: COLORS.Black,
    borderBottomWidth: 1,
    borderTopColor: COLORS.Black,
    borderTopWidth: 1,
    gap: SPACING.space_10,
  },
  vitalsContainer: {
    paddingHorizontal: 10,
    paddingVertical: 20,
    width: width * 0.25,
    height: height * 0.9,
    borderRightColor: COLORS.Black,
    borderRightWidth: 1,
    borderBottomColor: COLORS.Black,
    borderBottomWidth: 1,
  },
  vitalsTitle: {
    fontSize: FONTSIZE.size_16,
    fontFamily: FONTFAMILY.poppins_medium,
    color: COLORS.Black,
    marginVertical: 10,
  },
  padContainer: {
    width: width,
    height: height * 0.9,
    borderBottomColor: COLORS.Black,
    borderBottomWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  buttonContainer: {
    width: 100,
    alignSelf: 'center',
    borderRadius: BORDERRADIUS.radius_4,
    marginVertical: SPACING.space_10,
  },
  buttonTitle: {
    fontFamily: FONTFAMILY.poppins_medium,
    color: COLORS.White,
    fontSize: FONTSIZE.size_16,
  },
});
export default ViewPrescription;
