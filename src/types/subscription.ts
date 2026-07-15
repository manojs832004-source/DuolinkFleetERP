export interface SubscriptionTier {
  name: 'Starter' | 'Growth' | 'Enterprise'
  activeSubscriptions: number
  priceMonthly: number | 'Custom'
  limits: {
    vehicles: number | 'Unlimited'
    drivers: number | 'Unlimited'
    operators: number | 'Unlimited'
    users: number | 'Unlimited'
  }
  renewalRate: number
  metadata: {
    includedSupport: string
    billingCycle: string
    seatPolicy: string
  }
}

export interface RevenueTransaction {
  id: string
  companyName: string
  tier: 'Starter' | 'Growth' | 'Enterprise'
  amount: number
  status: 'Success' | 'Pending' | 'Failed'
  timestamp: string
  channel: 'Card' | 'ACH' | 'Invoice'
  description: string
}

export interface GlobalSettings {
  systemName: string
  subscriptionPricingLock: boolean
  autoRenewalsEnabled: boolean
  billingNotificationsEnabled: boolean
  complianceValidationEnabled: boolean
  auditRetentionDays: number
  maxTrialDays: number
  renewalReminderDays: number[]
  notificationTriggers: {
    paymentSuccess: boolean
    paymentFailure: boolean
    renewalUpcoming: boolean
    subscriptionSuspended: boolean
  }
}

export const subscriptionTierMockData: SubscriptionTier[] = [
  {
    name: 'Starter',
    activeSubscriptions: 94,
    priceMonthly: 249,
    limits: {
      vehicles: 10,
      drivers: 15,
      operators: 5,
      users: 5,
    },
    renewalRate: 88,
    metadata: {
      includedSupport: 'Email support',
      billingCycle: 'Monthly',
      seatPolicy: 'Single admin seat included',
    },
  },
  {
    name: 'Growth',
    activeSubscriptions: 49,
    priceMonthly: 799,
    limits: {
      vehicles: 50,
      drivers: 75,
      operators: 20,
      users: 15,
    },
    renewalRate: 93,
    metadata: {
      includedSupport: 'Priority support',
      billingCycle: 'Monthly or annual',
      seatPolicy: 'Expanded admin access',
    },
  },
  {
    name: 'Enterprise',
    activeSubscriptions: 18,
    priceMonthly: 'Custom',
    limits: {
      vehicles: 'Unlimited',
      drivers: 'Unlimited',
      operators: 'Unlimited',
      users: 'Unlimited',
    },
    renewalRate: 97,
    metadata: {
      includedSupport: 'Dedicated success manager',
      billingCycle: 'Annual contract',
      seatPolicy: 'Unlimited organizational seats',
    },
  },
]

export const revenueTransactionsMock: RevenueTransaction[] = [
  {
    id: 'txn-9001',
    companyName: 'Aster Logistics',
    tier: 'Enterprise',
    amount: 25000,
    status: 'Success',
    timestamp: '2026-06-25T05:20:00Z',
    channel: 'Invoice',
    description: 'Annual enterprise renewal and support retainer.',
  },
  {
    id: 'txn-9002',
    companyName: 'BlueRoute Transit',
    tier: 'Growth',
    amount: 799,
    status: 'Success',
    timestamp: '2026-06-25T04:55:00Z',
    channel: 'Card',
    description: 'Monthly growth tier subscription charge.',
  },
  {
    id: 'txn-9003',
    companyName: 'Cargo Nexus',
    tier: 'Starter',
    amount: 249,
    status: 'Pending',
    timestamp: '2026-06-25T04:42:00Z',
    channel: 'ACH',
    description: 'Payment awaiting bank settlement confirmation.',
  },
  {
    id: 'txn-9004',
    companyName: 'Delta Haul Systems',
    tier: 'Growth',
    amount: 799,
    status: 'Failed',
    timestamp: '2026-06-25T04:18:00Z',
    channel: 'Card',
    description: 'Card authorization declined by issuing bank.',
  },
  {
    id: 'txn-9005',
    companyName: 'Summit Freight Group',
    tier: 'Enterprise',
    amount: 25000,
    status: 'Success',
    timestamp: '2026-06-24T23:58:00Z',
    channel: 'Invoice',
    description: 'Enterprise renewal settled through finance operations.',
  },
]

export const globalSettingsMock: GlobalSettings = {
  systemName: 'Duolink Fleet ERP',
  subscriptionPricingLock: true,
  autoRenewalsEnabled: true,
  billingNotificationsEnabled: true,
  complianceValidationEnabled: true,
  auditRetentionDays: 365,
  maxTrialDays: 14,
  renewalReminderDays: [30, 14, 7, 1],
  notificationTriggers: {
    paymentSuccess: true,
    paymentFailure: true,
    renewalUpcoming: true,
    subscriptionSuspended: true,
  },
}
