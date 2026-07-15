export interface TrendMetric {
  percentage: number
  direction: 'up' | 'down'
}

export interface CompanyStatistics {
  totalCompanies: number
  totalTrend: TrendMetric
  activeCompanies: number
  suspendedCompanies: number
  monthlyRevenue: number
}

export interface PlanLimits {
  vehicles: number
  drivers: number
  operators: number
  users: number
}

export interface SubscriptionPlan {
  tier: 'Starter' | 'Growth' | 'Enterprise'
  limits: PlanLimits
  activeCompaniesCount: number
}

export interface DashboardState {
  platformName: string
  role: 'Super Admin'
  generatedAt: string
  statistics: CompanyStatistics
  subscriptions: SubscriptionPlan[]
}

export const dashboardMockData: DashboardState = {
  platformName: 'Duolink Fleet ERP',
  role: 'Super Admin',
  generatedAt: new Date().toISOString(),
  statistics: {
    totalCompanies: 182,
    totalTrend: {
      percentage: 12.4,
      direction: 'up',
    },
    activeCompanies: 161,
    suspendedCompanies: 21,
    monthlyRevenue: 438920,
  },
  subscriptions: [
    {
      tier: 'Starter',
      limits: {
        vehicles: 25,
        drivers: 40,
        operators: 8,
        users: 15,
      },
      activeCompaniesCount: 94,
    },
    {
      tier: 'Growth',
      limits: {
        vehicles: 120,
        drivers: 180,
        operators: 24,
        users: 60,
      },
      activeCompaniesCount: 49,
    },
    {
      tier: 'Enterprise',
      limits: {
        vehicles: 500,
        drivers: 1000,
        operators: 85,
        users: 250,
      },
      activeCompaniesCount: 18,
    },
  ],
}
