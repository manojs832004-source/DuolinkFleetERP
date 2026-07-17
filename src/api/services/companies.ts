import { apiClient } from '../client'

export interface CompanyProfileDto {
  id: string
  name: string
  status: string
  subscriptionTier: string
  members: number
  drivers: number
  operators: number
  vehicles: number
  monthlyRevenue: number
  permissionsScore: number
  lastSync: string
}

export interface CompanyCreateDto {
  name: string
  adminEmail: string
  adminPassword?: string
  domain: string
  status: string
  subscriptionTier: string
}

export const fetchCompanies = async (): Promise<CompanyProfileDto[]> => {
  const response = await apiClient.get<CompanyProfileDto[]>('/companies')
  return response.data
}

export const createCompany = async (payload: CompanyCreateDto): Promise<CompanyProfileDto> => {
  const response = await apiClient.post<CompanyProfileDto>('/companies', payload)
  return response.data
}
