import { apiClient } from '../client'
import type { DispatchAsset, TripRecord } from '../../types/operations'

export const fetchVehicles = async (companyId: string): Promise<any[]> => {
  const response = await apiClient.get<any[]>('/vehicles', { headers: { 'x-company-id': companyId } })
  return response.data
}

export const fetchDrivers = async (companyId: string): Promise<any[]> => {
  const response = await apiClient.get<any[]>('/drivers', { headers: { 'x-company-id': companyId } })
  return response.data
}

export const fetchOperators = async (companyId: string): Promise<any[]> => {
  const response = await apiClient.get<any[]>('/operators', { headers: { 'x-company-id': companyId } })
  return response.data
}

export const fetchTrips = async (companyId: string): Promise<TripRecord[]> => {
  const response = await apiClient.get<TripRecord[]>('/trips', { headers: { 'x-company-id': companyId } })
  return response.data
}
