import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://localhost:5000',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Something went wrong.';
    console.error('API Error:', message);
    return Promise.reject(new Error(message));
  }
);

export default axiosClient;
