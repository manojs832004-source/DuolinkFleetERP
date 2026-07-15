import { apiClient } from '../client'
import type { ExpenseRecord, PayrollEntry, Invoice } from '../../types/finance'
import { financeMockExpenses, financeMockPayroll, financeMockInvoices } from '../../types/finance'

// Note: In a true API integration, these functions would execute the apiClient.get() requests.
// For now, we are simulating the API delay and returning the mock data to keep the frontend running smoothly
// while architecturally setting up React Query to consume these as if they were real endpoints.

export const fetchExpenses = async (companyId: string): Promise<ExpenseRecord[]> => {
  const response = await apiClient.get<ExpenseRecord[]>('/expenses', { headers: { 'x-company-id': companyId } })
  return response.data
}

export const fetchPayroll = async (companyId: string): Promise<PayrollEntry[]> => {
  const response = await apiClient.get<PayrollEntry[]>('/payrolls', { headers: { 'x-company-id': companyId } })
  return response.data
}

export const fetchInvoices = async (companyId: string): Promise<Invoice[]> => {
  const response = await apiClient.get<Invoice[]>('/invoices', { headers: { 'x-company-id': companyId } })
  return response.data
}
