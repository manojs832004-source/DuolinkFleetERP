import type { CompanyProfile } from './company'

export interface CompanyDashboardMetrics {
  vehicleCount: number
  driverCount: number
  runningTrips: number
  pendingExpenses: number
}

export interface FleetAlertItem {
  id: string
  category: 'Compliance' | 'Maintenance' | 'Finance'
  severity: 'High' | 'Medium' | 'Low'
  title: string
  description: string
  timestamp: string
}

export interface TenantContext {
  activeCompany: CompanyProfile
  metrics: CompanyDashboardMetrics
  alerts: FleetAlertItem[]
  status: 'Active' | 'Suspended'
}
