import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {API} from '../../../api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AxiosError} from 'axios';
import Snackbar from 'react-native-snackbar';
import {COLORS} from '../../../theme/theme';

export interface InitialState {
  profileData: any;
  searchedPatientData: any;
  allPatients: any[];
  pagination: {totalPages: number} | null;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
  errorMessage: string | null;
}

const initialState: InitialState = {
  profileData: undefined,
  searchedPatientData: undefined,
  allPatients: [],
  pagination: null,
  isLoading: false,
  isSuccess: false,
  isError: false,
  errorMessage: null,
};

//Get Doctor Profile Function
export const getDoctorProfile = createAsyncThunk(
  'getDoctorProfile',
  async () => {
    try {
      const cookie = await AsyncStorage.getItem('cookie');

      const response = await API.get('/doctor/profile', {
        headers: {
          Cookie: JSON.parse(cookie || '{}'),
        },
      });
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      console.log('ERROR AT GET DOCTOR PROFILE::', axiosError.response?.data);
    }
  },
);
//Search User Function
interface SearchUserParams {
  name: string;
}
export const searchUser = createAsyncThunk<SearchUserParams>(
  'searchUser',
  async (params, thunkApi) => {
    try {
      const cookie = await AsyncStorage.getItem('cookie');
      const response = await API.post('/doctor/searchUser', params, {
        headers: {
          Cookie: JSON.parse(cookie || '{}'),
        },
      });
      if (response) {
        Snackbar.show({
          text: 'Users found',
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_SHORT,
        });
      }
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      console.log('ERROR AT SEARCH USER::', axiosError.message);
      Snackbar.show({
        text: 'No users found.',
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

//Create User Function
interface CreateUserParams {
  firstName: string;
  lastName: string;
  gender: string;
  mobileNumber: string;
  dateOfBirth: Date;
  age: number;
}
export const createUser = createAsyncThunk<CreateUserParams>(
  'createUser',
  async (params, thunkApi) => {
    try {
      const cookie = await AsyncStorage.getItem('cookie');
      const response = await API.post('/doctor/createUser', params, {
        headers: {
          Cookie: JSON.parse(cookie || '{}'),
        },
      });
      if (response) {
        Snackbar.show({
          text: 'Patient created successfully',
          textColor: COLORS.White,
          backgroundColor: COLORS.Green,
          duration: Snackbar.LENGTH_SHORT,
        });
      }
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      console.log('ERROR AT CREATE USER::', axiosError.message);
      return thunkApi.rejectWithValue({
        message: axiosError.message,
        response: axiosError.response?.data,
      });
    }
  },
);

// Get All Users Function
interface GetAllUsersParams {
  page: number;
  limit: number;
}

export const getAllUsers = createAsyncThunk(
  'getAllUsers',
  async ({page, limit}: GetAllUsersParams, thunkApi) => {
    try {
      const cookie = await AsyncStorage.getItem('cookie');

      if (!cookie) {
        return thunkApi.rejectWithValue({
          message: 'No authentication cookie found',
        });
      }

      const response = await API.get(
        `/user/getAllUsers?page=${page}&limit=${limit}`,
        {
          headers: {
            Cookie: JSON.parse(cookie || '{}'),
          },
        },
      );

      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      console.error('ERROR AT GET ALL USERS::', axiosError.message);

      return thunkApi.rejectWithValue({
        message: axiosError.message,
        response: axiosError.response?.data || null,
      });
    }
  },
);

export const doctorSlice = createSlice({
  name: 'doctor',
  initialState,
  reducers: {
    resetSearchStates: state => {
      state.searchedPatientData = undefined;
      state.isLoading = false;
      state.isError = false;
      state.isError = false;
    },
  },
  extraReducers(builder) {
    builder.addCase(getDoctorProfile.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(getDoctorProfile.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isSuccess = true;
      state.profileData = action.payload;
    });
    builder.addCase(getDoctorProfile.rejected, (state, action) => {
      state.isLoading = false;
      state.isError = true;
    });

    builder.addCase(searchUser.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(searchUser.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isSuccess = true;
      state.searchedPatientData = action.payload;
    });
    builder.addCase(searchUser.rejected, (state, action) => {
      state.isLoading = false;
      state.isError = true;
    });

    builder.addCase(createUser.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(createUser.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isSuccess = true;
    });
    builder.addCase(createUser.rejected, (state, action) => {
      state.isLoading = false;
      state.isError = true;
    });
    builder.addCase(getAllUsers.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(getAllUsers.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isSuccess = true;
      if (action.meta.arg.page === 1) {
        state.allPatients = action.payload.users;
      } else {
        state.allPatients = [...state.allPatients, ...action.payload.users];
      }
      state.pagination = action.payload.pagination;
    });
    builder.addCase(getAllUsers.rejected, (state, action) => {
      state.isLoading = false;
      state.isError = true;
    });
  },
});

export default doctorSlice.reducer;
export const {resetSearchStates} = doctorSlice.actions;
