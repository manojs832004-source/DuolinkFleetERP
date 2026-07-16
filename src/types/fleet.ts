import type { TenantContext } from './tenant-dashboard'

export type FleetVehicleStatus = 'Available' | 'In Maintenance' | 'On Trip'
export type ComplianceStatus = 'Valid' | 'Expiring in 30 Days' | 'Expiring in 15 Days' | 'Expiring in 7 Days' | 'Expired'
export type DriverStatus = 'Active' | 'Off Duty' | 'Suspended'
export type OperatorStatus = 'Available' | 'Assigned' | 'Offline'

export interface VehicleMaster {
  id: string
  vehicleNumber: string
  vehicleType: 'Truck' | 'Van' | 'Bus' | 'Trailer' | 'Pickup'
  status: FleetVehicleStatus
  rcStatus: ComplianceStatus
  insuranceStatus: ComplianceStatus
  fcStatus: ComplianceStatus
  permitStatus: ComplianceStatus
  pollutionStatus: ComplianceStatus
  assignedDriver: string | null
}

export interface DriverTripRecord {
  id: string
  route: string
  date: string
  status: 'Completed' | 'Running' | 'Missed'
  distanceKm: number
}

export interface DriverAttendanceRecord {
  presentDays: number
  absentDays: number
  lateDays: number
}

export interface DriverSalaryRecord {
  currentMonth: number
  advances: number
  deductions: number
  netPay: number
}

export interface DriverMaster {
  id: string
  name: string
  licenseNumber: string
  mobile: string
  address: string
  currentAssignedVehicle: string | null
  status: DriverStatus
  attendanceSummary: DriverAttendanceRecord
  salarySummary: DriverSalaryRecord
  tripHistory: DriverTripRecord[]
}

export interface OperatorAssignment {
  id: string
  machineName: 'Hitachi' | 'JCB' | 'Excavator' | 'Crane'
  machineCode: string
  assignmentStatus: 'Active' | 'Queued' | 'Idle'
}

export interface OperatorPerformanceMetrics {
  uptimeScore: number
  safetyScore: number
  productivityScore: number
}

export interface OperatorProfile {
  id: string
  name: string
  certificationId: string
  status: OperatorStatus
  currentMachineAssignments: OperatorAssignment[]
  attendanceSummary: DriverAttendanceRecord
  performanceMetrics: OperatorPerformanceMetrics
}

export interface FleetModuleState {
  vehicles: VehicleMaster[]
  drivers: DriverMaster[]
  operators: OperatorProfile[]
}

export interface FleetModuleProps {
  tenantContext: TenantContext
}

