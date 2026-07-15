export interface Vendor {
  id: string
  company_id: string
  name: string
  specialty: string
  contactEmail: string
  contactPhone: string
}

export interface AssetMetrics {
  id: string
  company_id: string
  assetId: string
  type: 'Standard' | 'Heavy Machinery'
  makeAndModel: string
  totalMaintenanceSpend: number
  lastServiceDate: string
  nextScheduledService: string
}

export interface MaintenanceRecord {
  id: string
  company_id: string
  assetId: string
  assetType: 'Standard' | 'Heavy Machinery'
  eventType: 'Service' | 'Repair' | 'Breakdown'
  vendorId: string
  date: string
  status: 'Scheduled' | 'In Progress' | 'Completed'
  totalCost: number
  description: string
}

export const maintenanceMockVendors: Vendor[] = [
  { id: 'V-001', company_id: 'C-01', name: 'AutoCare Pro', specialty: 'General Service', contactEmail: 'service@autocarepro.com', contactPhone: '555-0101' },
  { id: 'V-002', company_id: 'C-01', name: 'Heavy Duty Fixes', specialty: 'Heavy Machinery', contactEmail: 'repairs@heavydutyfixes.com', contactPhone: '555-0202' },
]

export const maintenanceMockRecords: MaintenanceRecord[] = [
  { id: 'M-101', company_id: 'C-01', assetId: 'VH-012', assetType: 'Standard', eventType: 'Service', vendorId: 'V-001', date: '2026-07-05', status: 'Scheduled', totalCost: 1500, description: 'Routine 10k mile service' },
  { id: 'M-102', company_id: 'C-01', assetId: 'JCB-4X', assetType: 'Heavy Machinery', eventType: 'Repair', vendorId: 'V-002', date: '2026-07-01', status: 'In Progress', totalCost: 8500, description: 'Hydraulic pump replacement' },
  { id: 'M-103', company_id: 'C-01', assetId: 'HIT-ZAXIS', assetType: 'Heavy Machinery', eventType: 'Breakdown', vendorId: 'V-002', date: '2026-06-28', status: 'Completed', totalCost: 12000, description: 'Engine overhaul' },
  { id: 'M-104', company_id: 'C-02', assetId: 'VH-055', assetType: 'Standard', eventType: 'Repair', vendorId: 'V-001', date: '2026-07-02', status: 'Scheduled', totalCost: 400, description: 'Brake pad replacement' },
]

export const maintenanceMockMetrics: AssetMetrics[] = [
  { id: 'AM-01', company_id: 'C-01', assetId: 'VH-012', type: 'Standard', makeAndModel: 'Ford Transit', totalMaintenanceSpend: 4500, lastServiceDate: '2026-01-15', nextScheduledService: '2026-07-15' },
  { id: 'AM-02', company_id: 'C-01', assetId: 'JCB-4X', type: 'Heavy Machinery', makeAndModel: 'JCB 3CX', totalMaintenanceSpend: 15000, lastServiceDate: '2026-05-20', nextScheduledService: '2026-11-20' },
  { id: 'AM-03', company_id: 'C-01', assetId: 'HIT-ZAXIS', type: 'Heavy Machinery', makeAndModel: 'Hitachi Zaxis', totalMaintenanceSpend: 32000, lastServiceDate: '2026-06-28', nextScheduledService: '2026-12-28' },
]
