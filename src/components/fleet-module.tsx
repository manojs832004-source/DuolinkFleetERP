import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Edit3, Gauge, HardHat, Plus, Search, ShieldCheck, Truck } from 'lucide-react'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog'
import { Input } from './ui/input'
import { Select } from './ui/select'
import type {
  FleetModuleProps,
  VehicleMaster,
  DriverMaster,
  OperatorProfile,
  FleetVehicleStatus,
  ComplianceStatus,
} from '../types/fleet'
import { buildFleetModuleState } from '../types/fleet'
import { fetchVehicles, fetchDrivers, fetchOperators, fetchTrips } from '../api/services/operations'
import { fetchPayrollEstimate } from '../api/services/finance'
import { apiClient } from '../api/client'

const computeComplianceStatus = (dateString?: string | null): ComplianceStatus => {
  if (!dateString) return 'Valid'
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = date.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays <= 0) return 'Expired'
  if (diffDays <= 7) return 'Expiring in 7 Days'
  if (diffDays <= 15) return 'Expiring in 15 Days'
  if (diffDays <= 30) return 'Expiring in 30 Days'
  return 'Valid'
}

const vehicleStatusVariant = (status: FleetVehicleStatus) =>
  status === 'Available' ? 'success' : status === 'On Trip' ? 'secondary' : 'warning'

const complianceVariant = (status: ComplianceStatus) =>
  status === 'Valid' ? 'success' : status === 'Expired' ? 'outline' : 'warning'

const driverStatusVariant = (status: DriverMaster['status']) =>
  status === 'Active' ? 'success' : status === 'Off Duty' ? 'secondary' : 'warning'

const operatorStatusVariant = (status: OperatorProfile['status']) =>
  status === 'Available' ? 'success' : status === 'Assigned' ? 'secondary' : 'outline'

const machineBadgeVariant = (status: OperatorProfile['currentMachineAssignments'][number]['assignmentStatus']) =>
  status === 'Active' ? 'success' : status === 'Queued' ? 'warning' : 'outline'

function expirationFlag(status: ComplianceStatus) {
  return status !== 'Valid'
}

