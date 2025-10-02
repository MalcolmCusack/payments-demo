import axios from 'axios';
import type { PaymentDTO, FilterParams } from './types';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

export const fetchPayments = async (params: FilterParams = {}): Promise<PaymentDTO[]> => {
  const searchParams = new URLSearchParams();
  
  if (params.after) searchParams.append('after', params.after);
  if (params.before) searchParams.append('before', params.before);
  if (params.recipient) searchParams.append('recipient', params.recipient);
  
  const queryString = searchParams.toString();
  const url = queryString ? `/payments?${queryString}` : '/payments';
  
  const response = await api.get<PaymentDTO[]>(url);
  return response.data;
};

export const checkHealth = async (): Promise<{ ok: boolean }> => {
  const response = await api.get<{ ok: boolean }>('/health');
  return response.data;
};
