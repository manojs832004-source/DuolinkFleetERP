export type CompanyStatus = 'Active' | 'Suspended'
export type CompanyTier = 'Starter' | 'Growth' | 'Enterprise'

export interface CompanyProfile {
  id: string
  name: string
  status: CompanyStatus
  subscriptionTier: CompanyTier
  members: number
  drivers: number
  operators: number
  vehicles: number
  monthlyRevenue: number
  permissionsScore: number
  lastSync: string
}

export interface CompanyHubTabState {
  activeTab: 'Overview' | 'Members' | 'Drivers' | 'Operators' | 'Vehicles' | 'Subscription' | 'Permissions' | 'Logs'
}

export interface AuditLogEntry {
  id: string
  companyId: string
  user: string
  action: 'login' | 'logout' | 'create' | 'update' | 'delete' | 'approve' | 'reject'
  timestamp: string
  description: string
}

export interface CompanyFormInput {
  name: string
  adminEmail: string
  adminPassword?: string
  domain: string
  subscriptionTier: CompanyTier
  status: CompanyStatus
}

export const companyProfilesMock: CompanyProfile[] = [
  {
    id: 'cmp-101',
    name: 'Aster Logistics',
    status: 'Active',
    subscriptionTier: 'Enterprise',
    members: 84,
    drivers: 356,
    operators: 34,
    vehicles: 520,
    monthlyRevenue: 68200,
    permissionsScore: 97,
    lastSync: '2026-06-25T05:00:00Z',
  },
  {
    id: 'cmp-102',
    name: 'BlueRoute Transit',
    status: 'Active',
    subscriptionTier: 'Growth',
    members: 39,
    drivers: 168,
    operators: 18,
    vehicles: 128,
    monthlyRevenue: 31600,
    permissionsScore: 92,
    lastSync: '2026-06-25T04:20:00Z',
  },
  {
    id: 'cmp-103',
    name: 'Cargo Nexus',
    status: 'Suspended',
    subscriptionTier: 'Starter',
    members: 15,
    drivers: 42,
    operators: 6,
    vehicles: 24,
    monthlyRevenue: 8200,
    permissionsScore: 64,
    lastSync: '2026-06-24T22:40:00Z',
  },
  {
    id: 'cmp-104',
    name: 'Delta Haul Systems',
    status: 'Active',
    subscriptionTier: 'Growth',
    members: 41,
    drivers: 174,
    operators: 20,
    vehicles: 152,
    monthlyRevenue: 35800,
    permissionsScore: 94,
    lastSync: '2026-06-25T03:56:00Z',
  },
]

export const auditLogsMock: AuditLogEntry[] = [
  {
    id: 'log-1',
    companyId: 'cmp-101',
    user: 'Nina Patel',
    action: 'login',
    timestamp: '2026-06-25T04:56:00Z',
    description: 'Authenticated through SSO with security policy profile enterprise-a.',
  },
  {
    id: 'log-2',
    companyId: 'cmp-101',
    user: 'Nina Patel',
    action: 'create',
    timestamp: '2026-06-25T04:57:00Z',
    description: 'Created vehicle asset VHC-8042 and attached telematics profile TP-12.',
  },
  {
    id: 'log-3',
    companyId: 'cmp-101',
    user: 'Owen Hayes',
    action: 'update',
    timestamp: '2026-06-25T04:58:00Z',
    description: 'Updated operator shift policy for hub region west-2.',
  },
  {
    id: 'log-4',
    companyId: 'cmp-101',
    user: 'Nina Patel',
    action: 'approve',
    timestamp: '2026-06-25T04:59:00Z',
    description: 'Approved quarterly compliance checklist for safety controls.',
  },
  {
    id: 'log-5',
    companyId: 'cmp-102',
    user: 'Maya Chen',
    action: 'login',
    timestamp: '2026-06-25T04:30:00Z',
    description: 'Authenticated with passwordless email verification.',
  },
  {
    id: 'log-6',
    companyId: 'cmp-102',
    user: 'Maya Chen',
    action: 'delete',
    timestamp: '2026-06-25T04:36:00Z',
    description: 'Deleted deprecated operator role template OPS-legacy.',
  },
  {
    id: 'log-7',
    companyId: 'cmp-102',
    user: 'Harold Kim',
    action: 'reject',
    timestamp: '2026-06-25T04:41:00Z',
    description: 'Rejected permission escalation request due to policy violation.',
  },
  {
    id: 'log-8',
    companyId: 'cmp-103',
    user: 'Ava Morris',
    action: 'logout',
    timestamp: '2026-06-24T22:43:00Z',
    description: 'Session terminated by admin policy after suspension event.',
  },
]
