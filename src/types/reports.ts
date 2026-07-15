export interface ReportParameters {
  company_id: string
  reportType: 'Fleet' | 'Vehicle' | 'Driver' | 'Trip' | 'Expense' | 'Payroll' | 'Maintenance' | 'Profitability'
  startDate: string
  endDate: string
}

export interface ProfitabilityMetrics {
  id: string
  company_id: string
  period: string
  totalRevenue: number
  totalExpenses: number
  netProfit: number
  marginPercentage: number
}

export interface GenericReportRow {
  id: string
  date: string
  entity: string
  category: string
  metric1: string | number
  metric2: string | number
}

export const reportMockProfitability: ProfitabilityMetrics[] = [
  { id: 'PM-1', company_id: 'C-01', period: 'Jan', totalRevenue: 120000, totalExpenses: 80000, netProfit: 40000, marginPercentage: 33.3 },
  { id: 'PM-2', company_id: 'C-01', period: 'Feb', totalRevenue: 135000, totalExpenses: 85000, netProfit: 50000, marginPercentage: 37.0 },
  { id: 'PM-3', company_id: 'C-01', period: 'Mar', totalRevenue: 110000, totalExpenses: 75000, netProfit: 35000, marginPercentage: 31.8 },
  { id: 'PM-4', company_id: 'C-01', period: 'Apr', totalRevenue: 150000, totalExpenses: 90000, netProfit: 60000, marginPercentage: 40.0 },
  { id: 'PM-5', company_id: 'C-01', period: 'May', totalRevenue: 165000, totalExpenses: 95000, netProfit: 70000, marginPercentage: 42.4 },
  { id: 'PM-6', company_id: 'C-01', period: 'Jun', totalRevenue: 180000, totalExpenses: 100000, netProfit: 80000, marginPercentage: 44.4 },
]

export const reportMockData: Record<string, GenericReportRow[]> = {
  Fleet: [
    { id: 'R-F-1', date: '2026-07-01', entity: 'Fleet Alpha', category: 'Utilization', metric1: '85%', metric2: '15 Active' },
    { id: 'R-F-2', date: '2026-07-02', entity: 'Fleet Beta', category: 'Utilization', metric1: '72%', metric2: '12 Active' },
  ],
  Vehicle: [
    { id: 'R-V-1', date: '2026-07-01', entity: 'VH-012', category: 'Mileage', metric1: '450 km', metric2: 'High' },
    { id: 'R-V-2', date: '2026-07-01', entity: 'VH-044', category: 'Mileage', metric1: '320 km', metric2: 'Medium' },
  ],
  Driver: [
    { id: 'R-D-1', date: '2026-07-01', entity: 'Rajesh Kumar', category: 'Hours', metric1: '8h 30m', metric2: 'On Duty' },
    { id: 'R-D-2', date: '2026-07-01', entity: 'Amit Singh', category: 'Hours', metric1: '9h 15m', metric2: 'Resting' },
  ],
  Trip: [
    { id: 'R-T-1', date: '2026-07-01', entity: 'TRP-901', category: 'Status', metric1: 'Completed', metric2: 'On Time' },
    { id: 'R-T-2', date: '2026-07-02', entity: 'TRP-902', category: 'Status', metric1: 'In Progress', metric2: 'Delayed' },
  ],
  Expense: [
    { id: 'R-E-1', date: '2026-07-01', entity: 'Diesel', category: 'Fuel', metric1: 4500, metric2: 'VH-012' },
    { id: 'R-E-2', date: '2026-07-02', entity: 'Toll', category: 'Travel', metric1: 350, metric2: 'VH-044' },
  ],
  Payroll: [
    { id: 'R-P-1', date: '2026-07-01', entity: 'Rajesh Kumar', category: 'Salary', metric1: 25000, metric2: 'Paid' },
    { id: 'R-P-2', date: '2026-07-01', entity: 'Suresh Verma', category: 'Salary', metric1: 30000, metric2: 'Pending' },
  ],
  Maintenance: [
    { id: 'R-M-1', date: '2026-07-01', entity: 'VH-012', category: 'Service', metric1: 1500, metric2: 'AutoCare Pro' },
    { id: 'R-M-2', date: '2026-07-02', entity: 'JCB-4X', category: 'Repair', metric1: 8500, metric2: 'Heavy Duty Fixes' },
  ],
  Profitability: [
    { id: 'R-PR-1', date: '2026-06-01', entity: 'June 2026', category: 'Summary', metric1: '180,000 Rev', metric2: '80,000 Profit' },
    { id: 'R-PR-2', date: '2026-05-01', entity: 'May 2026', category: 'Summary', metric1: '165,000 Rev', metric2: '70,000 Profit' },
  ],
}
