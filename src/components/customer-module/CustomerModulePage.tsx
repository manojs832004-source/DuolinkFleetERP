import React, { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Select } from '../ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog'
import { 
  Building2, 
  Search, 
  Plus, 
  Phone, 
  Mail, 
  MapPin, 
  FileText,
  AlertCircle,
  CheckCircle2,
  MoreVertical,
  TrendingUp,
  TrendingDown,
  X
} from 'lucide-react'
import { useCustomerData } from '../../hooks/useCustomerData'
import type { Customer, CustomerContract } from '../../types/customer'
import { useAuth } from '../../contexts/AuthContext'

export default function CustomerModulePage() {
  const { user } = useAuth()
  const { customers, loading, createCustomer, updateCustomer, toggleCustomerStatus, addCustomerContract } = useCustomerData()

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All Statuses')
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null)
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false)
  const [isContractModalOpen, setIsContractModalOpen] = useState(false)

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      const name = c.name || ''
      const gst = c.gstNumber || ''
      const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            gst.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'All Statuses' || c.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [customers, searchQuery, statusFilter])

  const selectedCustomer = useMemo(() => {
    return customers.find(c => c.id === selectedCustomerId)
  }, [customers, selectedCustomerId])

  return (
    <section className="mt-6 space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <Card className="border-white/40 bg-white/60 backdrop-blur-xl shadow-sm ring-1 ring-slate-200/50">
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="font-['Sora'] text-xs uppercase tracking-[0.24em] font-semibold text-slate-400">Customer Module</span>
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold tracking-wide text-indigo-600 shadow-sm shadow-indigo-500/10 ring-1 ring-indigo-500/20">
                Company ID: {user?.companyId}
              </span>
            </div>
            <h2 className="font-['Sora'] text-3xl font-bold tracking-tight text-slate-900">B2B CRM & Rate Master</h2>
            <p className="mt-2 max-w-3xl text-sm font-medium text-slate-500">
              Manage client accounts, credit terms, and automated billing contracts.
            </p>
          </div>
          <div className="flex gap-3 mt-4 lg:mt-0">
            <Button onClick={() => setIsCustomerModalOpen(true)} className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-500/20">
              <Plus className="mr-2 h-4 w-4" /> Create Customer
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-6">
        <Card className="group border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">Total Customers</CardTitle>
            <div className="rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-2.5 text-violet-600 shadow-inner transition-all group-hover:shadow-violet-500/20"><Building2 className="h-4 w-4" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-slate-900">{customers.length}</div>
            <div className="mt-2 flex items-center gap-1 text-sm font-medium text-emerald-600">
              <TrendingUp size={14} /> +12.5% from last month
            </div>
          </CardContent>
        </Card>
        <Card className="group border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">Active Contracts</CardTitle>
            <div className="rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-2.5 text-violet-600 shadow-inner transition-all group-hover:shadow-violet-500/20"><FileText className="h-4 w-4" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-slate-900">{customers.reduce((acc, c) => acc + (c.contracts?.length || 0), 0)}</div>
            <div className="mt-2 flex items-center gap-1 text-sm font-medium text-emerald-600">
              <TrendingUp size={14} /> +4.1% from last month
            </div>
          </CardContent>
        </Card>
        <Card className="group border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">Avg Payment Terms</CardTitle>
            <div className="rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-2.5 text-violet-600 shadow-inner transition-all group-hover:shadow-violet-500/20"><AlertCircle className="h-4 w-4" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-slate-900">
              {customers.length > 0 ? Math.round(customers.reduce((acc, c) => acc + c.paymentTermsDays, 0) / customers.length) : 0} Days
            </div>
            <div className="mt-2 flex items-center gap-1 text-sm font-medium text-amber-600">
              <TrendingDown size={14} /> -2 days from avg
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-6 relative items-start">
        {/* Left Column: Customer Directory */}
        <div className={`transition-all duration-300 flex-1 ${selectedCustomerId ? 'hidden lg:block lg:w-2/3' : 'w-full'}`}>
          <Card className="overflow-hidden rounded-2xl border border-slate-200/60 bg-white/50 backdrop-blur-sm shadow-sm transition-all">
            <CardContent className="p-0">
              <div className="flex flex-col gap-4 border-b border-slate-100/80 p-4 sm:flex-row sm:items-center sm:justify-between bg-slate-50/50 backdrop-blur-md">
                <div className="relative w-full max-w-sm">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input 
                    placeholder="Search by name or GST..." 
                    className="pl-9 bg-white/80 border-slate-200 shadow-sm focus:bg-white" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-white/80 border-slate-200 shadow-sm">
                  <option value="All Statuses">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Inactive">Inactive</option>
                </Select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50/60 backdrop-blur-md text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100/80 sticky top-0 z-10">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Customer Name</th>
                      <th className="px-6 py-4 font-semibold">Contact Info</th>
                      <th className="px-6 py-4 font-semibold">Credit Terms</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50">
                    {loading && (
                      <tr><td colSpan={5} className="p-8 text-center text-slate-500 font-medium">Loading customers...</td></tr>
                    )}
                    {!loading && filteredCustomers.length === 0 && (
                      <tr><td colSpan={5} className="p-8 text-center text-slate-500 font-medium">No customers found.</td></tr>
                    )}
                    {filteredCustomers.map(customer => (
                      <tr 
                        key={customer.id} 
                        className={`group transition-colors cursor-pointer hover:bg-violet-50/50 ${selectedCustomerId === customer.id ? 'bg-violet-50/80 ring-1 ring-violet-200 shadow-sm' : ''}`}
                        onClick={() => {
                          if (selectedCustomerId === customer.id) setSelectedCustomerId(null)
                          else setSelectedCustomerId(customer.id)
                        }}
                      >
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-900">{customer.name}</div>
                          <div className="text-xs text-slate-500 mt-0.5">GST: {customer.gstNumber}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-slate-700">{customer.contactPerson || 'N/A'}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{customer.contactEmail || customer.contactPhone}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
                            {customer.paymentTermsDays} Days
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {customer.status === 'Active' ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                              <CheckCircle2 size={12} /> Active
                            </span>
                          ) : customer.status === 'Suspended' ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                              <AlertCircle size={12} /> Suspended
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-600/20">
                              {customer.status}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            className="text-violet-600 hover:bg-violet-100 hover:text-violet-700"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCustomerStatus(customer.id);
                            }}
                          >
                            Toggle Status
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Details & Contracts Panel */}
        {selectedCustomer && (
          <div className="w-full lg:w-1/3 shrink-0 animate-in slide-in-from-right-8 duration-300 sticky top-6">
            <Card className="border-slate-200/60 bg-white/80 backdrop-blur-xl shadow-xl transition-all">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-slate-900">{selectedCustomer.name}</h3>
                    <p className="text-sm font-medium text-slate-500 flex items-center gap-1.5 mt-1">
                      <FileText size={14} className="text-violet-400" /> GST: {selectedCustomer.gstNumber}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setSelectedCustomerId(null)} className="h-8 w-8 text-slate-400 hover:text-slate-700">
                    <X size={16} />
                    <span className="sr-only">Close</span>
                  </Button>
                </div>

                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Contact Details</h4>
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center gap-3 text-slate-700">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                          <Phone size={14} />
                        </div>
                        <div>
                          <p className="font-medium">{selectedCustomer.contactPerson || 'No Contact Person'}</p>
                          <p className="text-slate-500">{selectedCustomer.contactPhone || 'No Phone'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-slate-700">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                          <Mail size={14} />
                        </div>
                        <p>{selectedCustomer.contactEmail || 'No Email'}</p>
                      </div>
                      <div className="flex items-start gap-3 text-slate-700">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                          <MapPin size={14} />
                        </div>
                        <p className="mt-1.5">{selectedCustomer.billingAddress || 'No Address Provided'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Contract & Rates</h4>
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50" onClick={() => setIsContractModalOpen(true)}>
                        <Plus size={14} className="mr-1" /> Add Rate
                      </Button>
                    </div>
                    
                    {selectedCustomer.contracts && selectedCustomer.contracts.length > 0 ? (
                      <div className="space-y-3">
                        {selectedCustomer.contracts.map(contract => (
                          <div key={contract.id} className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-slate-900 text-sm">
                                {contract.billingModel === 'PerKm' ? 'Per Kilometer' : contract.billingModel === 'FlatPerTrip' ? 'Flat Trip Rate' : 'Hourly Machinery'}
                              </span>
                              <span className="font-semibold text-indigo-700">
                                ₹{contract.baseRate.toLocaleString()}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs text-slate-500">
                              <span>Min: ₹{contract.minimumBillingAmount.toLocaleString()}</span>
                              <span>Since: {new Date(contract.effectiveFrom).toLocaleDateString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                        <FileText className="mx-auto h-6 w-6 text-slate-400 mb-2" />
                        <p className="text-sm font-medium text-slate-900">No active contracts</p>
                        <p className="text-xs text-slate-500 mt-1">Add a rate contract to enable automated billing.</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <CreateCustomerDialog 
        open={isCustomerModalOpen} 
        onOpenChange={(val) => setIsCustomerModalOpen(val)} 
        onSave={(data) => {
          createCustomer(data)
          setIsCustomerModalOpen(false)
        }} 
      />

      <AddContractDialog
        open={isContractModalOpen}
        onOpenChange={(val) => setIsContractModalOpen(val)}
        onSave={(data) => {
          if (selectedCustomerId) {
            addCustomerContract(selectedCustomerId, data)
            setIsContractModalOpen(false)
          }
        }}
      />
    </section>
  )
}

function CreateCustomerDialog({
  open,
  onOpenChange,
  onSave
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: Omit<Customer, 'id' | 'contracts'>) => void
}) {
  const [name, setName] = useState('')
  const [gstNumber, setGstNumber] = useState('')
  const [contactPerson, setContactPerson] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [billingAddress, setBillingAddress] = useState('')
  const [paymentTermsDays, setPaymentTermsDays] = useState(30)
  
  return (
    <Dialog open={open} onOpenChange={(val) => onOpenChange(val)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Customer</DialogTitle>
          <DialogDescription>Add a new commercial client to the system.</DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => {
          e.preventDefault()
          onSave({ name, gstNumber, contactPerson, contactPhone, contactEmail, billingAddress, paymentTermsDays, status: 'Active' })
          setName('')
          setGstNumber('')
          setContactPerson('')
          setContactPhone('')
          setContactEmail('')
          setBillingAddress('')
          setPaymentTermsDays(30)
        }} className="space-y-4 mt-2">
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Company Name *</label>
            <Input value={name} onChange={e => setName(e.target.value)} required placeholder="e.g. Acme Corp" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">GST Number *</label>
            <Input value={gstNumber} onChange={e => setGstNumber(e.target.value)} required placeholder="e.g. 29ABCDE1234F1Z5" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Contact Person</label>
              <Input value={contactPerson} onChange={e => setContactPerson(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Phone</label>
              <Input value={contactPhone} onChange={e => setContactPhone(e.target.value)} type="tel" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Email Address</label>
            <Input value={contactEmail} onChange={e => setContactEmail(e.target.value)} type="email" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Billing Address</label>
            <Input value={billingAddress} onChange={e => setBillingAddress(e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Credit Terms (Days)</label>
            <Input value={paymentTermsDays} onChange={e => setPaymentTermsDays(parseInt(e.target.value) || 0)} type="number" min={0} />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">Save Customer</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function AddContractDialog({
  open,
  onOpenChange,
  onSave
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: Omit<CustomerContract, 'id' | 'customerId'>) => void
}) {
  const [billingModel, setBillingModel] = useState<'PerKm' | 'FlatPerTrip' | 'HourlyMachinery'>('FlatPerTrip')
  const [baseRate, setBaseRate] = useState(0)
  const [minimumBillingAmount, setMinimumBillingAmount] = useState(0)
  const [effectiveFrom, setEffectiveFrom] = useState(new Date().toISOString().split('T')[0])
  const [notes, setNotes] = useState('')
  
  return (
    <Dialog open={open} onOpenChange={(val) => onOpenChange(val)}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Add Rate Contract</DialogTitle>
          <DialogDescription>Define pricing metrics for this customer.</DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => {
          e.preventDefault()
          onSave({ 
            billingModel, 
            baseRate, 
            minimumBillingAmount, 
            effectiveFrom: new Date(effectiveFrom).toISOString(), 
            notes 
          })
        }} className="space-y-4 mt-2">
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Billing Model</label>
            <Select value={billingModel} onChange={e => setBillingModel(e.target.value as any)}>
              <option value="FlatPerTrip">Flat Per Trip</option>
              <option value="PerKm">Per Kilometer</option>
              <option value="HourlyMachinery">Hourly Machinery</option>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Base Rate (₹)</label>
            <Input value={baseRate} onChange={e => setBaseRate(parseFloat(e.target.value) || 0)} type="number" step="0.01" required />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Min. Billing Amount (₹)</label>
            <Input value={minimumBillingAmount} onChange={e => setMinimumBillingAmount(parseFloat(e.target.value) || 0)} type="number" step="0.01" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Effective Date</label>
            <Input value={effectiveFrom} onChange={e => setEffectiveFrom(e.target.value)} type="date" required />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Notes (Optional)</label>
            <Input value={notes} onChange={e => setNotes(e.target.value)} />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">Save Rate</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
