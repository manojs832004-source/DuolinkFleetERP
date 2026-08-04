import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Wrench, Settings, AlertTriangle, Calendar, ClipboardList, PenTool, CheckCircle, Search, Clock, Plus, PenLine, DollarSign } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Select } from '../ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog'
import {
  type MaintenanceRecord,
} from '../../types/maintenance'
import { fetchMaintenanceRecords, createMaintenanceRecord, fetchVendors, createVendor, completeMaintenanceRecord } from '../../api/services/maintenance'
import { fetchVehicles } from '../../api/services/operations'

interface MaintenanceModulePageProps {
  company_id: string
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function getStatusVariant(status: MaintenanceRecord['status']): 'default' | 'secondary' | 'outline' {
  if (status === 'Completed') return 'default'
  if (status === 'In Progress') return 'secondary'
  return 'outline'
}

export default function MaintenanceModulePage({ company_id }: MaintenanceModulePageProps) {
  const [activeTab, setActiveTab] = useState('standard')
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)

  const { data: records = [] } = useQuery({
    queryKey: ['maintenance', company_id],
    queryFn: () => fetchMaintenanceRecords(company_id),
  })

  const { data: metrics = [] } = useQuery({
    queryKey: ['vehicles', company_id],
    queryFn: () => fetchVehicles(company_id),
  })

  const { data: vendors = [] } = useQuery({
    queryKey: ['vendors', company_id],
    queryFn: () => fetchVendors(company_id),
  })

  const queryClient = useQueryClient()

  // Form State
  const [assetId, setAssetId] = useState('')
  const [category, setCategory] = useState('Service')
  const [vendorId, setVendorId] = useState('')
  const [isCreatingVendor, setIsCreatingVendor] = useState(false)
  const [newVendorName, setNewVendorName] = useState('')
  const [newVendorGst, setNewVendorGst] = useState('')
  const [newVendorPhone, setNewVendorPhone] = useState('')
  const [newVendorEmail, setNewVendorEmail] = useState('')
  const [newVendorAddress, setNewVendorAddress] = useState('')
  const [cost, setCost] = useState('')
  const [date, setDate] = useState('')

  const handleSaveLog = async () => {
    try {
      let finalVendorId = vendorId
      if (isCreatingVendor && newVendorName) {
        const vendorPayload = {
          name: newVendorName,
          gstNumber: newVendorGst,
          contactPhone: newVendorPhone,
          contactEmail: newVendorEmail,
          address: newVendorAddress
        }
        const newVendor = await createVendor(company_id, vendorPayload)
        queryClient.invalidateQueries({ queryKey: ['vendors', company_id] })
        finalVendorId = newVendor.id
      }

      const payload = {
        assetId,
        assetType: (metrics.find((m: any) => m.id === assetId)?.type === 'Heavy' ? 'Heavy Machinery' : 'Standard') as 'Standard' | 'Heavy Machinery',
        eventType: category as 'Repair' | 'Service' | 'Breakdown',
        vendorId: finalVendorId,
        date,
        totalCost: parseFloat(cost) || 0,
        status: 'Scheduled' as const,
        description: 'Logged from Maintenance Module UI'
      }

      await createMaintenanceRecord(company_id, payload)
      queryClient.invalidateQueries({ queryKey: ['maintenance', company_id] })
      setIsModalOpen(false)
      
      setAssetId('')
      setCategory('Service')
      setVendorId('')
      setCost('')
      setDate('')
      setIsCreatingVendor(false)
      setNewVendorName('')
      setNewVendorGst('')
      setNewVendorPhone('')
      setNewVendorEmail('')
      setNewVendorAddress('')
    } catch (err) {
      console.error(err)
    }
  }

  const handleComplete = async (logId: string) => {
    try {
      await completeMaintenanceRecord(company_id, logId)
      queryClient.invalidateQueries({ queryKey: ['maintenance', company_id] })
    } catch (err) {
      console.error(err)
    }
  }

  const standardRecords = useMemo(() => {
    return records.filter((r) => r.assetType === 'Standard' && r.assetId.toLowerCase().includes(searchQuery.toLowerCase()))
  }, [records, searchQuery])

  const heavyRecords = useMemo(() => {
    return records.filter((r) => r.assetType === 'Heavy Machinery' && r.assetId.toLowerCase().includes(searchQuery.toLowerCase()))
  }, [records, searchQuery])

  const dashboardMetrics = useMemo(() => {
    const inMaintenance = records.filter(r => r.status === 'In Progress').length
    const scheduled = records.filter(r => r.status === 'Scheduled').length
    const totalSpend = records.filter(r => r.status === 'Completed').reduce((sum, r) => sum + r.totalCost, 0)

    return { inMaintenance, scheduled, totalSpend }
  }, [records])

