import { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { Navigation2, Activity, Key, MapPin, Gauge, Route, Truck, X } from 'lucide-react'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import type { VehicleLocation } from '../../types/tracking'
import { useQuery } from '@tanstack/react-query'
import { fetchTrackingLocations } from '../../api/services/tracking'

interface LiveTrackingPageProps {
  company_id: string
}

function statusColor(status: VehicleLocation['status']) {
  if (status === 'Moving') return 'bg-emerald-500'
  if (status === 'Idling') return 'bg-amber-500'
  return 'bg-slate-400'
}



function TelemetryDetailPanel({ vehicle, onClose }: { vehicle: VehicleLocation, onClose: () => void }) {
  return (
    <Card className="absolute right-6 top-6 z-20 w-80 border-none bg-white/95 shadow-2xl ring-1 ring-slate-200/50 backdrop-blur-md">
      <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4 pt-5">
        <div>
          <CardTitle className="text-base font-semibold text-[#0F172A]">{vehicle.vehicleIdentifier}</CardTitle>
          <div className="mt-1 flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${statusColor(vehicle.status)}`} />
            <span className="text-xs font-medium text-slate-500">{vehicle.status}</span>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 text-slate-400 hover:text-slate-700">
          <X size={16} />
        </Button>
      </CardHeader>
      <CardContent className="p-5 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">
              <Gauge size={14} className="text-[#8B5CF6]" />
              Speed
            </div>
            <p className="text-lg font-bold text-[#0F172A]">{vehicle.telemetry.speedKmh} <span className="text-sm font-medium text-slate-400">km/h</span></p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">
              <Key size={14} className={vehicle.ignition === 'On' ? 'text-emerald-500' : 'text-slate-400'} />
              Ignition
            </div>
            <p className="text-lg font-bold text-[#0F172A]">{vehicle.ignition}</p>
          </div>
        </div>

        <div className="space-y-3 rounded-lg bg-slate-50 p-3 ring-1 ring-slate-100">
          <div className="flex items-start gap-3">
            <MapPin size={16} className="mt-0.5 text-[#6D28D9]" />
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Coordinates</p>
              <p className="text-sm font-medium text-[#0F172A]">
                {vehicle.telemetry.latitude.toFixed(4)}, {vehicle.telemetry.longitude.toFixed(4)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Route size={16} className="mt-0.5 text-[#6D28D9]" />
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Active Route</p>
              <p className="text-sm font-medium text-[#0F172A]">
                {vehicle.activeRoute || 'No active route'}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Assigned Driver</p>
          <div className="flex items-center gap-3 rounded-lg border border-slate-100 p-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F8F8FC] text-[#6D28D9]">
              <span className="text-xs font-bold">{vehicle.assignedDriver?.charAt(0) || '?'}</span>
            </div>
            <span className="text-sm font-medium text-[#0F172A]">{vehicle.assignedDriver || 'Unassigned'}</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Speed Trend (Last 5m)</p>
          </div>
          <div className="flex h-12 items-end gap-1">
            {vehicle.recentSpeedChanges.map((speed, i) => {
              const height = Math.max(10, (speed / 100) * 100)
              return (
                <div key={i} className="flex-1 rounded-t-sm bg-[#A855F7]/30 transition-all hover:bg-[#A855F7]" style={{ height: `${height}%` }} />
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function LiveTrackingPage({ company_id }: LiveTrackingPageProps) {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null)

  const { data: vehicles = [] } = useQuery({
    queryKey: ['tracking', company_id],
    queryFn: () => fetchTrackingLocations(company_id),
    refetchInterval: 5000 // Refresh every 5 seconds for live tracking
  })

  const selectedVehicle = useMemo(() => {
    return vehicles.find(v => v.id === selectedVehicleId) || null
  }, [vehicles, selectedVehicleId])

  return (
    <main className="flex h-[calc(100vh-2rem)] w-full gap-6 bg-[#F8F8FC] p-6 font-sans text-[#0F172A]">
      <aside className="flex w-80 flex-col overflow-hidden rounded-xl border-none bg-[#FFFFFF] shadow-sm ring-1 ring-slate-200/50">
        <div className="border-b border-slate-100 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6D28D9]">Live Telemetry</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#0F172A]">Active Fleet</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <div className="space-y-2">
            {vehicles.map((vehicle) => {
              const isSelected = vehicle.id === selectedVehicleId
              return (
                <button
                  key={vehicle.id}
                  onClick={() => setSelectedVehicleId(vehicle.id)}
                  className={`flex w-full flex-col items-start gap-3 rounded-lg p-3 text-left transition-all ${isSelected ? 'bg-violet-50/80 ring-1 ring-[#8B5CF6]/30' : 'hover:bg-slate-50'}`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Truck size={16} className={isSelected ? 'text-[#6D28D9]' : 'text-slate-400'} />
                      <span className="font-semibold text-[#0F172A]">{vehicle.vehicleIdentifier}</span>
                    </div>
                    <Badge variant="outline" className={`border-none ${vehicle.tripStatus === 'In Transit' || vehicle.tripStatus === 'On Schedule' ? 'bg-blue-50 text-blue-700' : vehicle.tripStatus === 'Delayed' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                      {vehicle.tripStatus}
                    </Badge>
                  </div>
                  
                  <div className="flex w-full items-center justify-between text-xs font-medium">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <span className={`h-2 w-2 rounded-full ${statusColor(vehicle.status)}`} />
                      {vehicle.status}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 text-slate-600">
                        <Gauge size={12} className="text-slate-400" />
                        {vehicle.telemetry.speedKmh} km/h
                      </span>
                      <span className="flex items-center gap-1 text-slate-600">
                        <Key size={12} className={vehicle.ignition === 'On' ? 'text-emerald-500' : 'text-slate-400'} />
                        {vehicle.ignition}
                      </span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </aside>

      <section className="relative flex-1 rounded-xl">
        <MapContainer 
          center={[18.5204, 73.8567]} 
          zoom={12} 
          style={{ height: '100%', width: '100%', zIndex: 0 }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {vehicles.map((vehicle) => (
            <Marker 
              key={vehicle.id} 
              position={[vehicle.telemetry.latitude, vehicle.telemetry.longitude]}
              eventHandlers={{
                click: () => setSelectedVehicleId(vehicle.id)
              }}
            >
              <Popup>
                <div>
                  <strong>ID:</strong> {vehicle.vehicleIdentifier}<br />
                  <strong>Speed:</strong> {vehicle.telemetry.speedKmh} km/h
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
        {selectedVehicle && (
          <TelemetryDetailPanel vehicle={selectedVehicle} onClose={() => setSelectedVehicleId(null)} />
        )}
      </section>
    </main>
  )
}
