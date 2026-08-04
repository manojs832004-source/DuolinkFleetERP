import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, ChevronRight, Play, Plus, Search, Truck, Users, XCircle } from 'lucide-react'
import { fetchTrips, fetchVehicles, fetchDrivers } from '../../api/services/operations'
import { apiClient } from '../../api/client'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { Input } from '../ui/input'
import { Select } from '../ui/select'
import {
  type DispatchAsset,
  type TripRecord,
  type TripStatus,
} from '../../types/operations'

interface OperationsModulePageProps {
  company_id: string
}

function tripVariant(status: TripStatus) {
  if (status === 'Completed') return 'success'
  if (status === 'Running') return 'secondary'
  if (status === 'Assigned') return 'default'
  return 'warning'
}

function CreateTripDialog({
  open,
  onOpenChange,
  availableAssets,
  company_id,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (value: boolean) => void
  availableAssets: DispatchAsset[]
  company_id: string
  onSubmit: (trip: Omit<TripRecord, 'id' | 'company_id'>) => void
}) {
  const [customerId, setCustomerId] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [assignedVehicle, setAssignedVehicle] = useState('')
  const [assignedDriver, setAssignedDriver] = useState('')
  const [dateOfExecution, setDateOfExecution] = useState(new Date().toISOString().split('T')[0])

  const vehicles = useMemo(() => availableAssets.filter((a) => a.assetType === 'Vehicle'), [availableAssets])
  const drivers = useMemo(() => availableAssets.filter((a) => a.assetType === 'Driver'), [availableAssets])

  return (
    <Dialog open={open} onOpenChange={(val) => onOpenChange(val)}>
      <DialogContent className="border-none bg-[#FFFFFF] shadow-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-medium tracking-tight text-[#0F172A]">Assign New Trip</DialogTitle>
          <DialogDescription className="text-sm text-slate-500">Dispatch a vehicle and driver to a customer request.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-5 py-4"
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit({
              tripId: `TRP-${Math.floor(Math.random() * 90000 + 10000)}`,
              customerId: customerId || 'cust-unknown',
              customerName: customerName || 'Unknown Customer',
              assignedVehicle,
              assignedDriver,
              status: 'Assigned',
              dateOfExecution,
            })
            onOpenChange(false)
            setCustomerId('')
            setCustomerName('')
            setAssignedVehicle('')
            setAssignedDriver('')
          }}
        >
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">Customer Name</label>
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="border-slate-200 bg-slate-50 focus-visible:ring-[#6D28D9]"
                placeholder="e.g. North Axis Retail"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">Assign Vehicle</label>
              <Select
                value={assignedVehicle}
                onChange={(e) => setAssignedVehicle(e.target.value)}
                required
                className="border-slate-200 bg-slate-50 focus-visible:ring-[#6D28D9]"
              >
                <option value="">Select a vehicle...</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.name}>
                    {v.identifier} - {v.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">Assign Driver</label>
              <Select
                value={assignedDriver}
                onChange={(e) => setAssignedDriver(e.target.value)}
                required
                className="border-slate-200 bg-slate-50 focus-visible:ring-[#6D28D9]"
              >
                <option value="">Select a driver...</option>
                {drivers.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.identifier} - {d.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">Date of Execution</label>
              <Input
                type="date"
                value={dateOfExecution}
                onChange={(e) => setDateOfExecution(e.target.value)}
                required
                className="border-slate-200 bg-slate-50 focus-visible:ring-[#6D28D9]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="border-slate-200 text-[#0F172A] hover:bg-slate-50">
              Cancel
            </Button>
            <Button type="submit" className="bg-[#6D28D9] text-white hover:bg-[#8B5CF6]">Dispatch Trip</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function TripCard({ trip, onStatusChange }: { trip: TripRecord, onStatusChange: (status: TripStatus) => void }) {
  return (
    <div className="group rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-violet-200 cursor-grab active:cursor-grabbing">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{trip.tripId}</p>
          <p className="font-medium text-slate-900 mt-0.5">{trip.customerName}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-violet-600 opacity-0 group-hover:opacity-100 transition-opacity">
              <ChevronRight size={16} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40 border-slate-200 rounded-xl shadow-lg">
            <DropdownMenuItem onClick={() => onStatusChange('Assigned')} className="gap-2 cursor-pointer">
              <div className="h-2 w-2 rounded-full bg-blue-500" /> Staged
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onStatusChange('Running')} className="gap-2 cursor-pointer">
              <div className="h-2 w-2 rounded-full bg-purple-500" /> In Transit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onStatusChange('Completed')} className="gap-2 cursor-pointer">
              <div className="h-2 w-2 rounded-full bg-emerald-500" /> Completed
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onStatusChange('Cancelled')} className="gap-2 cursor-pointer">
              <div className="h-2 w-2 rounded-full bg-red-500" /> Cancelled
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="space-y-2 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <Truck size={14} className="text-slate-400 shrink-0" />
          <span className="truncate">{trip.assignedVehicle}</span>
        </div>
        <div className="flex items-center gap-2">
          <Users size={14} className="text-slate-400 shrink-0" />
          <span className="truncate">{trip.assignedDriver}</span>
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-500">
        <span>{trip.dateOfExecution}</span>
        <Badge variant="outline" className={`border-none shadow-sm ${trip.status === 'Assigned' ? 'bg-blue-50 text-blue-700' : trip.status === 'Running' ? 'bg-purple-50 text-purple-700' : trip.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{trip.status}</Badge>
      </div>
    </div>
  )
}

export default function OperationsModulePage({ company_id }: OperationsModulePageProps) {
  const [trips, setTrips] = useState<TripRecord[]>([])
  const [assets, setAssets] = useState<DispatchAsset[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [stagedAssets, setStagedAssets] = useState<DispatchAsset[]>([])

  useEffect(() => {
    Promise.all([
      fetchTrips(company_id),
      fetchVehicles(company_id),
      fetchDrivers(company_id)
    ]).then(([tripsData, vehiclesData, driversData]) => {
      setTrips(tripsData)
      
      const assetsData: DispatchAsset[] = [
        ...vehiclesData.map((v: any) => ({
          id: v.id,
          company_id,
          assetType: 'Vehicle' as const,
          name: v.make ? `${v.make} ${v.model}` : 'Unknown Vehicle',
          identifier: v.licensePlate || v.id,
          isAvailable: v.status?.toLowerCase() === 'active' || v.status?.toLowerCase() === 'available'
        })),
        ...driversData.map((d: any) => ({
          id: d.id,
          company_id,
          assetType: 'Driver' as const,
          name: d.firstName ? `${d.firstName} ${d.lastName}` : 'Unknown Driver',
          identifier: d.licenseNumber || d.id,
          isAvailable: d.status?.toLowerCase() === 'active' || d.status?.toLowerCase() === 'available'
        }))
      ]
      setAssets(assetsData)
    }).catch(console.error)
  }, [company_id])

  const availableAssets = useMemo(() => assets.filter((a) => a.isAvailable), [assets])

  const filteredTrips = useMemo(() => {
    return trips.filter((t) => t.tripId.toLowerCase().includes(searchQuery.toLowerCase()) || t.customerName.toLowerCase().includes(searchQuery.toLowerCase()))
  }, [trips, searchQuery])

  const handleCreateTrip = async (payload: Omit<TripRecord, 'id' | 'company_id'>) => {
    try {
      const response = await apiClient.post<TripRecord>('/trips', payload, { headers: { 'x-company-id': company_id } })
      setTrips((prev) => [response.data, ...prev])
      setStagedAssets([])
    } catch (err) {
      console.error(err)
    }
  }

  const updateTripStatus = async (id: string, newStatus: TripStatus) => {
    try {
      const tripToUpdate = trips.find(t => t.id === id)
      if (tripToUpdate) {
        await apiClient.put(`/trips/${id}`, { ...tripToUpdate, status: newStatus }, { headers: { 'x-company-id': company_id } })
        setTrips((prev) => prev.map((t) => t.id === id ? { ...t, status: newStatus } : t))
      }
    } catch (err) {
      console.error(err)
    }
  }

  const toggleStaging = (asset: DispatchAsset) => {
    const isStaged = stagedAssets.some((a) => a.id === asset.id)
    if (isStaged) {
      setStagedAssets((prev) => prev.filter((a) => a.id !== asset.id))
    } else {
      setStagedAssets((prev) => [...prev, asset])
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="border-white/40 bg-white/60 backdrop-blur-xl shadow-sm ring-1 ring-slate-200/50">
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="font-['Sora'] text-xs uppercase tracking-[0.24em] font-semibold text-slate-400">Operations Module</span>
            </div>
            <h2 className="font-['Sora'] text-3xl font-bold tracking-tight text-slate-900">
              Dispatch Board
            </h2>
            <p className="mt-2 max-w-3xl text-sm font-medium text-slate-500">
              Manage live fleet deployments, coordinate available assets, and track comprehensive trip histories.
            </p>
          </div>
          <div className="flex items-center gap-3 mt-4 lg:mt-0">
            <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-500/20 gap-2" onClick={() => setDialogOpen(true)}>
              <Plus size={16} />
              Create Trip
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex h-[calc(100vh-14rem)] gap-6 overflow-hidden">
        <Card className="flex w-80 shrink-0 flex-col overflow-hidden rounded-2xl border border-slate-200/60 bg-white/50 shadow-sm backdrop-blur-xl transition-all">
          <CardHeader className="border-b border-slate-100/80 bg-slate-50/50 pb-4 pt-5 backdrop-blur-md">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">Available Assets</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-slate-200">
            <div className="space-y-1">
              {availableAssets.length === 0 ? (
                <div className="flex h-32 flex-col items-center justify-center text-slate-400">
                  <Search size={24} className="mb-2 opacity-20" />
                  <p className="text-xs font-medium">No assets available</p>
                </div>
              ) : (
                availableAssets.map((asset) => {
                  const isStaged = stagedAssets.some((a) => a.id === asset.id)
                  return (
                    <button
                      key={asset.id}
                      onClick={() => toggleStaging(asset)}
                      className={`group flex w-full items-center justify-between rounded-lg p-2.5 text-left transition-all duration-200 ${
                        isStaged ? 'bg-violet-50 ring-1 ring-violet-200 shadow-sm' : 'hover:bg-slate-50 hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-inner transition-colors ${asset.assetType === 'Vehicle' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                          {asset.assetType === 'Vehicle' ? <Truck size={14} /> : <Users size={14} />}
                        </div>
                        <div className="overflow-hidden">
                          <p className="truncate text-sm font-medium text-slate-900">{asset.name}</p>
                          <p className="truncate text-xs text-slate-500">{asset.identifier}</p>
                        </div>
                      </div>
                      {isStaged && <div className="h-2 w-2 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.5)] shrink-0" />}
                    </button>
                  )
                })
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-1 gap-6 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-200">
          <div className="flex w-[320px] shrink-0 flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Staged</h3>
              <Badge variant="outline" className="border-none bg-slate-100 text-slate-600">{trips.filter(t => t.status === 'Assigned').length + (stagedAssets.length > 0 ? 1 : 0)}</Badge>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto rounded-xl bg-slate-100/50 p-2 scrollbar-thin scrollbar-thumb-slate-200">
              {stagedAssets.length > 0 && (
                <div className="rounded-xl border border-violet-200 bg-white p-4 shadow-sm ring-1 ring-violet-100 transition-all duration-200">
                  <div className="mb-3 flex items-center justify-between">
                    <Badge className="border-none bg-violet-100 text-violet-700 hover:bg-violet-200">Draft Trip</Badge>
                  </div>
                  <div className="mb-4 space-y-2">
                    {stagedAssets.map(asset => (
                      <div key={asset.id} className="flex items-center gap-2 text-sm text-slate-600">
                        {asset.assetType === 'Vehicle' ? <Truck size={14} /> : <Users size={14} />}
                        <span className="truncate font-medium">{asset.name}</span>
                      </div>
                    ))}
                  </div>
                  <Button size="sm" className="w-full bg-violet-600 text-white shadow-md shadow-violet-500/20 hover:bg-violet-700" onClick={() => setDialogOpen(true)}>Complete Setup</Button>
                </div>
              )}
              {trips.filter(t => t.status === 'Assigned').map(trip => (
                <TripCard key={trip.id} trip={trip} onStatusChange={(status) => updateTripStatus(trip.id, status)} />
              ))}
            </div>
          </div>

          <div className="flex w-[320px] shrink-0 flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">In Transit</h3>
              <Badge variant="outline" className="border-none bg-purple-50 text-purple-600">{trips.filter(t => t.status === 'Running').length}</Badge>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto rounded-xl bg-slate-100/50 p-2 scrollbar-thin scrollbar-thumb-slate-200">
              {trips.filter(t => t.status === 'Running').map(trip => (
                <TripCard key={trip.id} trip={trip} onStatusChange={(status) => updateTripStatus(trip.id, status)} />
              ))}
              {trips.filter(t => t.status === 'Running').length === 0 && (
                <div className="mt-8 flex flex-col items-center justify-center text-slate-400">
                  <Play size={24} className="mb-2 opacity-20" />
                  <p className="text-xs font-medium">No trips in transit</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex w-[320px] shrink-0 flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Completed</h3>
              <Badge variant="outline" className="border-none bg-emerald-50 text-emerald-600">{trips.filter(t => t.status === 'Completed').length}</Badge>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto rounded-xl bg-slate-100/50 p-2 scrollbar-thin scrollbar-thumb-slate-200">
              {trips.filter(t => t.status === 'Completed').map(trip => (
                <TripCard key={trip.id} trip={trip} onStatusChange={(status) => updateTripStatus(trip.id, status)} />
              ))}
              {trips.filter(t => t.status === 'Completed').length === 0 && (
                <div className="mt-8 flex flex-col items-center justify-center text-slate-400">
                  <CheckCircle2 size={24} className="mb-2 opacity-20" />
                  <p className="text-xs font-medium">No completed trips</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <CreateTripDialog
        open={dialogOpen}
        onOpenChange={(val) => setDialogOpen(val)}
        availableAssets={availableAssets}
        company_id={company_id}
        onSubmit={handleCreateTrip}
      />
    </div>
  )
}
