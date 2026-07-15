export type CustomerAccountStatus = 'Active' | 'Suspended'
export type CustomerTripStatus = 'Assigned' | 'Running' | 'Completed' | 'Cancelled'

export interface CustomerMaster {
  id: string
  company_id: string
  customerName: string
  gstNumber: string
  contactPerson: string
  phone: string
  email: string
  accountStatus: CustomerAccountStatus
}

export interface CustomerRateConfig {
  id: string
  company_id: string
  customerId: string
  baselineFreightPricing: number
  vehicleSpecificRates: Array<{
    vehicleType: 'Truck' | 'Van' | 'Trailer' | 'Bus'
    ratePerKm: number
  }>
  operatorBillingTiers: Array<{
    tierName: 'Standard' | 'Premium' | 'Critical'
    ratePerShift: number
  }>
  fixedRouteCosts: Array<{
    routeName: string
    cost: number
  }>
}

export interface CustomerTripRecord {
  id: string
  company_id: string
  customerId: string
  tripId: string
  routeDetails: string
  assignedVehicle: string
  dateOfExecution: string
  operationalStatus: CustomerTripStatus
}

export interface CustomerRevenueSummary {
  id: string
  company_id: string
  customerId: string
  totalRevenueGenerated: number
  outstandingBalance: number
  invoices: Array<{
    invoiceId: string
    invoiceDate: string
    amount: number
    status: 'Paid' | 'Outstanding' | 'Overdue'
  }>
}

export const customerMasterMock: CustomerMaster[] = [
  {
    id: 'cust-001',
    company_id: 'cmp-101',
    customerName: 'North Axis Retail Group',
    gstNumber: '27AACCN2289H1ZA',
    contactPerson: 'Rhea Malhotra',
    phone: '+91 98200 11442',
    email: 'rhea@northaxis.in',
    accountStatus: 'Active',
  },
  {
    id: 'cust-002',
    company_id: 'cmp-101',
    customerName: 'MetroBuild Industrial',
    gstNumber: '06AAECM9034P1ZL',
    contactPerson: 'Ankit Rao',
    phone: '+91 99710 55382',
    email: 'ankit@metrobuild.com',
    accountStatus: 'Active',
  },
  {
    id: 'cust-003',
    company_id: 'cmp-101',
    customerName: 'Everline Consumer Goods',
    gstNumber: '29AAECE1122M1ZZ',
    contactPerson: 'Megha Sinha',
    phone: '+91 99001 32811',
    email: 'megha@everline.co',
    accountStatus: 'Suspended',
  },
  {
    id: 'cust-004',
    company_id: 'cmp-102',
    customerName: 'Delta Pharma Chain',
    gstNumber: '24AACCD8811T1ZD',
    contactPerson: 'Ishaan Verma',
    phone: '+91 98900 55221',
    email: 'ishaan@deltapharma.in',
    accountStatus: 'Active',
  },
]

export const customerRateConfigMock: CustomerRateConfig[] = [
  {
    id: 'rate-001',
    company_id: 'cmp-101',
    customerId: 'cust-001',
    baselineFreightPricing: 82,
    vehicleSpecificRates: [
      { vehicleType: 'Truck', ratePerKm: 98 },
      { vehicleType: 'Van', ratePerKm: 76 },
      { vehicleType: 'Trailer', ratePerKm: 112 },
      { vehicleType: 'Bus', ratePerKm: 88 },
    ],
    operatorBillingTiers: [
      { tierName: 'Standard', ratePerShift: 1200 },
      { tierName: 'Premium', ratePerShift: 1650 },
      { tierName: 'Critical', ratePerShift: 2100 },
    ],
    fixedRouteCosts: [
      { routeName: 'Delhi - Jaipur', cost: 28000 },
      { routeName: 'Delhi - Chandigarh', cost: 24000 },
    ],
  },
  {
    id: 'rate-002',
    company_id: 'cmp-101',
    customerId: 'cust-002',
    baselineFreightPricing: 89,
    vehicleSpecificRates: [
      { vehicleType: 'Truck', ratePerKm: 104 },
      { vehicleType: 'Van', ratePerKm: 79 },
      { vehicleType: 'Trailer', ratePerKm: 120 },
      { vehicleType: 'Bus', ratePerKm: 92 },
    ],
    operatorBillingTiers: [
      { tierName: 'Standard', ratePerShift: 1300 },
      { tierName: 'Premium', ratePerShift: 1720 },
      { tierName: 'Critical', ratePerShift: 2190 },
    ],
    fixedRouteCosts: [
      { routeName: 'Pune - Mumbai', cost: 21000 },
      { routeName: 'Mumbai - Nashik', cost: 23800 },
    ],
  },
  {
    id: 'rate-003',
    company_id: 'cmp-102',
    customerId: 'cust-004',
    baselineFreightPricing: 91,
    vehicleSpecificRates: [
      { vehicleType: 'Truck', ratePerKm: 109 },
      { vehicleType: 'Van', ratePerKm: 81 },
      { vehicleType: 'Trailer', ratePerKm: 121 },
      { vehicleType: 'Bus', ratePerKm: 95 },
    ],
    operatorBillingTiers: [
      { tierName: 'Standard', ratePerShift: 1320 },
      { tierName: 'Premium', ratePerShift: 1760 },
      { tierName: 'Critical', ratePerShift: 2240 },
    ],
    fixedRouteCosts: [
      { routeName: 'Ahmedabad - Surat', cost: 19600 },
      { routeName: 'Vadodara - Ahmedabad', cost: 16200 },
    ],
  },
]

