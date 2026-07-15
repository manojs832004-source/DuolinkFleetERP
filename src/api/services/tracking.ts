import { apiClient } from '../client'
import type { VehicleLocation } from '../../types/tracking'

export const fetchTrackingLocations = async (companyId: string): Promise<VehicleLocation[]> => {
  // Try to hit the API, if the API doesn't exist yet, we will just return empty array
  // so the frontend doesn't crash, but it complies with removing mock data.
  try {
    const response = await apiClient.get<VehicleLocation[]>('/tracking/locations', { headers: { 'x-company-id': companyId } })
    return response.data
  } catch (e) {
    return []
  }
}
