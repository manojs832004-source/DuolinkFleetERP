export type TripStatus = 'Assigned' | 'Running' | 'Completed' | 'Cancelled'

export interface TripRecord {
  id: string
  company_id: string
  tripId: string
  customerId: string
  customerName: string
  assignedVehicle: string
  assignedDriver: string
  status: TripStatus
  dateOfExecution: string
}

export interface DispatchAsset {
  id: string
  company_id: string
  assetType: 'Vehicle' | 'Driver'
  name: string
  identifier: string
  isAvailable: boolean
}

export interface OperationsState {
  activeTrips: TripRecord[]
  availableAssets: DispatchAsset[]
}

export const operationsMockTrips: TripRecord[] = [
  {
    id: 'trp-001',
    company_id: 'cmp-101',
    tripId: 'TRP-10024',
    customerId: 'cust-001',
    customerName: 'North Axis Retail Group',
    assignedVehicle: 'MH12-TRK-9012',
    assignedDriver: 'Rajesh Kumar',
    status: 'Running',
    dateOfExecution: '2026-07-01',
  },
  {
    id: 'trp-002',
    company_id: 'cmp-101',
    tripId: 'TRP-10025',
    customerId: 'cust-002',
    customerName: 'MetroBuild Industrial',
    assignedVehicle: 'MH14-VAN-4421',
    assignedDriver: 'Suresh Patil',
    status: 'Assigned',
    dateOfExecution: '2026-07-02',
  },
  {
    id: 'trp-003',
    company_id: 'cmp-101',
    tripId: 'TRP-10026',
    customerId: 'cust-001',
    customerName: 'North Axis Retail Group',
    assignedVehicle: 'MH12-TRK-8811',
    assignedDriver: 'Amit Sharma',
    status: 'Completed',
    dateOfExecution: '2026-06-28',
  },
  {
    id: 'trp-004',
    company_id: 'cmp-101',
    tripId: 'TRP-10027',
    customerId: 'cust-002',
    customerName: 'MetroBuild Industrial',
    assignedVehicle: 'MH02-TRK-1192',
    assignedDriver: 'Vikram Singh',
    status: 'Cancelled',
    dateOfExecution: '2026-06-30',
  }
]

export const operationsMockAssets: DispatchAsset[] = [
  { id: 'ast-v1', company_id: 'cmp-101', assetType: 'Vehicle', name: 'Volvo FH16', identifier: 'MH12-TRK-9901', isAvailable: true },
  { id: 'ast-v2', company_id: 'cmp-101', assetType: 'Vehicle', name: 'Tata Signa', identifier: 'MH14-TRK-2210', isAvailable: true },
  { id: 'ast-v3', company_id: 'cmp-101', assetType: 'Vehicle', name: 'Ashok Leyland', identifier: 'MH02-TRK-5532', isAvailable: false },
  { id: 'ast-v4', company_id: 'cmp-101', assetType: 'Vehicle', name: 'Mahindra Furio', identifier: 'MH12-VAN-8801', isAvailable: true },
  { id: 'ast-d1', company_id: 'cmp-101', assetType: 'Driver', name: 'Manoj Tiwari', identifier: 'DL-882910', isAvailable: true },
  { id: 'ast-d2', company_id: 'cmp-101', assetType: 'Driver', name: 'Arun Yadav', identifier: 'DL-991203', isAvailable: true },
  { id: 'ast-d3', company_id: 'cmp-101', assetType: 'Driver', name: 'Sunil Gavaskar', identifier: 'DL-110293', isAvailable: false },
]
