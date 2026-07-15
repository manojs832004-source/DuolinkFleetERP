import { useEffect, useMemo, useState } from 'react'
import { ChevronsUpDown, Edit3, Plus, Search } from 'lucide-react'
import { Badge } from '../ui/badge'
import { fetchCustomers } from '../../api/services/customers'
import { apiClient } from '../../api/client'
import { Button } from '../ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { Input } from '../ui/input'
import { Select } from '../ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import {
  customerMasterMock,
  customerRateConfigMock,
  customerRevenueSummaryMock,
  customerTripRecordMock,
  type CustomerMaster,
  type CustomerRateConfig,
  type CustomerRevenueSummary,
  type CustomerTripRecord,
} from '../../types/customer'

interface CustomerModulePageProps {
  company_id: string
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

function statusVariant(status: CustomerMaster['accountStatus']) {
  return status === 'Active' ? 'success' : 'warning'
}

function tripVariant(status: CustomerTripRecord['operationalStatus']) {
  if (status === 'Completed') return 'success'
  if (status === 'Running') return 'secondary'
  if (status === 'Assigned') return 'outline'
  return 'warning'
}

function invoiceVariant(status: CustomerRevenueSummary['invoices'][number]['status']) {
  if (status === 'Paid') return 'success'
  if (status === 'Outstanding') return 'secondary'
  return 'warning'
}

function CustomerFormSheet({
  open,
  customer,
  onOpenChange,
  onSave,
}: {
  open: boolean
  customer?: CustomerMaster
  onOpenChange: (value: boolean) => void
  onSave: (payload: Omit<CustomerMaster, 'id' | 'company_id'>, id?: string) => void
}) {
  const [customerName, setCustomerName] = useState(customer?.customerName ?? '')
  const [gstNumber, setGstNumber] = useState(customer?.gstNumber ?? '')
  const [contactPerson, setContactPerson] = useState(customer?.contactPerson ?? '')
  const [phone, setPhone] = useState(customer?.phone ?? '')
  const [email, setEmail] = useState(customer?.email ?? '')
  const [accountStatus, setAccountStatus] = useState<CustomerMaster['accountStatus']>(
    customer?.accountStatus ?? 'Active',
  )

  useEffect(() => {
    if (!open) return
    setCustomerName(customer?.customerName ?? '')
    setGstNumber(customer?.gstNumber ?? '')
    setContactPerson(customer?.contactPerson ?? '')
    setPhone(customer?.phone ?? '')
    setEmail(customer?.email ?? '')
    setAccountStatus(customer?.accountStatus ?? 'Active')
  }, [open, customer])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-none bg-[#FFFFFF] shadow-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-medium tracking-tight text-[#0F172A]">{customer ? 'Edit Customer' : 'Create Customer'}</DialogTitle>
          <DialogDescription className="text-sm text-slate-500">Maintain corporate customer master details and account status.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-5 py-4"
          onSubmit={(event) => {
            event.preventDefault()
            onSave(
              {
                customerName,
                gstNumber,
                contactPerson,
                phone,
                email,
                accountStatus,
              },
              customer?.id,
            )
            onOpenChange(false)
          }}
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">Customer Name</label>
              <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} required className="border-slate-200 bg-slate-50 focus-visible:ring-[#6D28D9]" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">GST Number</label>
              <Input value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} required className="border-slate-200 bg-slate-50 focus-visible:ring-[#6D28D9]" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">Contact Person</label>
              <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} required className="border-slate-200 bg-slate-50 focus-visible:ring-[#6D28D9]" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">Phone</label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} required className="border-slate-200 bg-slate-50 focus-visible:ring-[#6D28D9]" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">Email</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="border-slate-200 bg-slate-50 focus-visible:ring-[#6D28D9]" />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">Account Status</label>
              <Select value={accountStatus} onChange={(e) => setAccountStatus(e.target.value as CustomerMaster['accountStatus'])} className="border-slate-200 bg-slate-50 focus-visible:ring-[#6D28D9]">
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="border-slate-200 text-[#0F172A] hover:bg-slate-50">
              Cancel
            </Button>
            <Button type="submit" className="bg-[#6D28D9] text-white hover:bg-[#8B5CF6]">{customer ? 'Save Customer' : 'Create Customer'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function CustomerModulePage({ company_id }: CustomerModulePageProps) {
  const [customers, setCustomers] = useState<CustomerMaster[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | CustomerMaster['accountStatus']>('All')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<CustomerMaster | undefined>()
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('')

  useEffect(() => {
    fetchCustomers(company_id).then((data) => {
      setCustomers(data)
      if (data.length > 0) {
        setSelectedCustomerId(data[0].id)
      }
    }).catch(console.error)
  }, [company_id])

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const matchesSearch = customer.customerName.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'All' || customer.accountStatus === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [customers, searchQuery, statusFilter])

  const selectedCustomer = useMemo(() => {
    return customers.find((item) => item.id === selectedCustomerId) ?? customers[0]
  }, [customers, selectedCustomerId])

  const selectedRateConfig = useMemo(() => {
    if (!selectedCustomer) return undefined
    return customerRateConfigMock.find(
      (item) => item.company_id === company_id && item.customerId === selectedCustomer.id,
    )
  }, [company_id, selectedCustomer?.id])

  const selectedTrips = useMemo(() => {
    if (!selectedCustomer) return []
    return customerTripRecordMock
      .filter((item) => item.company_id === company_id && item.customerId === selectedCustomer.id)
      .sort((a, b) => new Date(b.dateOfExecution).getTime() - new Date(a.dateOfExecution).getTime())
  }, [company_id, selectedCustomer?.id])

  const selectedRevenue = useMemo(() => {
    if (!selectedCustomer) return undefined
    return customerRevenueSummaryMock.find(
      (item) => item.company_id === company_id && item.customerId === selectedCustomer.id,
    )
  }, [company_id, selectedCustomer?.id])

  const saveCustomer = async (payload: Omit<CustomerMaster, 'id' | 'company_id'>, id?: string) => {
    try {
      if (!id) {
        const response = await apiClient.post<CustomerMaster>('/customers', payload, { headers: { 'x-company-id': company_id } })
        const created = response.data
        setCustomers((prev) => [created, ...prev])
        setSelectedCustomerId(created.id)
        return
      }

      await apiClient.put(`/customers/${id}`, { ...payload, id, company_id }, { headers: { 'x-company-id': company_id } })
      setCustomers((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...payload } as CustomerMaster : item)),
      )
    } catch (err) {
      console.error('Failed to save customer', err)
    }
  }

  return (
    <main className="min-h-screen bg-[#F8F8FC] px-6 py-8 font-sans text-[#0F172A] md:px-12 lg:px-16">
      <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6D28D9]">Customer Module</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#0F172A]">
              Customer Master
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
              Manage corporate accounts, contract pricing, trip ledgers, and financial records in a unified interface.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="border-slate-200 bg-white text-[#0F172A]">Tenant: {company_id}</Badge>
            <Button className="gap-2 bg-[#6D28D9] text-white shadow-sm transition-all hover:bg-[#8B5CF6]" onClick={() => { setEditingCustomer(undefined); setDialogOpen(true) }}>
              <Plus size={16} />
              Create Customer
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1.3fr,1fr]">
          <Card className="border-none bg-[#FFFFFF] shadow-sm ring-1 ring-slate-200/50">
            <CardHeader className="border-b border-slate-100 pb-5 pt-6 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle className="text-lg font-medium text-[#0F172A]">Accounts Directory</CardTitle>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative sm:w-64">
                  <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input
                    className="h-9 border-slate-200 bg-slate-50 pl-9 text-sm focus-visible:ring-[#6D28D9]"
                    placeholder="Search accounts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'All' | CustomerMaster['accountStatus'])}
                  className="h-9 border-slate-200 bg-slate-50 text-sm focus-visible:ring-[#6D28D9]"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Suspended">Suspended</option>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[880px] text-left text-sm">
                  <thead className="bg-slate-50/50">
                    <tr>
                      <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Customer Name</th>
                      <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">GST Number</th>
                      <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Contact Person</th>
                      <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Contact Details</th>
                      <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                      <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredCustomers.map((customer) => (
                      <tr
                        key={customer.id}
                        className={`group cursor-pointer transition-colors hover:bg-slate-50 ${selectedCustomer?.id === customer.id ? 'bg-[#F8F8FC]' : 'bg-white'}`}
                        onClick={() => setSelectedCustomerId(customer.id)}
                      >
                        <td className="px-6 py-4 font-medium text-[#0F172A]">
                          {customer.customerName}
                        </td>
                        <td className="px-6 py-4 text-slate-600">{customer.gstNumber}</td>
                        <td className="px-6 py-4 text-slate-600">{customer.contactPerson}</td>
                        <td className="px-6 py-4">
                          <div className="text-[#0F172A]">{customer.phone}</div>
                          <div className="text-xs text-slate-500">{customer.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={statusVariant(customer.accountStatus)} className="rounded-full shadow-none">{customer.accountStatus}</Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-slate-400 opacity-0 group-hover:opacity-100 hover:text-[#6D28D9]"
                            onClick={(e) => { e.stopPropagation(); setEditingCustomer(customer); setDialogOpen(true) }}
                          >
                            <Edit3 size={14} />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none bg-[#FFFFFF] shadow-sm ring-1 ring-slate-200/50">
            <CardHeader className="border-b border-slate-100 pb-5 pt-6">
              <CardTitle className="text-lg font-medium text-[#0F172A]">Rate Information & Contract</CardTitle>
              <CardDescription className="text-slate-500">Pricing parameters for {selectedCustomer?.customerName ?? 'selected account'}.</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {!selectedCustomer || !selectedRateConfig ? (
                <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
                  Select a customer record to view contract pricing.
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#A855F7]">Baseline Freight Pricing</p>
                    <p className="mt-2 text-4xl font-semibold tracking-tight text-[#0F172A]">{formatMoney(selectedRateConfig.baselineFreightPricing)}<span className="text-lg font-normal text-slate-500"> / km</span></p>
                  </div>
                  
                  <div className="h-px w-full bg-slate-100" />

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Vehicle Specific Rates</p>
                      <div className="space-y-3">
                        {selectedRateConfig.vehicleSpecificRates.map((item) => (
                          <div key={item.vehicleType} className="flex items-center justify-between text-sm">
                            <span className="text-slate-600">{item.vehicleType}</span>
                            <strong className="font-medium text-[#0F172A]">{formatMoney(item.ratePerKm)} / km</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Operator Billing Tiers</p>
                      <div className="space-y-3">
                        {selectedRateConfig.operatorBillingTiers.map((item) => (
                          <div key={item.tierName} className="flex items-center justify-between text-sm">
                            <span className="text-slate-600">{item.tierName}</span>
                            <strong className="font-medium text-[#0F172A]">{formatMoney(item.ratePerShift)} / shift</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="h-px w-full bg-slate-100" />

                  <div>
                    <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Fixed Route Costs</p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {selectedRateConfig.fixedRouteCosts.map((item) => (
                        <div key={item.routeName} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-sm">
                          <span className="text-slate-600">{item.routeName}</span>
                          <strong className="font-medium text-[#0F172A]">{formatMoney(item.cost)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="border-none bg-[#FFFFFF] shadow-sm ring-1 ring-slate-200/50">
          <CardHeader className="border-b border-slate-100 pb-0 pt-6">
            <div className="flex flex-col gap-4 pb-5 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle className="text-lg font-medium text-[#0F172A]">Customer Ledger</CardTitle>
                <CardDescription className="text-slate-500">Trip history and revenue records.</CardDescription>
              </div>
              <Badge variant="outline" className="border-slate-200 bg-slate-50 text-[#0F172A]">
                {selectedCustomer?.customerName ?? 'No Customer Selected'}
              </Badge>
            </div>
            <Tabs defaultValue="trip-history" className="w-full">
              <TabsList className="mb-[-1px] flex h-auto w-full justify-start gap-6 rounded-none bg-transparent p-0">
                <TabsTrigger 
                  value="trip-history" 
                  className="rounded-none border-b-2 border-transparent pb-3 pt-2 text-sm font-medium text-slate-500 shadow-none data-[state=active]:border-[#6D28D9] data-[state=active]:bg-transparent data-[state=active]:text-[#6D28D9]"
                >
                  Trip History
                </TabsTrigger>
                <TabsTrigger 
                  value="revenue-history" 
                  className="rounded-none border-b-2 border-transparent pb-3 pt-2 text-sm font-medium text-slate-500 shadow-none data-[state=active]:border-[#6D28D9] data-[state=active]:bg-transparent data-[state=active]:text-[#6D28D9]"
                >
                  Revenue History
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent className="p-0">
            <Tabs defaultValue="trip-history" className="w-full">
              <TabsContent value="trip-history" className="m-0 border-none outline-none">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[840px] text-left text-sm">
                    <thead className="bg-slate-50/50">
                      <tr>
                        <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Trip ID</th>
                        <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Route Details</th>
                        <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Assigned Vehicle</th>
                        <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Date of Execution</th>
                        <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedTrips.map((trip) => (
                        <tr key={trip.id} className="hover:bg-slate-50/50">
                          <td className="px-6 py-4 font-medium text-[#0F172A]">{trip.tripId}</td>
                          <td className="px-6 py-4 text-slate-600">{trip.routeDetails}</td>
                          <td className="px-6 py-4 text-slate-600">{trip.assignedVehicle}</td>
                          <td className="px-6 py-4 text-slate-600">{trip.dateOfExecution}</td>
                          <td className="px-6 py-4">
                            <Badge variant={tripVariant(trip.operationalStatus)} className="rounded-full shadow-none">{trip.operationalStatus}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </TabsContent>

              <TabsContent value="revenue-history" className="m-0 border-none outline-none">
                {!selectedRevenue ? (
                  <div className="flex h-40 items-center justify-center bg-slate-50 text-sm text-slate-500">
                    Revenue summary is unavailable for the selected customer.
                  </div>
                ) : (
                  <div className="flex flex-col">
                    <div className="grid grid-cols-1 gap-px bg-slate-100 md:grid-cols-2">
                      <div className="bg-white p-6">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Revenue Generated</p>
                        <p className="mt-2 text-3xl font-semibold tracking-tight text-[#0F172A]">{formatMoney(selectedRevenue.totalRevenueGenerated)}</p>
                      </div>
                      <div className="bg-white p-6">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Outstanding Balance</p>
                        <p className="mt-2 text-3xl font-semibold tracking-tight text-[#6D28D9]">{formatMoney(selectedRevenue.outstandingBalance)}</p>
                      </div>
                    </div>

                    <div className="overflow-x-auto border-t border-slate-100">
                      <table className="w-full min-w-[680px] text-left text-sm">
                        <thead className="bg-slate-50/50">
                          <tr>
                            <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Invoice ID</th>
                            <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
                            <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Amount</th>
                            <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {selectedRevenue.invoices.map((invoice) => (
                            <tr key={invoice.invoiceId} className="hover:bg-slate-50/50">
                              <td className="px-6 py-4 font-medium text-[#0F172A]">{invoice.invoiceId}</td>
                              <td className="px-6 py-4 text-slate-600">{invoice.invoiceDate}</td>
                              <td className="px-6 py-4 text-slate-600">{formatMoney(invoice.amount)}</td>
                              <td className="px-6 py-4">
                                <Badge variant={invoiceVariant(invoice.status)} className="rounded-full shadow-none">{invoice.status}</Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </section>

      <CustomerFormSheet
        open={dialogOpen}
        customer={editingCustomer}
        onOpenChange={setDialogOpen}
        onSave={saveCustomer}
      />
    </main>
  )
}

export default CustomerModulePage

