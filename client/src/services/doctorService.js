import api from './api';

export const getDoctorsApi = async (params = {}) => {
  const response = await api.get('/doctors', { params });
  return response.data;
};

export const getDoctorByIdApi = async (id) => {
  const response = await api.get(`/doctors/${id}`);
  return response.data;
};

export const createDoctorApi = async (doctorData) => {
  const response = await api.post('/doctors', doctorData);
  return response.data;
};

export const updateDoctorApi = async (id, doctorData) => {
  const response = await api.put(`/doctors/${id}`, doctorData);
  return response.data;
};
