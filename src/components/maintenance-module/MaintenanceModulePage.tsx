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
    <div className="overflow-x-auto rounded-xl border border-violet-100">
      <table className="w-full min-w-[800px] border-separate border-spacing-0 text-left text-sm">
        <thead className="bg-violet-50/80">
          <tr>
            <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Asset ID</th>
            <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Event Type</th>
            <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Vendor</th>
            <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Date</th>
            <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Total Cost</th>
            <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Status</th>
            <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((record) => (
            <tr key={record.id} className="bg-white transition hover:bg-violet-50/50">
              <td className="border-b border-violet-50 px-4 py-3 font-medium text-slate-900">{record.assetId}</td>
              <td className="border-b border-violet-50 px-4 py-3 text-slate-700">{record.eventType}</td>
              <td className="border-b border-violet-50 px-4 py-3 text-slate-700">{getVendorName(record.vendorId)}</td>
              <td className="border-b border-violet-50 px-4 py-3 text-slate-700">{record.date}</td>
              <td className="border-b border-violet-50 px-4 py-3 font-medium text-[#0F172A]">{currencyFormatter.format(record.totalCost)}</td>
              <td className="border-b border-violet-50 px-4 py-3">
                <Badge variant={getStatusVariant(record.status)}>{record.status}</Badge>
              </td>
              <td className="border-b border-violet-50 px-4 py-3">
                {record.status !== 'Completed' ? (
                  <Button size="sm" variant="outline" className="h-8 gap-1 text-[#6D28D9] hover:bg-violet-50" onClick={() => handleComplete(record.id)}>
                    <CheckCircle size={14} /> Complete
                  </Button>
                ) : (
                  <span className="text-xs text-slate-400">Done</span>
                )}
              </td>
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-8 text-center text-slate-500">No maintenance records found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 font-sans text-[#0F172A]">
      <Card className="border-violet-200/70 bg-gradient-to-r from-white via-white to-violet-50/80">
        <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-['Sora'] text-xs uppercase tracking-[0.24em] text-[#6D28D9]">Service Operations</p>
            <h1 className="mt-2 font-['Sora'] text-2xl font-semibold text-slate-900 md:text-3xl">
              Maintenance Module
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button className="bg-[#6D28D9] hover:bg-[#8B5CF6] gap-2" onClick={() => setIsModalOpen(true)}>
              <Plus size={16} /> Log Maintenance
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-violet-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Vehicles in Maintenance</CardTitle>
            <Wrench className="h-4 w-4 text-[#8B5CF6]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{dashboardMetrics.inMaintenance}</div>
          </CardContent>
        </Card>
        <Card className="border-violet-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Scheduled (Next 7 Days)</CardTitle>
            <Calendar className="h-4 w-4 text-[#8B5CF6]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{dashboardMetrics.scheduled}</div>
          </CardContent>
        </Card>
        <Card className="border-violet-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Spend (MTD)</CardTitle>
            <DollarSign className="h-4 w-4 text-[#8B5CF6]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{currencyFormatter.format(dashboardMetrics.totalSpend)}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-violet-200/70 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg text-slate-900">Service & Repair Ledger</CardTitle>
          <CardDescription>Track events for standard fleets and heavy machinery</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <TabsList className="grid w-full max-w-sm grid-cols-2">
                <TabsTrigger value="standard">Standard Fleet</TabsTrigger>
                <TabsTrigger value="heavy">Heavy Machinery</TabsTrigger>
              </TabsList>
              <div className="relative w-full max-w-xs">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Search by Asset ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <TabsContent value="standard" className="space-y-4">
              {renderTable(standardRecords)}
            </TabsContent>

            <TabsContent value="heavy" className="space-y-4">
              {renderTable(heavyRecords)}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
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
