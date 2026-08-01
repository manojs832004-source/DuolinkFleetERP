import { apiClient } from '../client'
import type { Customer, CustomerContract } from '../../types/customer'

export const getCustomers = async (companyId: string, status?: string, search?: string): Promise<Customer[]> => {
  const params = new URLSearchParams()
  if (status) params.append('status', status)
  if (search) params.append('search', search)

  const response = await apiClient.get<Customer[]>(`/customers?${params.toString()}`, {
    headers: { 'x-company-id': companyId }
  })
  return response.data
}

export const getCustomer = async (companyId: string, id: string): Promise<Customer> => {
  const response = await apiClient.get<Customer>(`/customers/${id}`, {
    headers: { 'x-company-id': companyId }
  })
  return response.data
}

export const createCustomer = async (companyId: string, customer: Omit<Customer, 'id' | 'contracts'>): Promise<Customer> => {
  const response = await apiClient.post<Customer>('/customers', customer, {
    headers: { 'x-company-id': companyId }
  })
  return response.data
}

export const updateCustomer = async (companyId: string, id: string, customer: Omit<Customer, 'contracts'>): Promise<void> => {
  await apiClient.put(`/customers/${id}`, customer, {
    headers: { 'x-company-id': companyId }
  })
}

export const toggleCustomerStatus = async (companyId: string, id: string): Promise<{ status: string }> => {
  const response = await apiClient.put<{ status: string }>(`/customers/${id}/status`, {}, {
    headers: { 'x-company-id': companyId }
  })
  return response.data
}

export const addCustomerContract = async (companyId: string, customerId: string, contract: Omit<CustomerContract, 'id' | 'customerId'>): Promise<CustomerContract> => {
  const response = await apiClient.post<CustomerContract>(`/customers/${customerId}/contracts`, contract, {
    headers: { 'x-company-id': companyId }
  })
  return response.data
}
