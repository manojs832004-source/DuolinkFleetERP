import { apiClient } from '../client'
import type { ExpenseRecord, PayrollEntry, Invoice } from '../../types/finance'
import { financeMockExpenses, financeMockPayroll, financeMockInvoices } from '../../types/finance'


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

export const fetchPayrollEstimate = async (companyId: string): Promise<PayrollEntry[]> => {
  const response = await apiClient.get<PayrollEntry[]>('/payrolls/estimate', { headers: { 'x-company-id': companyId } })
  return response.data
}

export const updateExpense = async (companyId: string, id: string, expense: ExpenseRecord): Promise<void> => {
  await apiClient.put(`/expenses/${id}`, expense, { headers: { 'x-company-id': companyId } })
}

export const payInvoice = async (companyId: string, id: string): Promise<void> => {
  await apiClient.put(`/invoices/${id}/pay`, {}, { headers: { 'x-company-id': companyId } })
}

export const createInvoice = async (companyId: string, invoice: Omit<Invoice, 'id' | 'company_id'>): Promise<Invoice> => {
  const response = await apiClient.post<Invoice>('/invoices', invoice, { headers: { 'x-company-id': companyId } })
  return response.data
}
