import { apiClient } from '../client'
import type { MaintenanceRecord } from '../../types/maintenance'
import { maintenanceMockRecords } from '../../types/maintenance'

export const fetchMaintenanceRecords = async (companyId: string): Promise<MaintenanceRecord[]> => {
  const response = await apiClient.get<MaintenanceRecord[]>('/maintenancelogs', { headers: { 'x-company-id': companyId } })
  return response.data
}

export const createMaintenanceRecord = async (companyId: string, payload: Omit<MaintenanceRecord, 'id' | 'company_id'>): Promise<MaintenanceRecord> => {
  const response = await apiClient.post<MaintenanceRecord>('/maintenancelogs', payload, { headers: { 'x-company-id': companyId } })
  return response.data
}

export const completeMaintenanceRecord = async (companyId: string, logId: string): Promise<void> => {
  await apiClient.post('/maintenance/complete', { maintenanceLogId: logId, status: 'Completed' }, { headers: { 'x-company-id': companyId } })
}

export const fetchVendors = async (companyId: string): Promise<any[]> => {
  const response = await apiClient.get<any[]>('/vendors', { headers: { 'x-company-id': companyId } })
  return response.data
}

export const createVendor = async (companyId: string, payload: any): Promise<any> => {
  const response = await apiClient.post<any>('/vendors', payload, { headers: { 'x-company-id': companyId } })
  return response.data
}
