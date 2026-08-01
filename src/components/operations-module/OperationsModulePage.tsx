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
    <Dialog open={open} onOpenChange={onOpenChange}>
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
    <main className="min-h-screen bg-[#F8F8FC] px-6 py-8 font-sans text-[#0F172A] md:px-12 lg:px-16">
      <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6D28D9]">Operations Module</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#0F172A]">
              Dispatch Board
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
              Manage live fleet deployments, coordinate available assets, and track comprehensive trip histories.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button className="gap-2 bg-[#6D28D9] text-white shadow-sm transition-all hover:bg-[#8B5CF6]" onClick={() => setDialogOpen(true)}>
              <Plus size={16} />
              Create Trip
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <Card className="border-none bg-[#FFFFFF] shadow-sm ring-1 ring-slate-200/50 flex flex-col">
            <CardHeader className="border-b border-slate-100 pb-5 pt-6">
              <CardTitle className="text-lg font-medium text-[#0F172A]">Available Assets</CardTitle>
              <CardDescription className="text-slate-500">Click to stage vehicles and drivers for assignment.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-y-auto max-h-[400px]">
              <div className="divide-y divide-slate-100">
                {availableAssets.map((asset) => {
                  const isStaged = stagedAssets.some((a) => a.id === asset.id)
                  return (
                    <div
                      key={asset.id}
                      onClick={() => toggleStaging(asset)}
                      className={`flex cursor-pointer items-center justify-between p-4 transition-colors hover:bg-slate-50 ${isStaged ? 'bg-violet-50/50' : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${asset.assetType === 'Vehicle' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                          {asset.assetType === 'Vehicle' ? <Truck size={18} /> : <Users size={18} />}
                        </div>
                        <div>
                          <p className="font-medium text-[#0F172A]">{asset.name}</p>
                          <p className="text-xs text-slate-500">{asset.identifier}</p>
                        </div>
                      </div>
                      <div>
                        {isStaged ? (
                          <Badge variant="secondary" className="bg-[#6D28D9] text-white">Staged</Badge>
                        ) : (
                          <ChevronRight size={16} className="text-slate-300" />
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="border-none bg-[#FFFFFF] shadow-sm ring-1 ring-slate-200/50 flex flex-col">
            <CardHeader className="border-b border-slate-100 pb-5 pt-6 bg-slate-50/50">
              <CardTitle className="text-lg font-medium text-[#0F172A]">Dispatch Staging Area</CardTitle>
              <CardDescription className="text-slate-500">Review selected assets before finalizing the trip.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 flex-1 flex flex-col justify-between">
              {stagedAssets.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
                  Select assets from the left to begin staging a trip.
                </div>
              ) : (
                <div className="space-y-4">
                  {stagedAssets.map((asset) => (
                    <div key={asset.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-4">
                      <div className="flex items-center gap-3">
                        {asset.assetType === 'Vehicle' ? <Truck size={16} className="text-slate-400" /> : <Users size={16} className="text-slate-400" />}
                        <span className="font-medium text-[#0F172A]">{asset.name} <span className="text-slate-400 font-normal">({asset.identifier})</span></span>
                      </div>
                      <button onClick={() => toggleStaging(asset)} className="text-slate-400 hover:text-red-500">
                        <XCircle size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="pt-6">
                <Button 
                  disabled={stagedAssets.length === 0} 
                  className="w-full bg-[#0F172A] text-white hover:bg-slate-800"
                  onClick={() => setDialogOpen(true)}
                >
                  Proceed to Create Trip
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-none bg-[#FFFFFF] shadow-sm ring-1 ring-slate-200/50 mt-4">
          <CardHeader className="border-b border-slate-100 pb-5 pt-6 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="text-lg font-medium text-[#0F172A]">Trip Management Log</CardTitle>
              <CardDescription className="text-slate-500">Comprehensive timeline of active and completed trips.</CardDescription>
            </div>
            <div className="relative sm:w-72">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                className="h-9 border-slate-200 bg-slate-50 pl-9 text-sm focus-visible:ring-[#6D28D9]"
                placeholder="Search trip ID or customer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-sm">
                <thead className="bg-slate-50/50">
                  <tr>
                    <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Trip ID</th>
                    <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Customer</th>
                    <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Assigned Vehicle</th>
                    <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Assigned Driver</th>
                    <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Execution Date</th>
                    <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                    <th className="border-b border-slate-100 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTrips.map((trip) => (
                    <tr key={trip.id} className="group transition-colors hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-[#0F172A]">{trip.tripId}</td>
                      <td className="px-6 py-4 text-slate-600">{trip.customerName}</td>
                      <td className="px-6 py-4 text-slate-600">{trip.assignedVehicle}</td>
                      <td className="px-6 py-4 text-slate-600">{trip.assignedDriver}</td>
                      <td className="px-6 py-4 text-slate-600">{trip.dateOfExecution}</td>
                      <td className="px-6 py-4">
                        <Badge variant={tripVariant(trip.status)} className={`rounded-full shadow-none ${trip.status === 'Assigned' ? 'bg-blue-100 text-blue-700' : trip.status === 'Running' ? 'bg-purple-100 text-purple-700' : trip.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {trip.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 text-slate-400 opacity-0 group-hover:opacity-100 hover:text-[#6D28D9]">
                              Update
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40 border-slate-200">
                            <DropdownMenuItem onClick={() => updateTripStatus(trip.id, 'Assigned')} className="gap-2">
                              <CheckCircle2 size={14} className="text-blue-500" /> Assigned
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => updateTripStatus(trip.id, 'Running')} className="gap-2">
                              <Play size={14} className="text-purple-500" /> Running
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => updateTripStatus(trip.id, 'Completed')} className="gap-2">
                              <CheckCircle2 size={14} className="text-emerald-500" /> Completed
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => updateTripStatus(trip.id, 'Cancelled')} className="gap-2">
                              <XCircle size={14} className="text-red-500" /> Cancelled
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>

      <CreateTripDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        availableAssets={availableAssets}
        company_id={company_id}
        onSubmit={handleCreateTrip}
      />
    </main>
  )
}