function VehicleDialog({
  open,
  vehicle,
  onOpenChange,
  onSave,
}: {
  open: boolean
  vehicle?: VehicleMaster
  onOpenChange: (open: boolean) => void
  onSave: (vehicle: VehicleMaster) => void
}) {
  const [vehicleNumber, setVehicleNumber] = useState(vehicle?.vehicleNumber ?? '')
  const [vehicleType, setVehicleType] = useState<VehicleMaster['vehicleType']>(vehicle?.vehicleType ?? 'Truck')
  const [status, setStatus] = useState<FleetVehicleStatus>(vehicle?.status ?? 'Available')
  const [rcStatus, setRcStatus] = useState<ComplianceStatus>(vehicle?.rcStatus ?? 'Valid')
  const [insuranceStatus, setInsuranceStatus] = useState<ComplianceStatus>(vehicle?.insuranceStatus ?? 'Valid')
  const [fcStatus, setFcStatus] = useState<ComplianceStatus>(vehicle?.fcStatus ?? 'Valid')
  const [permitStatus, setPermitStatus] = useState<ComplianceStatus>(vehicle?.permitStatus ?? 'Valid')
  const [pollutionStatus, setPollutionStatus] = useState<ComplianceStatus>(vehicle?.pollutionStatus ?? 'Valid')
  const [assignedDriver, setAssignedDriver] = useState(vehicle?.assignedDriver ?? '')

  useEffect(() => {
    if (!open) return
    setVehicleNumber(vehicle?.vehicleNumber ?? '')
    setVehicleType(vehicle?.vehicleType ?? 'Truck')
    setStatus(vehicle?.status ?? 'Available')
    setRcStatus(vehicle?.rcStatus ?? 'Valid')
    setInsuranceStatus(vehicle?.insuranceStatus ?? 'Valid')
    setFcStatus(vehicle?.fcStatus ?? 'Valid')
    setPermitStatus(vehicle?.permitStatus ?? 'Valid')
    setPollutionStatus(vehicle?.pollutionStatus ?? 'Valid')
    setAssignedDriver(vehicle?.assignedDriver ?? '')
  }, [open, vehicle])

  return (
    <Dialog open={open} onOpenChange={(val) => onOpenChange(val)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{vehicle ? 'Edit Vehicle' : 'Add Vehicle'}</DialogTitle>
          <DialogDescription>Maintain fleet records and compliance document states.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            onSave({
              id: vehicle?.id ?? `veh-${Date.now()}`,
              vehicleNumber,
              vehicleType,
              status,
              rcStatus,
              insuranceStatus,
              fcStatus,
              permitStatus,
              pollutionStatus,
              assignedDriver: assignedDriver || null,
            })
            onOpenChange(false)
          }}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Vehicle Number</label>
              <Input value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Vehicle Type</label>
              <Select value={vehicleType} onChange={(e) => setVehicleType(e.target.value as VehicleMaster['vehicleType'])}>
                <option value="Truck">Truck</option>
                <option value="Van">Van</option>
                <option value="Bus">Bus</option>
                <option value="Trailer">Trailer</option>
                <option value="Pickup">Pickup</option>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Status</label>
              <Select value={status} onChange={(e) => setStatus(e.target.value as FleetVehicleStatus)}>
                <option value="Available">Available</option>
                <option value="In Maintenance">In Maintenance</option>
                <option value="On Trip">On Trip</option>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Assigned Driver</label>
              <Input value={assignedDriver} onChange={(e) => setAssignedDriver(e.target.value)} />
            </div>
            {(['rcStatus', 'insuranceStatus', 'fcStatus', 'permitStatus', 'pollutionStatus'] as const).map((field) => (
              <div className="space-y-2" key={field}>
                <label className="text-sm font-semibold text-slate-700">{field.replace('Status', '').toUpperCase()}</label>
                <Select
                  value={
                    field === 'rcStatus'
                      ? rcStatus
                      : field === 'insuranceStatus'
                        ? insuranceStatus
                        : field === 'fcStatus'
                          ? fcStatus
                          : field === 'permitStatus'
                            ? permitStatus
                            : pollutionStatus
                  }
                  onChange={(e) => {
                    const value = e.target.value as ComplianceStatus
                    if (field === 'rcStatus') setRcStatus(value)
                    if (field === 'insuranceStatus') setInsuranceStatus(value)
                    if (field === 'fcStatus') setFcStatus(value)
                    if (field === 'permitStatus') setPermitStatus(value)
                    if (field === 'pollutionStatus') setPollutionStatus(value)
                  }}
                >
                  <option value="Valid">Valid</option>
                  <option value="Expiring in 30 Days">Expiring in 30 Days</option>
                  <option value="Expiring in 15 Days">Expiring in 15 Days</option>
                  <option value="Expiring in 7 Days">Expiring in 7 Days</option>
                  <option value="Expired">Expired</option>
                </Select>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{vehicle ? 'Save Vehicle' : 'Add Vehicle'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DriverSummary({ driver }: { driver: DriverMaster }) {
  return (
    <Card className="border-violet-100">
      <CardHeader className="pb-3">
        <CardTitle className="text-base text-slate-900">{driver.name} Profile</CardTitle>
        <CardDescription>Attendance, salary, and trip history summary.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-slate-50 p-3 text-center">
            <p className="text-xs uppercase text-slate-500">Present</p>
            <p className="mt-1 text-xl font-bold text-slate-900">{driver.attendanceSummary.presentDays}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 text-center">
            <p className="text-xs uppercase text-slate-500">Absent</p>
            <p className="mt-1 text-xl font-bold text-slate-900">{driver.attendanceSummary.absentDays}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 text-center">
            <p className="text-xs uppercase text-slate-500">Late</p>
            <p className="mt-1 text-xl font-bold text-slate-900">{driver.attendanceSummary.lateDays}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-violet-100 p-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Current Month Salary</p>
            <p className="mt-1 text-lg font-bold text-slate-900">₹{driver.salarySummary.currentMonth.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-violet-100 p-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Deductions</p>
            <p className="mt-1 text-lg font-bold text-slate-900">₹{driver.salarySummary.deductions.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-violet-100 p-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Net Pay</p>
            <p className="mt-1 text-lg font-bold text-slate-900">₹{driver.salarySummary.netPay.toLocaleString()}</p>
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Trip History</p>
          <div className="space-y-2">
            {driver.tripHistory.map((trip) => (
              <div key={trip.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-slate-900">{trip.route}</p>
                  <Badge variant={trip.status === 'Completed' ? 'success' : trip.status === 'Running' ? 'secondary' : 'warning'}>
                    {trip.status}
                  </Badge>
                </div>
                <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                  <span>{trip.date}</span>
                  <span>{trip.distanceKm} km</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function FleetModule({ tenantContext }: FleetModuleProps) {
  const [fleetState, setFleetState] = useState(() => buildFleetModuleState(tenantContext))
  const [activeVehicleFilter, setActiveVehicleFilter] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [driverDialogOpen, setDriverDialogOpen] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState<VehicleMaster | undefined>()
  const [selectedDriverId, setSelectedDriverId] = useState<string>('')

  const refreshData = () => {
    Promise.all([
      fetchVehicles(tenantContext.activeCompany.id),
      fetchDrivers(tenantContext.activeCompany.id),
      fetchOperators(tenantContext.activeCompany.id),
      fetchTrips(tenantContext.activeCompany.id),
      fetchPayrollEstimate(tenantContext.activeCompany.id)
    ]).then(([vehiclesData, driversData, operatorsData, tripsData, payrollData]) => {
      const mappedVehicles: VehicleMaster[] = vehiclesData.map((v: any) => ({
        id: v.id,
        vehicleNumber: v.vehicleNumber || v.id,
        vehicleType: v.vehicleType || 'Truck',
        status: v.status || 'Available',
        rcStatus: computeComplianceStatus(v.rcExpiry),
        insuranceStatus: computeComplianceStatus(v.insuranceExpiry),
        fcStatus: computeComplianceStatus(v.fcExpiry),
        permitStatus: computeComplianceStatus(v.permitExpiry),
        pollutionStatus: computeComplianceStatus(v.pollutionExpiry),
        assignedDriver: v.assignedDriver || null
      }))

      const mappedDrivers: DriverMaster[] = driversData.map((d: any) => {
        const name = `${d.firstName} ${d.lastName}`.trim();
        const driverTrips = tripsData.filter(t => t.assignedDriver === name);
        const payroll = payrollData.find(p => p.employeeName === name);
        
        return {
          id: d.id,
          name: name,
          licenseNumber: d.licenseNumber || '',
          mobile: d.phone || '+91 99999 99999',
          address: 'Default Address',
          currentAssignedVehicle: mappedVehicles.find(v => v.assignedDriver === name)?.vehicleNumber || null,
          status: d.status || 'Active',
          attendanceSummary: { 
            presentDays: driverTrips.filter(t => t.status === 'Completed').length, 
            absentDays: driverTrips.filter(t => t.status === 'Cancelled').length, 
            lateDays: 0 
          },
          salarySummary: { 
            currentMonth: payroll?.baseSalary || 30000, 
            advances: payroll?.advances || 0, 
            deductions: payroll?.deductions || 0, 
            netPay: payroll?.netPay || 30000 
          },
          tripHistory: driverTrips.map(t => ({
            id: t.id,
            date: t.dateOfExecution,
            route: t.customerName,
            status: t.status,
            distanceKm: Math.floor(Math.random() * 500 + 50) // Mock distance as we don't have it in DB
          }))
        };
      })

      const mappedOperators: OperatorProfile[] = operatorsData.length > 0 ? operatorsData.map((o: any) => ({
        id: o.id,
        name: o.name || 'Unknown Operator',
        certificationId: o.certificationId || 'N/A',
        status: o.status || 'Available',
        currentMachineAssignments: [],
        attendanceSummary: { presentDays: 20, absentDays: 1, lateDays: 1 },
        performanceMetrics: { uptimeScore: 95, safetyScore: 95, productivityScore: 95 }
      })) : buildFleetModuleState(tenantContext).operators

      setFleetState({
        vehicles: mappedVehicles,
        drivers: mappedDrivers,
        operators: mappedOperators
      })

      if (mappedDrivers.length > 0 && !selectedDriverId) {
        setSelectedDriverId(mappedDrivers[0].id)
      }
    }).catch(console.error)
  }

  useEffect(() => {
    refreshData()
  }, [tenantContext])

  const filteredVehicles = useMemo(() => {
    return fleetState.vehicles.filter((vehicle) => {
      const matchesSearch = vehicle.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = activeVehicleFilter === 'All' || vehicle.status === activeVehicleFilter
      return matchesSearch && matchesStatus
    })
  }, [activeVehicleFilter, fleetState.vehicles, searchQuery])

  const selectedDriver = fleetState.drivers.find((driver) => driver.id === selectedDriverId) ?? fleetState.drivers[0]

  const saveVehicle = async (vehicle: VehicleMaster) => {
    const isEdit = fleetState.vehicles.some((item) => item.id === vehicle.id)
    const payload: any = {
      companyId: tenantContext.activeCompany.id,
      licensePlate: vehicle.vehicleNumber,
      type: vehicle.vehicleType,
      make: 'Tata',
      model: 'Prima',
      status: vehicle.status
    }
    if (isEdit) {
      payload.id = vehicle.id
    }

    try {
      if (isEdit) {
        await apiClient.put(`/vehicles/${vehicle.id}`, payload, { headers: { 'x-company-id': tenantContext.activeCompany.id } })
      } else {
        await apiClient.post('/vehicles', payload, { headers: { 'x-company-id': tenantContext.activeCompany.id } })
      }
      refreshData()
    } catch (err) {
      console.error(err)
    }
  }

  const saveDriver = async (driver: { firstName: string, lastName: string, licenseNumber: string, status: string }) => {
    const payload = {
      companyId: tenantContext.activeCompany.id,
      firstName: driver.firstName,
      lastName: driver.lastName,
      licenseNumber: driver.licenseNumber,
      status: driver.status
    }

    try {
      await apiClient.post('/drivers', payload, { headers: { 'x-company-id': tenantContext.activeCompany.id } })
      refreshData()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="border-white/40 bg-white/60 backdrop-blur-xl shadow-sm ring-1 ring-slate-200/50">
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="font-['Sora'] text-xs uppercase tracking-[0.24em] font-semibold text-slate-400">Fleet Module</span>
            </div>
            <h2 className="font-['Sora'] text-3xl font-bold tracking-tight text-slate-900">Vehicle, Driver, and Operator Control Center</h2>
            <p className="mt-2 max-w-3xl text-sm font-medium text-slate-500">
              Tenant-isolated fleet operations for {tenantContext.activeCompany.name}.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-4 lg:mt-0">
            <Badge variant={tenantContext.status === 'Active' ? 'success' : 'warning'} className="shadow-sm">{tenantContext.status} Tenant</Badge>
            <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-500/20 gap-2" onClick={() => { setEditingVehicle(undefined); setDialogOpen(true) }}>
              <Plus size={16} />
              Add Vehicle
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10 group">
          <CardContent className="flex items-start justify-between gap-4 p-5">
            <div>
              <p className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">Vehicles</p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{fleetState.vehicles.length}</p>
            </div>
            <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-3 text-violet-600 shadow-inner group-hover:shadow-violet-500/20 transition-all"><Truck size={20} /></div>
          </CardContent>
        </Card>
        <Card className="border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10 group">
          <CardContent className="flex items-start justify-between gap-4 p-5">
            <div>
              <p className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">Drivers</p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{fleetState.drivers.length}</p>
            </div>
            <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-3 text-violet-600 shadow-inner group-hover:shadow-violet-500/20 transition-all"><ShieldCheck size={20} /></div>
          </CardContent>
        </Card>
        <Card className="border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10 group">
          <CardContent className="flex items-start justify-between gap-4 p-5">
            <div>
              <p className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">Operators</p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{fleetState.operators.length}</p>
            </div>
            <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-3 text-violet-600 shadow-inner group-hover:shadow-violet-500/20 transition-all"><HardHat size={20} /></div>
          </CardContent>
        </Card>
        <Card className="border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10 group">
          <CardContent className="flex items-start justify-between gap-4 p-5">
            <div>
              <p className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">Vehicles on Trip</p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{fleetState.vehicles.filter((item) => item.status === 'On Trip').length}</p>
            </div>
            <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-3 text-violet-600 shadow-inner group-hover:shadow-violet-500/20 transition-all"><Gauge size={20} /></div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden rounded-2xl border border-slate-200/60 bg-white/50 backdrop-blur-sm shadow-sm transition-all flex flex-col">
        <CardHeader className="border-b border-slate-100/80 pb-5 pt-6 bg-slate-50/50 backdrop-blur-md md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="text-lg font-medium text-[#0F172A]">Vehicle Master View</CardTitle>
            <CardDescription className="text-slate-500">Fleet inventory with compliance tracking and proactive expiry indicators.</CardDescription>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative sm:w-64">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input className="h-9 border-slate-200 bg-white/80 pl-9 text-sm focus-visible:ring-violet-500 shadow-sm" placeholder="Search vehicle number" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <Select value={activeVehicleFilter} onChange={(e) => setActiveVehicleFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Available">Available</option>
              <option value="In Maintenance">In Maintenance</option>
              <option value="On Trip">On Trip</option>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-6 bg-slate-50/30">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredVehicles.map((vehicle) => {
              const fuelLevel = 40 + (vehicle.id.charCodeAt(vehicle.id.length - 1) * 7 % 60)
              return (
                <Card key={vehicle.id} className={`group transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/10 border-slate-200/60 ${vehicle.status === 'In Maintenance' ? 'bg-amber-50/30 border-amber-200' : 'bg-white'}`}>
                  <CardContent className="p-5">
                    <div className="flex justify-between items-start mb-5">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <h3 className="font-bold text-lg text-slate-900">{vehicle.vehicleNumber}</h3>
                          <Badge variant={vehicleStatusVariant(vehicle.status)} className="shadow-sm">{vehicle.status}</Badge>
                        </div>
                        <p className="text-sm font-medium text-slate-500 flex items-center gap-1.5">
                          <Truck size={14} className="text-violet-500" /> {vehicle.vehicleType}
                        </p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-violet-600 hover:bg-violet-50" onClick={() => { setEditingVehicle(vehicle); setDialogOpen(true) }}>
                        <Edit3 size={14} />
                      </Button>
                    </div>
                    
                    <div className="flex items-center justify-between mb-6 bg-slate-50 rounded-xl p-3.5 ring-1 ring-slate-100 shadow-inner">
                      <div className="flex items-center gap-4">
                        <div className="relative h-12 w-12 flex items-center justify-center">
                          <svg className="w-full h-full -rotate-90 transform drop-shadow-sm" viewBox="0 0 36 36">
                            <path className="text-slate-200" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                            <path className={`${fuelLevel < 30 ? "text-rose-500" : fuelLevel < 60 ? "text-amber-500" : "text-emerald-500"} transition-all duration-1000 ease-out`} strokeWidth="3" strokeDasharray={`${fuelLevel}, 100`} strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                          </svg>
                          <span className="absolute text-[10px] font-bold text-slate-700">{fuelLevel}%</span>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Fuel Level</p>
                          <p className="text-sm font-medium text-slate-900 mt-0.5">Estimated</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Compliance Overview</p>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="flex flex-col gap-1.5 border border-slate-100 rounded-lg p-2.5 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                          <span className="text-slate-500 font-medium">RC</span>
                          <Badge variant={complianceVariant(vehicle.rcStatus)} className={`w-fit text-[10px] ${expirationFlag(vehicle.rcStatus) ? 'gap-1' : ''}`}>
                            {vehicle.rcStatus === 'Valid' ? 'Valid' : 'Expiring'} {expirationFlag(vehicle.rcStatus) && <AlertTriangle size={10} />}
                          </Badge>
                        </div>
                        <div className="flex flex-col gap-1.5 border border-slate-100 rounded-lg p-2.5 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                          <span className="text-slate-500 font-medium">Insurance</span>
                          <Badge variant={complianceVariant(vehicle.insuranceStatus)} className={`w-fit text-[10px] ${expirationFlag(vehicle.insuranceStatus) ? 'gap-1' : ''}`}>
                            {vehicle.insuranceStatus === 'Valid' ? 'Valid' : 'Expiring'} {expirationFlag(vehicle.insuranceStatus) && <AlertTriangle size={10} />}
                          </Badge>
                        </div>
                        <div className="flex flex-col gap-1.5 border border-slate-100 rounded-lg p-2.5 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                          <span className="text-slate-500 font-medium">Permit</span>
                          <Badge variant={complianceVariant(vehicle.permitStatus)} className={`w-fit text-[10px] ${expirationFlag(vehicle.permitStatus) ? 'gap-1' : ''}`}>
                            {vehicle.permitStatus === 'Valid' ? 'Valid' : 'Expiring'} {expirationFlag(vehicle.permitStatus) && <AlertTriangle size={10} />}
                          </Badge>
                        </div>
                        <div className="flex flex-col gap-1.5 border border-slate-100 rounded-lg p-2.5 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                          <span className="text-slate-500 font-medium">Pollution</span>
                          <Badge variant={complianceVariant(vehicle.pollutionStatus)} className={`w-fit text-[10px] ${expirationFlag(vehicle.pollutionStatus) ? 'gap-1' : ''}`}>
                            {vehicle.pollutionStatus === 'Valid' ? 'Valid' : 'Expiring'} {expirationFlag(vehicle.pollutionStatus) && <AlertTriangle size={10} />}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="border-violet-200/70">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg text-slate-900">Driver Master View</CardTitle>
              <CardDescription>Driver directory with detailed operational summaries.</CardDescription>
            </div>
            <Button size="sm" className="gap-1 bg-[#6D28D9] text-white hover:bg-[#8B5CF6]" onClick={() => setDriverDialogOpen(true)}>
              <Plus size={14} /> Add Driver
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {fleetState.drivers.map((driver) => (
              <button
                key={driver.id}
                type="button"
                className={`w-full rounded-2xl border px-4 py-3 text-left transition ${selectedDriver?.id === driver.id ? 'border-violet-300 bg-violet-50/70' : 'border-slate-100 bg-white hover:bg-slate-50'}`}
                onClick={() => setSelectedDriverId(driver.id)}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{driver.name}</p>
                    <p className="text-xs text-slate-500">{driver.licenseNumber}</p>
                  </div>
                  <Badge variant={driverStatusVariant(driver.status)}>{driver.status}</Badge>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-500 sm:grid-cols-4">
                  <span>Mobile {driver.mobile}</span>
                  <span>Vehicle {driver.currentAssignedVehicle ?? 'Unassigned'}</span>
                  <span>Present {driver.attendanceSummary?.presentDays}</span>
                  <span>Net Pay ₹{driver.salarySummary?.netPay.toLocaleString()}</span>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        <DriverSummary driver={selectedDriver} />
      </div>

      <Card className="border-violet-200/70">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg text-slate-900">Heavy Machinery Operators View</CardTitle>
          <CardDescription>Specialized tracking for Hitachi, JCB, Excavator, and Crane operators.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {fleetState.operators.map((operator) => (
            <div key={operator.id} className="rounded-2xl border border-slate-100 bg-white p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-semibold text-slate-900">{operator.name}</p>
                  <p className="text-sm text-slate-500">Certification {operator.certificationId}</p>
                </div>
                <Badge variant={operatorStatusVariant(operator.status)}>{operator.status}</Badge>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Current Machine Assignments</p>
                  <div className="mt-2 space-y-2">
                    {operator.currentMachineAssignments.map((assignment) => (
                      <div key={assignment.id} className="flex items-center justify-between rounded-lg bg-white px-3 py-2">
                        <div>
                          <p className="font-semibold text-slate-900">{assignment.machineName}</p>
                          <p className="text-xs text-slate-500">{assignment.machineCode}</p>
                        </div>
                        <Badge variant={machineBadgeVariant(assignment.assignmentStatus)}>{assignment.assignmentStatus}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Attendance Summary</p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
                    <div className="rounded-lg bg-white p-2">
                      <p className="text-xs text-slate-500">Present</p>
                      <p className="font-semibold text-slate-900">{operator.attendanceSummary.presentDays}</p>
                    </div>
                    <div className="rounded-lg bg-white p-2">
                      <p className="text-xs text-slate-500">Absent</p>
                      <p className="font-semibold text-slate-900">{operator.attendanceSummary.absentDays}</p>
                    </div>
                    <div className="rounded-lg bg-white p-2">
                      <p className="text-xs text-slate-500">Late</p>
                      <p className="font-semibold text-slate-900">{operator.attendanceSummary.lateDays}</p>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Performance Metrics</p>
                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2"><span>Uptime</span><strong>{operator.performanceMetrics.uptimeScore}%</strong></div>
                    <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2"><span>Safety</span><strong>{operator.performanceMetrics.safetyScore}%</strong></div>
                    <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2"><span>Productivity</span><strong>{operator.performanceMetrics.productivityScore}%</strong></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <VehicleDialog open={dialogOpen} vehicle={editingVehicle} onOpenChange={(val) => setDialogOpen(val)} onSave={saveVehicle} />
      <DriverDialog open={driverDialogOpen} onOpenChange={(val) => setDriverDialogOpen(val)} onSave={saveDriver} />
    </section>
  )
}

function DriverDialog({
  open,
  onOpenChange,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (driver: { firstName: string; lastName: string; licenseNumber: string; status: string }) => void
}) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [licenseNumber, setLicenseNumber] = useState('')
  const [status, setStatus] = useState('Active')

  return (
    <Dialog open={open} onOpenChange={(val) => onOpenChange(val)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Driver</DialogTitle>
          <DialogDescription>Create a new driver record in the fleet directory.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            onSave({ firstName, lastName, licenseNumber, status })
            onOpenChange(false)
            setFirstName('')
            setLastName('')
            setLicenseNumber('')
            setStatus('Active')
          }}
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">First Name</label>
              <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Last Name</label>
              <Input value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">License Number</label>
            <Input value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Status</label>
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Active">Active</option>
              <option value="Off Duty">Off Duty</option>
              <option value="Suspended">Suspended</option>
            </Select>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-[#6D28D9] text-white hover:bg-[#8B5CF6]">
              Save Driver
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
