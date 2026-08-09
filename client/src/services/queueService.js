import api from './api';

export const bookTokenApi = async (bookingData) => {
  const response = await api.post('/queue/book', bookingData);
  return response.data;
};

export const getTodayQueueApi = async (doctorId, date, session) => {
  const params = {};
  if (date) params.date = date;
  if (session) params.session = session;
  const response = await api.get(`/queue/today/${doctorId}`, { params });
  return response.data;
};

export const getTokenStatusApi = async (tokenId) => {
  const response = await api.get(`/queue/status/${tokenId}`);
  return response.data;
};

export const callPatientApi = async (tokenId) => {
  const response = await api.put(`/queue/${tokenId}/call`);
  return response.data;
};

export const startConsultationApi = async (tokenId) => {
  const response = await api.put(`/queue/${tokenId}/start`);
  return response.data;
};

export const completePatientApi = async (tokenId) => {
  const response = await api.put(`/queue/${tokenId}/complete`);
  return response.data;
};

export const skipPatientApi = async (tokenId) => {
  const response = await api.put(`/queue/${tokenId}/skip`);
  return response.data;
};

export const cancelTokenApi = async (tokenId) => {
  const response = await api.put(`/queue/${tokenId}/cancel`);
  return response.data;
};

export const getPatientAppointmentsApi = async () => {
  const response = await api.get('/patients/appointments');
  return response.data;
};

export const getPatientActiveQueueApi = async () => {
  const response = await api.get('/patients/queue');
  return response.data;
};
