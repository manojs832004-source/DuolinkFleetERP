import { apiClient } from '../client'
import type { CustomerMaster, CustomerRateConfig, CustomerRevenueSummary, CustomerTripRecord } from '../../types/customer'

export const fetchCustomers = async (companyId: string): Promise<CustomerMaster[]> => {
  const response = await apiClient.get<CustomerMaster[]>('/customers', { headers: { 'x-company-id': companyId } })
  return response.data
}
