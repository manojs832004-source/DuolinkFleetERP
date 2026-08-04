import { useMemo } from 'react'
import { AlertTriangle, Fuel, PlusCircle, ReceiptText, Route, ShieldAlert, Wrench } from 'lucide-react'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import type { TenantContext } from '../types/tenant-dashboard'

function currency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

function statusTone(severity: 'High' | 'Medium' | 'Low') {
  if (severity === 'High') return 'warning'
  if (severity === 'Medium') return 'secondary'
  return 'outline'
}

function progressWidth(value: number, total: number) {
  if (total <= 0) return '0%'
  return `${Math.max(8, Math.min(100, Math.round((value / total) * 100)))}%`
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <Card className="border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10 group">
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div>
          <p className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-3 text-violet-600 shadow-inner group-hover:shadow-violet-500/20 transition-all">
          {icon}
        </div>
      </CardContent>
    </Card>
  )
}

function TenantStatusBadge({ status }: { status: TenantContext['status'] }) {
  return (
    <Badge 
      variant={status === 'Active' ? 'success' : 'warning'} 
      className="shadow-sm shadow-black/5"
    >
      {status} Tenant
    </Badge>
  )
}

function FleetVisualization({ assignedTrips, runningTrips, availableVehicles, maintenanceVehicles }: {
  assignedTrips: number
  runningTrips: number
  availableVehicles: number
  maintenanceVehicles: number
}) {
  const tripTotal = assignedTrips + runningTrips
  const vehicleTotal = availableVehicles + maintenanceVehicles

  return (
    <Card className="border-slate-200/60 bg-white/50 backdrop-blur-sm shadow-sm transition-all hover:shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold tracking-tight text-slate-900">Fleet Status Visualization</CardTitle>
        <CardDescription>Real-time breakdown of trips and fleet availability.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm font-medium text-slate-700">
            <span>Trips Assigned vs Running</span>
            <span className="text-slate-500">{tripTotal} total</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100/80 shadow-inner">
            <div className="flex h-full">
              <div className="bg-gradient-to-r from-violet-500 to-indigo-500 shadow-[0_0_10px_rgba(139,92,246,0.5)] transition-all duration-1000" style={{ width: progressWidth(assignedTrips, tripTotal) }} />
              <div className="bg-gradient-to-r from-fuchsia-400 to-pink-500 shadow-[0_0_10px_rgba(232,121,249,0.5)] transition-all duration-1000" style={{ width: progressWidth(runningTrips, tripTotal) }} />
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-violet-500 shadow-sm shadow-violet-500/50" /> Assigned {assignedTrips}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-fuchsia-400 shadow-sm shadow-fuchsia-400/50" /> Running {runningTrips}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm font-medium text-slate-700">
            <span>Vehicles Available vs In Maintenance</span>
            <span className="text-slate-500">{vehicleTotal} total</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100/80 shadow-inner">
            <div className="flex h-full">
              <div className="bg-gradient-to-r from-emerald-400 to-emerald-500 shadow-[0_0_10px_rgba(52,211,153,0.5)] transition-all duration-1000" style={{ width: progressWidth(availableVehicles, vehicleTotal) }} />
              <div className="bg-gradient-to-r from-amber-400 to-orange-400 shadow-[0_0_10px_rgba(251,191,36,0.5)] transition-all duration-1000" style={{ width: progressWidth(maintenanceVehicles, vehicleTotal) }} />
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" /> Available {availableVehicles}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50" /> Maintenance {maintenanceVehicles}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function TenantDashboard({ context }: { context: TenantContext }) {
  const summary = useMemo(() => {
    const availableVehicles = Math.max(0, context.metrics.vehicleCount - 4)
    const maintenanceVehicles = Math.max(2, Math.ceil(context.metrics.vehicleCount * 0.08))
    const assignedTrips = Math.max(0, context.metrics.runningTrips + 8)
    const runningTrips = context.metrics.runningTrips

    return {
      availableVehicles,
      maintenanceVehicles,
      assignedTrips,
      runningTrips,
    }
  }, [context.metrics.runningTrips, context.metrics.vehicleCount])

  return (
    <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="border-white/40 bg-white/60 backdrop-blur-xl shadow-sm ring-1 ring-slate-200/50">
        <CardContent className="flex flex-col gap-5 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="font-['Sora'] text-xs uppercase tracking-[0.24em] font-semibold text-slate-400">Tenant Dashboard</p>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-['Sora'] text-3xl font-bold tracking-tight text-slate-900">{context.activeCompany.name}</h2>
              <TenantStatusBadge status={context.status} />
            </div>
            <p className="max-w-3xl text-sm font-medium text-slate-500">
              Tenant-scoped operations view isolated to the active company context.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button className="gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-500/20">
              <Route size={16} />
              Create Trip
            </Button>
            <Button variant="secondary" className="gap-2 bg-white/80 hover:bg-white border border-slate-200 shadow-sm">
              <ReceiptText size={16} className="text-slate-600" />
              Log Expense
            </Button>
            <Button variant="outline" className="gap-2 bg-white/50 hover:bg-white/80 shadow-sm backdrop-blur-sm">
              <PlusCircle size={16} className="text-slate-600" />
              Add Vehicle
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Vehicle Count" value={String(context.metrics.vehicleCount)} icon={<Fuel size={20} />} />
        <StatCard label="Driver Count" value={String(context.metrics.driverCount)} icon={<ShieldAlert size={20} />} />
        <StatCard label="Running Trips" value={String(context.metrics.runningTrips)} icon={<Route size={20} />} />
        <StatCard label="Pending Expenses" value={currency(context.metrics.pendingExpenses)} icon={<ReceiptText size={20} />} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border-slate-200/60 bg-white/50 backdrop-blur-sm shadow-sm transition-all hover:shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold tracking-tight text-slate-900">Real-Time Activity & Alerts</CardTitle>
            <CardDescription>Immediate attention items across compliance, maintenance, and finance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {context.alerts.map((alert) => (
              <div key={alert.id} className="group relative overflow-hidden rounded-2xl border border-slate-200/60 bg-white/60 p-4 shadow-sm transition-all hover:shadow-md hover:bg-white/90 cursor-pointer">
                <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-transparent to-transparent group-hover:from-violet-400 group-hover:to-indigo-500 transition-all duration-300" />
                <div className="flex items-start justify-between gap-3 pl-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="rounded-lg bg-violet-50 p-1.5 text-violet-600 shadow-inner group-hover:bg-violet-100 transition-colors">
                        {alert.category === 'Compliance' ? (
                          <ShieldAlert size={14} />
                        ) : alert.category === 'Maintenance' ? (
                          <Wrench size={14} />
                        ) : (
                          <AlertTriangle size={14} />
                        )}
                      </div>
                      <p className="font-semibold text-slate-900 group-hover:text-violet-700 transition-colors">{alert.title}</p>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{alert.description}</p>
                  </div>
                  <Badge variant={statusTone(alert.severity)} className="shadow-sm">{alert.severity}</Badge>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs font-medium text-slate-400 pl-2">
                  <span>{alert.category}</span>
                  <span>{new Date(alert.timestamp).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <FleetVisualization
          assignedTrips={summary.assignedTrips}
          runningTrips={summary.runningTrips}
          availableVehicles={summary.availableVehicles}
          maintenanceVehicles={summary.maintenanceVehicles}
        />
      </div>
    </section>
  )
}
