import api from './api';

export const getHospitalsApi = async (params = {}) => {
  const response = await api.get('/hospitals', { params });
  return response.data;
};

export const getHospitalByIdApi = async (id) => {
  const response = await api.get(`/hospitals/${id}`);
  return response.data;
};