export const buildFleetModuleState = (tenantContext: TenantContext): FleetModuleState => {
  const companyPrefix = tenantContext.activeCompany.id.replace(/[^a-zA-Z0-9]/g, '').slice(-3).toUpperCase()

  return {
    vehicles: [
      {
        id: `${tenantContext.activeCompany.id}-veh-1`,
        vehicleNumber: `${companyPrefix}-TRK-104`,
        vehicleType: 'Truck',
        status: 'Available',
        rcStatus: 'Valid',
        insuranceStatus: 'Expiring in 15 Days',
        fcStatus: 'Valid',
        permitStatus: 'Valid',
        pollutionStatus: 'Valid',
        assignedDriver: 'Aman Verma',
      },
      {
        id: `${tenantContext.activeCompany.id}-veh-2`,
        vehicleNumber: `${companyPrefix}-VAN-221`,
        vehicleType: 'Van',
        status: 'On Trip',
        rcStatus: 'Valid',
        insuranceStatus: 'Valid',
        fcStatus: 'Valid',
        permitStatus: 'Expiring in 15 Days',
        pollutionStatus: 'Valid',
        assignedDriver: 'Neha Shah',
      },
      {
        id: `${tenantContext.activeCompany.id}-veh-3`,
        vehicleNumber: `${companyPrefix}-BUS-075`,
        vehicleType: 'Bus',
        status: 'In Maintenance',
        rcStatus: 'Valid',
        insuranceStatus: 'Valid',
        fcStatus: 'Expiring in 15 Days',
        permitStatus: 'Valid',
        pollutionStatus: 'Valid',
        assignedDriver: null,
      },
    ],
    drivers: [
      {
        id: `${tenantContext.activeCompany.id}-drv-1`,
        name: 'Aman Verma',
        licenseNumber: 'DL-IND-483920',
        mobile: '+91 98810 11322',
        address: 'Sector 21, Gurugram',
        currentAssignedVehicle: `${companyPrefix}-TRK-104`,
        status: 'Active',
        attendanceSummary: {
          presentDays: 21,
          absentDays: 2,
          lateDays: 1,
        },
        salarySummary: {
          currentMonth: 42000,
          advances: 0,
          deductions: 1200,
          netPay: 40800,
        },
        tripHistory: [
          {
            id: `${tenantContext.activeCompany.id}-drv-1-trip-1`,
            route: 'Delhi to Jaipur',
            date: '2026-06-22',
            status: 'Completed',
            distanceKm: 280,
          },
          {
            id: `${tenantContext.activeCompany.id}-drv-1-trip-2`,
            route: 'Delhi to Chandigarh',
            date: '2026-06-24',
            status: 'Running',
            distanceKm: 244,
          },
        ],
      },
      {
        id: `${tenantContext.activeCompany.id}-drv-2`,
        name: 'Neha Shah',
        licenseNumber: 'DL-IND-552618',
        mobile: '+91 98101 77240',
        address: 'Nerul, Navi Mumbai',
        currentAssignedVehicle: `${companyPrefix}-VAN-221`,
        status: 'Active',
        attendanceSummary: {
          presentDays: 19,
          absentDays: 1,
          lateDays: 3,
        },
        salarySummary: {
          currentMonth: 39000,
          advances: 0,
          deductions: 800,
          netPay: 38200,
        },
        tripHistory: [
          {
            id: `${tenantContext.activeCompany.id}-drv-2-trip-1`,
            route: 'Mumbai to Pune',
            date: '2026-06-20',
            status: 'Completed',
            distanceKm: 150,
          },
          {
            id: `${tenantContext.activeCompany.id}-drv-2-trip-2`,
            route: 'Mumbai to Nashik',
            date: '2026-06-25',
            status: 'Running',
            distanceKm: 168,
          },
        ],
      },
      {
        id: `${tenantContext.activeCompany.id}-drv-3`,
        name: 'Rohit Das',
        licenseNumber: 'DL-IND-663210',
        mobile: '+91 99718 44012',
        address: 'Rajarhat, Kolkata',
        currentAssignedVehicle: null,
        status: 'Off Duty',
        attendanceSummary: {
          presentDays: 17,
          absentDays: 4,
          lateDays: 2,
        },
        salarySummary: {
          currentMonth: 36500,
          advances: 0,
          deductions: 500,
          netPay: 36000,
        },
        tripHistory: [
          {
            id: `${tenantContext.activeCompany.id}-drv-3-trip-1`,
            route: 'Kolkata to Durgapur',
            date: '2026-06-18',
            status: 'Missed',
            distanceKm: 165,
          },
        ],
      },
    ],
    operators: [
      {
        id: `${tenantContext.activeCompany.id}-opr-1`,
        name: 'Sanjay Kumar',
        certificationId: 'OP-HIT-442',
        status: 'Assigned',
        currentMachineAssignments: [
          {
            id: `${tenantContext.activeCompany.id}-opr-1-1`,
            machineName: 'Hitachi',
            machineCode: 'HT-9001',
            assignmentStatus: 'Active',
          },
        ],
        attendanceSummary: {
          presentDays: 20,
          absentDays: 2,
          lateDays: 1,
        },
        performanceMetrics: {
          uptimeScore: 96,
          safetyScore: 98,
          productivityScore: 92,
        },
      },
      {
        id: `${tenantContext.activeCompany.id}-opr-2`,
        name: 'Priya Nair',
        certificationId: 'OP-JCB-239',
        status: 'Available',
        currentMachineAssignments: [
          {
            id: `${tenantContext.activeCompany.id}-opr-2-1`,
            machineName: 'JCB',
            machineCode: 'JCB-3084',
            assignmentStatus: 'Queued',
          },
          {
            id: `${tenantContext.activeCompany.id}-opr-2-2`,
            machineName: 'Crane',
            machineCode: 'CRN-7740',
            assignmentStatus: 'Idle',
          },
        ],
        attendanceSummary: {
          presentDays: 22,
          absentDays: 0,
          lateDays: 0,
        },
        performanceMetrics: {
          uptimeScore: 99,
          safetyScore: 97,
          productivityScore: 95,
        },
      },
      {
        id: `${tenantContext.activeCompany.id}-opr-3`,
        name: 'Arjun Singh',
        certificationId: 'OP-EXC-118',
        status: 'Offline',
        currentMachineAssignments: [
          {
            id: `${tenantContext.activeCompany.id}-opr-3-1`,
            machineName: 'Excavator',
            machineCode: 'EXC-5521',
            assignmentStatus: 'Idle',
          },
        ],
        attendanceSummary: {
          presentDays: 18,
          absentDays: 3,
          lateDays: 2,
        },
        performanceMetrics: {
          uptimeScore: 90,
          safetyScore: 93,
          productivityScore: 88,
        },
      },
    ],
  }
}
