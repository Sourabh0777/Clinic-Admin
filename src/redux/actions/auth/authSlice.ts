import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {API} from '../../../api';
import {AxiosError} from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Snackbar from 'react-native-snackbar';
import {COLORS} from '../../../theme/theme';

export interface AuthState {
  userRole: 'Doctor' | 'Staff' | null;
  authData: any;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
}

const initialState: AuthState = {
  userRole: null,
  authData: undefined,
  isLoading: false,
  isSuccess: false,
  isError: false,
};

//Doctor Login Function
interface DoctorLoginParams {
  username: string;
  password: string;
}
export const doctorLogin = createAsyncThunk<DoctorLoginParams>(
  'doctorLogin',
  async (params, thunkApi) => {
    try {
      const response = await API.post('/doctor/login', params);
      const cookie = response.headers['set-cookie'];
      await AsyncStorage.setItem('cookie', JSON.stringify(cookie));
      const expirationTime = new Date().getTime() + 7 * 24 * 60 * 60 * 1000; //7 days
      await AsyncStorage.setItem(
        'cookieExpirationTime',
        expirationTime.toString(),
      );
      await AsyncStorage.setItem('userRole', 'Doctor');
      if (response) {
        Snackbar.show({
          text: 'Logged in Successfully',
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_SHORT,
        });
      }
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      console.log('ERROR AT DOCTOR LOGIN::', axiosError);
      Snackbar.show({
        text: 'E-mail or password is incorrect. Try again',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });

      return thunkApi.rejectWithValue({
        message: axiosError.message,
        response: axiosError.response?.data,
      });
    }
  },
);

//Doctor Signup Function
interface DoctorSignupParams {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}
export const doctorSignup = createAsyncThunk<DoctorSignupParams>(
  'doctorSignup',
  async (params, thunkApi) => {
    console.log('Doctor Signup Params::', params);
    try {
      //TODO:
      const response = await API.post('/doctor/signup', params);
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      console.log('ERROR AT DOCTOR SIGNUP::', axiosError);
      // Create a serializable error message
      return thunkApi.rejectWithValue({
        message: axiosError.message,
        response: axiosError.response?.data,
      });
    }
  },
);

//Staff Login Function
interface StaffLoginParams {
  username: string;
  password: string;
}
export const staffLogin = createAsyncThunk<StaffLoginParams>(
  'staffLogin',
  async (params, thunkApi) => {
    try {
      const response = await API.post('/staff/login', params);
      const cookie = response.headers['set-cookie'];
      await AsyncStorage.setItem('cookie', JSON.stringify(cookie));
      await AsyncStorage.setItem('userRole', 'Staff');
      if (response) {
        Snackbar.show({
          text: 'Logged in Successfully',
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_SHORT,
        });
      }
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      console.log('ERROR AT STAFF LOGIN::', axiosError);
      Snackbar.show({
        text: 'E-mail or password is incorrect. Try again',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });

      return thunkApi.rejectWithValue({
        message: axiosError.message,
        response: axiosError.response?.data,
      });
    }
  },
);

// Staff Signup Function
interface StaffSignupParams {
  firstName: string;
  lastName: string;
  emailAddress: string;
  password: string;
  role: 'Nurse' | 'Receptionist' | 'Lab Technician';
  phoneNumber?: string;
  address?: string;
}
export const staffSignup = createAsyncThunk<StaffSignupParams>(
  'staffSignup',
  async (params, thunkApi) => {
    try {
      const response = await API.post('/staff/signup', params);

      if (response) {
        Snackbar.show({
          text: 'Staff Signup Successful',
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_SHORT,
        });
      }
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      console.log('ERROR AT STAFF SIGNUP::', axiosError);

      Snackbar.show({
        text: 'Signup Failed. Please try again.',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });

      return thunkApi.rejectWithValue({
        message: axiosError.message,
        response: axiosError.response?.data,
      });
    }
  },
);

// Staff Profile Update Function
interface StaffProfileUpdateParams {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  address?: string;
  role?: 'Nurse' | 'Receptionist' | 'Lab Technician';
}
export const updateStaffProfile = createAsyncThunk<StaffProfileUpdateParams>(
  'updateStaffProfile',
  async (params, thunkApi) => {
    try {
      const response = await API.put('/staff/profile', params);

      if (response) {
        Snackbar.show({
          text: 'Profile Updated Successfully',
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_SHORT,
        });
      }
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      console.log('ERROR AT STAFF PROFILE UPDATE::', axiosError);

      Snackbar.show({
        text: 'Profile Update Failed',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });

      return thunkApi.rejectWithValue({
        message: axiosError.message,
        response: axiosError.response?.data,
      });
    }
  },
);

//logout function
export const logout = createAsyncThunk('logout', async () => {
  await AsyncStorage.removeItem('persist:root');
  await AsyncStorage.removeItem('cookie');
  await AsyncStorage.removeItem('userRole');
});
export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    resetAuthStates: state => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
    },
    setUserRole: (state, action) => {
      state.userRole = action.payload;
    },
  },
  extraReducers(builder) {
    //Doctor Login Function Cases
    builder.addCase(doctorLogin.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(doctorLogin.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isSuccess = true;
      state.userRole = 'Doctor';
      state.authData = action.payload;
      AsyncStorage.setItem('authData', JSON.stringify(state.authData));
    });
    builder.addCase(doctorLogin.rejected, state => {
      state.isLoading = false;
      state.isError = true;
    });
    //Doctor Signup Function Cases
    builder.addCase(doctorSignup.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(doctorSignup.fulfilled, state => {
      state.isLoading = false;
      state.isError = false;
      state.isSuccess = true;
    });
    builder.addCase(doctorSignup.rejected, state => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = true;
    });
    //logout Cases
    builder.addCase(logout.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(logout.fulfilled, state => {
      state.isLoading = false;
      state.userRole = null;
    });
    builder.addCase(logout.rejected, state => {
      state.isLoading = false;
      state.isError = true;
    });
    //Staff Login Function Cases
    builder.addCase(staffLogin.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(staffLogin.fulfilled, state => {
      state.isLoading = false;
      state.isSuccess = true;
      state.userRole = 'Staff';
    });
    builder.addCase(staffLogin.rejected, state => {
      state.isLoading = false;
      state.isError = true;
    });
    builder.addCase(staffSignup.pending, state => {
      state.isLoading = true;
      state.isError = false;
      state.isSuccess = false;
    });
    builder.addCase(staffSignup.fulfilled, state => {
      state.isLoading = false;
      state.isError = false;
      state.isSuccess = true;
    });
    builder.addCase(staffSignup.rejected, state => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = true;
    });

    // Staff Profile Update Cases
    builder.addCase(updateStaffProfile.pending, state => {
      state.isLoading = true;
      state.isError = false;
      state.isSuccess = false;
    });
    builder.addCase(updateStaffProfile.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isError = false;
      state.isSuccess = true;
      state.authData = action.payload;
    });
    builder.addCase(updateStaffProfile.rejected, state => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = true;
    });
  },
});

export default authSlice.reducer;
export const {resetAuthStates, setUserRole} = authSlice.actions;
