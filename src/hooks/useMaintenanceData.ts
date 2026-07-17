import { useState, useCallback } from 'react'
import { apiClient } from '../api/client'
import type { MaintenanceRecord } from '../types/maintenance'
import { toast } from 'sonner'

export function useMaintenanceData() {
  const [data, setData] = useState<MaintenanceRecord[]>([])
  const [loading, setLoading] = useState(false)

  const fetchMaintenanceLogs = useCallback(async () => {
    setLoading(true)
    try {
      const response = await apiClient.get<MaintenanceRecord[]>('/maintenancelogs')
      setData(response.data)
    } catch (error) {
      toast.error('Failed to fetch maintenance logs')
    } finally {
      setLoading(false)
    }
  }, [])

  const updateMaintenanceStatus = useCallback(async (id: string, status: string) => {
    try {
      await apiClient.put(`/maintenance/${id}`, status)
      toast.success('Maintenance status updated')
      await fetchMaintenanceLogs()
    } catch (error) {
      toast.error('Failed to update maintenance status')
      throw error
    }
  }, [fetchMaintenanceLogs])

  return { data, loading, fetchMaintenanceLogs, updateMaintenanceStatus }
}
