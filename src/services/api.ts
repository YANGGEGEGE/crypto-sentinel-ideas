import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  },
);

// Health Check
export const getHealth = () => api.get('/health');

// 获取系统信息
export const getInfo = () => api.get('/info');

// 监控相关
export const getMonitorStatus = () => api.get('/monitor/status');
export const getCurrentPrices = () => api.get('/monitor/prices');
export const startMonitoring = (symbols: string[]) => 
  api.post('/monitor/start', { symbols });
export const stopMonitoring = () => api.post('/monitor/stop');

// 告警相关
export const sendTestAlert = (message?: string) => 
  api.post('/alert/test', { message });

// 合约相关
export const getFuturesPositions = () => api.get('/monitor/futures/positions');
export const getFuturesStatus = () => api.get('/monitor/futures/status');
export const getFuturesAnalytics = () => api.get('/monitor/futures/analytics');
export const startFuturesMonitoring = () => api.post('/monitor/futures/start');
export const stopFuturesMonitoring = () => api.post('/monitor/futures/stop');

export default api;

