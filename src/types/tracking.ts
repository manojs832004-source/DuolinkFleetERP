export type IgnitionStatus = 'On' | 'Off'
export type VehicleStatus = 'Moving' | 'Idling' | 'Stopped'
export type TrackingTripStatus = 'In Transit' | 'Delayed' | 'On Schedule' | 'Unassigned'

export interface GPSTelemetry {
  latitude: number
  longitude: number
  speedKmh: number
  headingDegrees: number
  lastUpdated: string
}

export interface VehicleLocation {
  id: string
  company_id: string
  vehicleIdentifier: string
  assignedDriver: string | null
  activeRoute: string | null
  ignition: IgnitionStatus
  status: VehicleStatus
  tripStatus: TrackingTripStatus
  telemetry: GPSTelemetry
  recentSpeedChanges: number[]
}

export interface LiveTrackingState {
  vehicles: VehicleLocation[]
  selectedVehicleId: string | null
}

export const trackingMockLocations: VehicleLocation[] = [
  {
    id: 'loc-001',
    company_id: 'cmp-101',
    vehicleIdentifier: 'MH12-TRK-9012',
    assignedDriver: 'Rajesh Kumar',
    activeRoute: 'Mumbai -> Pune Highway',
    ignition: 'On',
    status: 'Moving',
    tripStatus: 'On Schedule',
    telemetry: {
      latitude: 18.7512,
      longitude: 73.4021,
      speedKmh: 65,
      headingDegrees: 110,
      lastUpdated: new Date().toISOString(),
    },
    recentSpeedChanges: [55, 60, 62, 65, 65],
  },
  {
    id: 'loc-002',
    company_id: 'cmp-101',
    vehicleIdentifier: 'MH14-VAN-4421',
    assignedDriver: 'Suresh Patil',
    activeRoute: 'Pune Local Distribution',
    ignition: 'On',
    status: 'Idling',
    tripStatus: 'Delayed',
    telemetry: {
      latitude: 18.5204,
      longitude: 73.8567,
      speedKmh: 0,
      headingDegrees: 45,
      lastUpdated: new Date().toISOString(),
    },
    recentSpeedChanges: [20, 15, 5, 0, 0],
  },
  {
    id: 'loc-003',
    company_id: 'cmp-101',
    vehicleIdentifier: 'MH12-TRK-8811',
    assignedDriver: null,
    activeRoute: null,
    ignition: 'Off',
    status: 'Stopped',
    tripStatus: 'Unassigned',
    telemetry: {
      latitude: 19.0760,
      longitude: 72.8777,
      speedKmh: 0,
      headingDegrees: 0,
      lastUpdated: new Date().toISOString(),
    },
    recentSpeedChanges: [0, 0, 0, 0, 0],
  },
]
