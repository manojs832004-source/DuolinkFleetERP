export interface CustomerContract {
  id: string
  customerId: string
  billingModel: 'PerKm' | 'FlatPerTrip' | 'HourlyMachinery'
  baseRate: number
  minimumBillingAmount: number
  effectiveFrom: string
  effectiveTo?: string
  notes?: string
}

export interface Customer {
  id: string
  name: string
  gstNumber: string
  contactPerson?: string
  contactPhone?: string
  contactEmail?: string
  billingAddress?: string
  paymentTermsDays: number
  status: 'Active' | 'Suspended' | 'Inactive'
  contracts?: CustomerContract[]
}
