import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  withCredentials: true,
});

axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      window.dispatchEvent(new Event('medisafe:expired'));
    }
    return Promise.reject({
      message:
        error.response?.data?.message ||
        error.message ||
        'Unknown error occurred',
      status: error.response?.status,
      data: error.response?.data,
    });
  }
);

export default axiosInstance;