  const getVendorName = (vendorId: string) => {
    const v = vendors.find((v) => v.id === vendorId)
    return v ? v.name : 'Unknown Vendor'
  }

  const renderTable = (data: MaintenanceRecord[]) => (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 p-1">
      {data.map((record) => {
        const completionPct = record.status === 'Completed' ? 100 : record.status === 'In Progress' ? 65 : 20;
        return (
          <Card key={record.id} className="group overflow-hidden border-slate-200/60 bg-white/70 backdrop-blur-sm shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/10">
            <CardHeader className="border-b border-slate-100/80 bg-slate-50/50 pb-4 pt-5 backdrop-blur-md">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <CardTitle className="text-lg font-bold text-slate-900">{record.assetId}</CardTitle>
                    <Badge variant={getStatusVariant(record.status)} className="shadow-sm">{record.status}</Badge>
                  </div>
                  <CardDescription className="text-slate-500 flex items-center gap-1.5">
                    <Settings size={14} className="text-violet-500" /> {record.eventType}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-6 bg-slate-50 rounded-xl p-3.5 ring-1 ring-slate-100 shadow-inner">
                <div className="flex items-center gap-4">
                  <div className="relative h-12 w-12 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90 transform drop-shadow-sm" viewBox="0 0 36 36">
                      <path className="text-slate-200" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path className={`${completionPct === 100 ? "text-emerald-500" : completionPct > 50 ? "text-amber-500" : "text-slate-400"} transition-all duration-1000 ease-out`} strokeWidth="3" strokeDasharray={`${completionPct}, 100`} strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <span className="absolute text-[10px] font-bold text-slate-700">{completionPct}%</span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Completion</p>
                    <p className="text-sm font-medium text-slate-900 mt-0.5">Task Progress</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1.5"><Calendar size={12} /> Scheduled</p>
                    <p className="font-semibold text-slate-900">{record.date}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1.5"><DollarSign size={12} /> Total Cost</p>
                    <p className="font-semibold text-slate-900">{currencyFormatter.format(record.totalCost)}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1.5"><Wrench size={12} /> Vendor</p>
                  <p className="font-medium text-slate-700">{getVendorName(record.vendorId)}</p>
                </div>
              </div>

              <div className="pt-5 mt-5 border-t border-slate-100 flex justify-end">
                {record.status !== 'Completed' ? (
                  <Button size="sm" className="w-full gap-2 bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-500/20" onClick={() => handleComplete(record.id)}>
                    <CheckCircle size={16} /> Mark Completed
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" className="w-full gap-2 text-emerald-600 bg-emerald-50 border-emerald-200 pointer-events-none">
                    <CheckCircle size={16} /> Task Completed
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )
      })}
      {data.length === 0 && (
        <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
          <Wrench size={40} className="mb-4 opacity-20" />
          <p className="text-sm font-medium text-slate-900">No maintenance records found</p>
          <p className="text-xs mt-1">Schedule a new service task to get started.</p>
        </div>
      )}
    </div>
  )

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 font-sans text-[#0F172A]">
      <Card className="border-white/40 bg-white/60 backdrop-blur-xl shadow-sm ring-1 ring-slate-200/50">
        <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="font-['Sora'] text-xs uppercase tracking-[0.24em] font-semibold text-slate-400">Service Operations</span>
            </div>
            <h1 className="font-['Sora'] text-3xl font-bold tracking-tight text-slate-900 md:text-3xl">
              Maintenance Module
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-500/20 gap-2" onClick={() => setIsModalOpen(true)}>
              <Plus size={16} /> Log Maintenance
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10 group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">Vehicles in Maintenance</CardTitle>
            <div className="rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-2.5 text-violet-600 shadow-inner group-hover:shadow-violet-500/20 transition-all"><Wrench className="h-4 w-4" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-slate-900">{dashboardMetrics.inMaintenance}</div>
          </CardContent>
        </Card>
        <Card className="border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10 group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">Scheduled (Next 7 Days)</CardTitle>
            <div className="rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-2.5 text-violet-600 shadow-inner group-hover:shadow-violet-500/20 transition-all"><Calendar className="h-4 w-4" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-slate-900">{dashboardMetrics.scheduled}</div>
          </CardContent>
        </Card>
        <Card className="border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10 group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">Total Spend (MTD)</CardTitle>
            <div className="rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-2.5 text-violet-600 shadow-inner group-hover:shadow-violet-500/20 transition-all"><DollarSign className="h-4 w-4" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-slate-900">{currencyFormatter.format(dashboardMetrics.totalSpend)}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden rounded-2xl border border-slate-200/60 bg-white/50 backdrop-blur-sm shadow-sm transition-all flex flex-col">
        <CardHeader className="border-b border-slate-100/80 pb-5 pt-6 bg-slate-50/50 backdrop-blur-md">
          <CardTitle className="text-lg font-medium text-slate-900">Service & Repair Ledger</CardTitle>
          <CardDescription className="text-slate-500">Track events for standard fleets and heavy machinery</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val)}>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <TabsList className="grid w-full max-w-sm grid-cols-2 bg-slate-100/80 p-1 shadow-inner">
                <TabsTrigger value="standard" className="data-[state=active]:shadow-sm">Standard Fleet</TabsTrigger>
                <TabsTrigger value="heavy" className="data-[state=active]:shadow-sm">Heavy Machinery</TabsTrigger>
              </TabsList>
              <div className="relative w-full max-w-xs">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Search by Asset ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9 border-slate-200 bg-white/80 focus-visible:ring-violet-500 shadow-sm"
                />
              </div>
            </div>

            <TabsContent value="standard" className="space-y-4 animate-in fade-in duration-300">
              {renderTable(standardRecords)}
            </TabsContent>

            <TabsContent value="heavy" className="space-y-4 animate-in fade-in duration-300">
              {renderTable(heavyRecords)}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={(val) => setIsModalOpen(val)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Log New Maintenance</DialogTitle>
            <DialogDescription>
              Record a service event, repair, or breakdown for an asset.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="asset" className="text-right text-sm font-medium text-slate-700">
                Asset
              </label>
              <Select value={assetId} onChange={(e) => setAssetId(e.target.value)} className="col-span-3">
                <option value="">Select Asset</option>
                {metrics.map((m: any) => (
                  <option key={m.id} value={m.id}>{m.licensePlate} ({m.type})</option>
                ))}
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="category" className="text-right text-sm font-medium text-slate-700">
                Category
              </label>
              <Select value={category} onChange={(e) => setCategory(e.target.value)} className="col-span-3">
                <option value="Service">Service</option>
                <option value="Repair">Repair</option>
                <option value="Breakdown">Breakdown</option>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="vendor" className="text-right text-sm font-medium text-slate-700">
                Vendor
              </label>
              <Select 
                value={vendorId} 
                onChange={(e) => {
                  if (e.target.value === 'new') {
                    setIsCreatingVendor(true)
                    setVendorId('new')
                  } else {
                    setIsCreatingVendor(false)
                    setVendorId(e.target.value)
                  }
                }}
                className="col-span-3"
              >
                <option value="">Select Vendor</option>
                {vendors.map(v => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
                <option value="new">+ Add New Vendor...</option>
              </Select>
            </div>
            
            {isCreatingVendor && (
              <>
                <div className="grid grid-cols-4 items-center gap-4">
                  <label className="text-right text-sm font-medium text-slate-700">New Vendor</label>
                  <Input placeholder="Vendor name" className="col-span-3" value={newVendorName} onChange={(e) => setNewVendorName(e.target.value)} />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <label className="text-right text-sm font-medium text-slate-700">GST Number</label>
                  <Input placeholder="GST Number" className="col-span-3" value={newVendorGst} onChange={(e) => setNewVendorGst(e.target.value)} />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <label className="text-right text-sm font-medium text-slate-700">Phone</label>
                  <Input placeholder="Contact Phone" className="col-span-3" value={newVendorPhone} onChange={(e) => setNewVendorPhone(e.target.value)} />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <label className="text-right text-sm font-medium text-slate-700">Email</label>
                  <Input placeholder="Contact Email" className="col-span-3" value={newVendorEmail} onChange={(e) => setNewVendorEmail(e.target.value)} />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <label className="text-right text-sm font-medium text-slate-700">Address</label>
                  <Input placeholder="Full Address" className="col-span-3" value={newVendorAddress} onChange={(e) => setNewVendorAddress(e.target.value)} />
                </div>
              </>
            )}

            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="cost" className="text-right text-sm font-medium text-slate-700">
                Est. Cost
              </label>
              <Input id="cost" type="number" placeholder="0.00" className="col-span-3" value={cost} onChange={(e) => setCost(e.target.value)} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="date" className="text-right text-sm font-medium text-slate-700">
                Date
              </label>
              <Input id="date" type="date" className="col-span-3" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button className="bg-[#6D28D9] hover:bg-[#8B5CF6]" onClick={handleSaveLog}>Save Log</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
