import axios from 'axios';
const localhost = 'http://192.168.0.5:8000';
const serverhost = 'http://147.93.97.100';
export const API = axios.create({
  baseURL: 'http://192.168.0.100:8000',
});