export const customerTripRecordMock: CustomerTripRecord[] = [
  {
    id: 'trip-rec-1',
    company_id: 'cmp-101',
    customerId: 'cust-001',
    tripId: 'TRP-8801',
    routeDetails: 'Delhi - Jaipur',
    assignedVehicle: 'A01-TRK-104',
    dateOfExecution: '2026-06-21',
    operationalStatus: 'Completed',
  },
  {
    id: 'trip-rec-2',
    company_id: 'cmp-101',
    customerId: 'cust-001',
    tripId: 'TRP-8810',
    routeDetails: 'Delhi - Chandigarh',
    assignedVehicle: 'A01-VAN-221',
    dateOfExecution: '2026-06-24',
    operationalStatus: 'Running',
  },
  {
    id: 'trip-rec-3',
    company_id: 'cmp-101',
    customerId: 'cust-002',
    tripId: 'TRP-8825',
    routeDetails: 'Mumbai - Pune',
    assignedVehicle: 'A01-TRK-118',
    dateOfExecution: '2026-06-23',
    operationalStatus: 'Assigned',
  },
  {
    id: 'trip-rec-4',
    company_id: 'cmp-102',
    customerId: 'cust-004',
    tripId: 'TRP-9104',
    routeDetails: 'Ahmedabad - Surat',
    assignedVehicle: 'B02-TRK-019',
    dateOfExecution: '2026-06-20',
    operationalStatus: 'Cancelled',
  },
]

export const customerRevenueSummaryMock: CustomerRevenueSummary[] = [
  {
    id: 'rev-1',
    company_id: 'cmp-101',
    customerId: 'cust-001',
    totalRevenueGenerated: 1245000,
    outstandingBalance: 184000,
    invoices: [
      { invoiceId: 'INV-7201', invoiceDate: '2026-06-04', amount: 280000, status: 'Paid' },
      { invoiceId: 'INV-7238', invoiceDate: '2026-06-14', amount: 342000, status: 'Outstanding' },
      { invoiceId: 'INV-7279', invoiceDate: '2026-06-21', amount: 198000, status: 'Overdue' },
    ],
  },
  {
    id: 'rev-2',
    company_id: 'cmp-101',
    customerId: 'cust-002',
    totalRevenueGenerated: 910000,
    outstandingBalance: 99000,
    invoices: [
      { invoiceId: 'INV-7029', invoiceDate: '2026-05-30', amount: 210000, status: 'Paid' },
      { invoiceId: 'INV-7210', invoiceDate: '2026-06-09', amount: 181000, status: 'Outstanding' },
      { invoiceId: 'INV-7287', invoiceDate: '2026-06-22', amount: 143000, status: 'Paid' },
    ],
  },
  {
    id: 'rev-3',
    company_id: 'cmp-102',
    customerId: 'cust-004',
    totalRevenueGenerated: 780000,
    outstandingBalance: 64000,
    invoices: [
      { invoiceId: 'INV-6602', invoiceDate: '2026-05-11', amount: 190000, status: 'Paid' },
      { invoiceId: 'INV-6719', invoiceDate: '2026-05-28', amount: 160000, status: 'Outstanding' },
    ],
  },
]
