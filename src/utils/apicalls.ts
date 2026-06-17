import axios, { AxiosInstance } from 'axios';

const finmoAxios: AxiosInstance = axios.create();

const finmoAuth =
  'Basic ' +
  Buffer.from(
    process.env.ACCESS_KEY + ':' + process.env.SECRET_KEY
  ).toString('base64');

finmoAxios.interceptors.request.use(
  (config: any) => {
    config.baseURL = process.env.FINMO_URL
    config.headers['Content-Type'] = 'application/json'
    config.headers['Authorization'] = finmoAuth
    return config
  },
  error => Promise.reject(error)
)

export default {
  finmoAxios,
};
