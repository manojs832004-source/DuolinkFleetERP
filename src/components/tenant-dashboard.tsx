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
    <Card className="border-violet-100">
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div>
          <p className="text-sm font-semibold text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{value}</p>
        </div>
        <div className="rounded-2xl border border-violet-100 bg-violet-50 p-3 text-violet-700">{icon}</div>
      </CardContent>
    </Card>
  )
}

function TenantStatusBadge({ status }: { status: TenantContext['status'] }) {
  return <Badge variant={status === 'Active' ? 'success' : 'warning'}>{status} Tenant</Badge>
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
    <Card className="border-violet-100">
      <CardHeader className="pb-3">
        <CardTitle className="text-base text-slate-900">Fleet Status Visualization Summary</CardTitle>
        <CardDescription>Real-time breakdown of trips and fleet availability.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>Trips Assigned vs Running</span>
            <span>{tripTotal} total</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="flex h-full">
              <div className="bg-violet-500" style={{ width: progressWidth(assignedTrips, tripTotal) }} />
              <div className="bg-fuchsia-400" style={{ width: progressWidth(runningTrips, tripTotal) }} />
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-violet-500" /> Assigned {assignedTrips}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-fuchsia-400" /> Running {runningTrips}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>Vehicles Available vs In Maintenance</span>
            <span>{vehicleTotal} total</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="flex h-full">
              <div className="bg-emerald-500" style={{ width: progressWidth(availableVehicles, vehicleTotal) }} />
              <div className="bg-amber-400" style={{ width: progressWidth(maintenanceVehicles, vehicleTotal) }} />
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Available {availableVehicles}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Maintenance {maintenanceVehicles}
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
    <section className="mt-6 space-y-6">
      <Card className="border-violet-200/70 bg-gradient-to-r from-white via-white to-violet-50/70">
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="font-['Sora'] text-xs uppercase tracking-[0.24em] text-slate-500">Tenant Dashboard</p>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-['Sora'] text-2xl font-semibold text-slate-900">{context.activeCompany.name}</h2>
              <TenantStatusBadge status={context.status} />
            </div>
            <p className="max-w-3xl text-sm text-slate-600">
              Tenant-scoped operations view isolated to the active company context.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button className="gap-2">
              <Route size={16} />
              Create Trip
            </Button>
            <Button variant="secondary" className="gap-2">
              <ReceiptText size={16} />
              Log Expense
            </Button>
            <Button variant="outline" className="gap-2">
              <PlusCircle size={16} />
              Add Vehicle
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Vehicle Count" value={String(context.metrics.vehicleCount)} icon={<Fuel size={18} />} />
        <StatCard label="Driver Count" value={String(context.metrics.driverCount)} icon={<ShieldAlert size={18} />} />
        <StatCard label="Running Trips" value={String(context.metrics.runningTrips)} icon={<Route size={18} />} />
        <StatCard label="Pending Expenses" value={currency(context.metrics.pendingExpenses)} icon={<ReceiptText size={18} />} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="border-violet-100">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-900">Real-Time Activity & Alerts</CardTitle>
            <CardDescription>Immediate attention items across compliance, maintenance, and finance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {context.alerts.map((alert) => (
              <div key={alert.id} className="rounded-2xl border border-violet-100 bg-slate-50/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      {alert.category === 'Compliance' ? (
                        <ShieldAlert size={14} className="text-violet-600" />
                      ) : alert.category === 'Maintenance' ? (
                        <Wrench size={14} className="text-violet-600" />
                      ) : (
                        <AlertTriangle size={14} className="text-violet-600" />
                      )}
                      <p className="font-semibold text-slate-900">{alert.title}</p>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{alert.description}</p>
                  </div>
                  <Badge variant={statusTone(alert.severity)}>{alert.severity}</Badge>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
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
