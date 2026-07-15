import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Activity, Building2, ChevronsUpDown, Filter, LayoutDashboard, LogOut, MapPin, Pencil, Plus, Search, Users, Truck, Banknote, Wrench, ShieldCheck, BarChart3 } from 'lucide-react'
import { Badge } from './components/ui/badge'
import { Button } from './components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './components/ui/dropdown-menu'
import { Input } from './components/ui/input'
import { Select } from './components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs'
import { PlatformOpsSection } from './components/platform-ops'
import { FleetModule } from './components/fleet-module'
import { TenantDashboard } from './components/tenant-dashboard'
import CustomerModulePage from './components/customer-module/CustomerModulePage'
import OperationsModulePage from './components/operations-module/OperationsModulePage'
import LiveTrackingPage from './components/tracking-module/LiveTrackingPage'
import FinanceModulePage from './components/finance-module/FinanceModulePage'
import MaintenanceModulePage from './components/maintenance-module/MaintenanceModulePage'
import DocumentCompliancePage from './components/documents-module/DocumentCompliancePage'
import ReportsModulePage from './components/reports-module/ReportsModulePage'
import {
  auditLogsMock,
  companyProfilesMock,
  type AuditLogEntry,
  type CompanyFormInput,
  type CompanyHubTabState,
  type CompanyProfile,
  type CompanyStatus,
  type CompanyTier,
} from './types/company'
import type { TenantContext } from './types/tenant-dashboard'
import { fetchCompanies, createCompany } from './api/services/companies'

type AuthState = {
  isAuthenticated: boolean
  role: 'superadmin' | 'tenant' | null
  companyId: string | null
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

type DialogMode = 'create' | 'edit'

const hubTabs: Array<CompanyHubTabState['activeTab']> = [
  'Overview',
  'Members',
  'Drivers',
  'Operators',
  'Vehicles',
  'Subscription',
  'Permissions',
  'Logs',
]

function statusVariant(status: CompanyStatus): 'success' | 'warning' {
  return status === 'Active' ? 'success' : 'warning'
}

function tierVariant(tier: CompanyTier): 'default' | 'secondary' | 'outline' {
  if (tier === 'Enterprise') return 'default'
  if (tier === 'Growth') return 'secondary'
  return 'outline'
}

function CompanyFormDialog({
  open,
  mode,
  initialData,
  onOpenChange,
  onSubmit,
}: {
  open: boolean
  mode: DialogMode
  initialData?: CompanyProfile
  onOpenChange: (value: boolean) => void
  onSubmit: (payload: CompanyFormInput, companyId?: string) => void
}) {
  const [name, setName] = useState(initialData?.name ?? '')
  const [adminEmail, setAdminEmail] = useState('')
  const [domain, setDomain] = useState('')
  const [status, setStatus] = useState<CompanyStatus>(initialData?.status ?? 'Active')
  const [subscriptionTier, setSubscriptionTier] = useState<CompanyTier>(
    initialData?.subscriptionTier ?? 'Starter',
  )

  useEffect(() => {
    setName(initialData?.name ?? '')
    setStatus(initialData?.status ?? 'Active')
    setSubscriptionTier(initialData?.subscriptionTier ?? 'Starter')
    setAdminEmail('')
    setDomain('')
  }, [initialData, open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Create Company' : 'Edit Company'}</DialogTitle>
          <DialogDescription>Manage company details and assign subscription tier.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit(
              {
                name: name.trim(),
                adminEmail: adminEmail.trim(),
                domain: domain.trim(),
                status,
                subscriptionTier,
              },
              initialData?.id,
            )
            onOpenChange(false)
          }}
        >
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Company Name</label>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter company name"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Admin Email</label>
            <Input
              type="email"
              value={adminEmail}
              onChange={(event) => setAdminEmail(event.target.value)}
              placeholder="admin@company.com"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Tenant Domain</label>
            <Input
              value={domain}
              onChange={(event) => setDomain(event.target.value)}
              placeholder="company.duolink.app"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Subscription Tier</label>
            <Select
              value={subscriptionTier}
              onChange={(event) => setSubscriptionTier(event.target.value as CompanyTier)}
            >
              <option value="Starter">Starter</option>
              <option value="Growth">Growth</option>
              <option value="Enterprise">Enterprise</option>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Status</label>
            <Select value={status} onChange={(event) => setStatus(event.target.value as CompanyStatus)}>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{mode === 'create' ? 'Create Company' : 'Save Changes'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function CompanyHub({ company, logs }: { company: CompanyProfile; logs: AuditLogEntry[] }) {
  const [tabState, setTabState] = useState<CompanyHubTabState>({
    activeTab: 'Overview',
  })

  const tabCard = (title: string, value: number | string) => (
    <Card className="border-violet-100">
      <CardHeader className="pb-2">
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </CardContent>
    </Card>
  )

  return (
    <Card className="border-violet-200/70">
      <CardHeader className="gap-3 pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <CardTitle className="text-lg text-slate-900">Company Hub</CardTitle>
          <CardDescription>Tenant deep-dive for {company.name}</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={statusVariant(company.status)}>{company.status}</Badge>
          <Badge variant={tierVariant(company.subscriptionTier)}>{company.subscriptionTier}</Badge>
          <Badge variant="outline">Tenant ID: {company.id}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs
          value={tabState.activeTab}
          onValueChange={(value) => setTabState({ activeTab: value as CompanyHubTabState['activeTab'] })}
        >
          <TabsList>
            {hubTabs.map((tab) => (
              <TabsTrigger key={tab} value={tab}>
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="Overview">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {tabCard('Members', company.members)}
              {tabCard('Drivers', company.drivers)}
              {tabCard('Operators', company.operators)}
              {tabCard('Vehicles', company.vehicles)}
              {tabCard('Monthly Revenue', currencyFormatter.format(company.monthlyRevenue))}
              {tabCard('Permissions Score', `${company.permissionsScore}%`)}
              {tabCard('Last Sync', new Date(company.lastSync).toLocaleString())}
              {tabCard('Tenant Status', company.status)}
            </div>
          </TabsContent>
          <TabsContent value="Members">
            <Card className="border-violet-100">
              <CardContent className="py-8 text-sm text-slate-600">
                {company.members} total members are provisioned for this tenant.
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="Drivers">
            <Card className="border-violet-100">
              <CardContent className="py-8 text-sm text-slate-600">
                {company.drivers} active drivers currently mapped to assignments.
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="Operators">
            <Card className="border-violet-100">
              <CardContent className="py-8 text-sm text-slate-600">
                {company.operators} operations users are configured for dispatch control.
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="Vehicles">
            <Card className="border-violet-100">
              <CardContent className="py-8 text-sm text-slate-600">
                {company.vehicles} vehicles are enrolled with telemetry profiles.
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="Subscription">
            <Card className="border-violet-100">
              <CardContent className="py-8 text-sm text-slate-600">
                Current plan is {company.subscriptionTier} with monthly billing visibility in finance reports.
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="Permissions">
            <Card className="border-violet-100">
              <CardContent className="py-8 text-sm text-slate-600">
                Permissions policy health is {company.permissionsScore}% based on recent role audits.
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="Logs">
            <Card className="border-violet-100">
              <CardHeader className="pb-3">
                <CardTitle className="text-base text-slate-900">Audit Logs</CardTitle>
                <CardDescription>
                  Tracks login, logout, create, update, delete, approve, and reject events.
                </CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-separate border-spacing-0 text-left text-sm">
                  <thead>
                    <tr>
                      <th className="border-b border-violet-100 px-3 py-2 font-semibold text-slate-600">User</th>
                      <th className="border-b border-violet-100 px-3 py-2 font-semibold text-slate-600">Action</th>
                      <th className="border-b border-violet-100 px-3 py-2 font-semibold text-slate-600">Timestamp</th>
                      <th className="border-b border-violet-100 px-3 py-2 font-semibold text-slate-600">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((entry) => (
                      <tr key={entry.id} className="odd:bg-slate-50/60">
                        <td className="border-b border-violet-50 px-3 py-2 text-slate-800">{entry.user}</td>
                        <td className="border-b border-violet-50 px-3 py-2">
                          <Badge variant="outline">{entry.action}</Badge>
                        </td>
                        <td className="border-b border-violet-50 px-3 py-2 text-slate-600">
                          {new Date(entry.timestamp).toLocaleString()}
                        </td>
                        <td className="border-b border-violet-50 px-3 py-2 text-slate-700">{entry.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function AdminCompaniesView() {
  const [companies, setCompanies] = useState<CompanyProfile[]>([])
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('')
  
  useEffect(() => {
    fetchCompanies().then((data) => {
      setCompanies(data as CompanyProfile[])
      if (data.length > 0) {
        setSelectedCompanyId(data[0].id)
      }
    }).catch(console.error)
  }, [])

  const [searchQuery, setSearchQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<'All' | CompanyStatus>('All')
  const [tierFilter, setTierFilter] = useState<'All' | CompanyTier>('All')
  const [dialogOpen, setDialogOpen] = useState<boolean>(false)
  const [dialogMode, setDialogMode] = useState<DialogMode>('create')
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null)

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const matchesSearch = company.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'All' || company.status === statusFilter
      const matchesTier = tierFilter === 'All' || company.subscriptionTier === tierFilter
      return matchesSearch && matchesStatus && matchesTier
    })
  }, [companies, searchQuery, statusFilter, tierFilter])

  const selectedCompany = useMemo(() => {
    return companies.find((company) => company.id === selectedCompanyId) ?? companies[0]
  }, [companies, selectedCompanyId])

  const selectedCompanyLogs = useMemo(() => {
    if (!selectedCompany) return []
    return auditLogsMock.filter((entry) => entry.companyId === selectedCompany.id)
  }, [selectedCompany?.id])

  const editingCompany = useMemo(() => {
    return editingCompanyId ? companies.find((company) => company.id === editingCompanyId) : undefined
  }, [companies, editingCompanyId])

  const openCreate = () => {
    setDialogMode('create')
    setEditingCompanyId(null)
    setDialogOpen(true)
  }

  const openEdit = (companyId: string) => {
    setDialogMode('edit')
    setEditingCompanyId(companyId)
    setDialogOpen(true)
  }

  const applySuspend = (companyId: string) => {
    setCompanies((prev) =>
      prev.map((company) => (company.id === companyId ? { ...company, status: 'Suspended' } : company)),
    )
  }

  const applyActivate = (companyId: string) => {
    setCompanies((prev) =>
      prev.map((company) => (company.id === companyId ? { ...company, status: 'Active' } : company)),
    )
  }

  const handleFormSubmit = async (payload: CompanyFormInput, companyId?: string) => {
    if (dialogMode === 'create') {
      try {
        const created = await createCompany({
          name: payload.name,
          adminEmail: payload.adminEmail,
          domain: payload.domain,
          status: payload.status,
          subscriptionTier: payload.subscriptionTier,
        })
        setCompanies((prev) => [created as CompanyProfile, ...prev])
        setSelectedCompanyId(created.id)
      } catch (err) {
        console.error('Failed to create company', err)
      }
      return
    }

    if (!companyId) {
      return
    }

    setCompanies((prev) =>
      prev.map((company) =>
        company.id === companyId
          ? {
              ...company,
              name: payload.name,
              status: payload.status,
              subscriptionTier: payload.subscriptionTier,
            }
          : company,
      ),
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <Card className="border-violet-200/70 bg-gradient-to-r from-white via-white to-violet-50/80">
        <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-['Sora'] text-xs uppercase tracking-[0.24em] text-slate-500">Duolink Fleet ERP</p>
            <h1 className="mt-2 font-['Sora'] text-2xl font-semibold text-slate-900 md:text-3xl">
              Super Admin Company Management
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Super Admin</Badge>
            <Badge variant="outline">{new Date().toLocaleString()}</Badge>
          </div>
        </CardContent>
      </Card>

      <Card className="border-violet-200/70">
        <CardHeader className="gap-4 pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <CardTitle className="text-lg text-slate-900">Companies List</CardTitle>
            <CardDescription>
              Search, filter, and manage tenant accounts across subscription tiers.
            </CardDescription>
          </div>
          <Button onClick={openCreate} className="gap-2">
            <Plus size={16} />
            Create Company
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <Input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search company name"
                className="pl-9"
              />
            </div>
            <div className="relative">
              <Filter
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <Select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as 'All' | CompanyStatus)}
                className="pl-9"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
              </Select>
            </div>
            <Select
              value={tierFilter}
              onChange={(event) => setTierFilter(event.target.value as 'All' | CompanyTier)}
            >
              <option value="All">All Tiers</option>
              <option value="Starter">Starter</option>
              <option value="Growth">Growth</option>
              <option value="Enterprise">Enterprise</option>
            </Select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-violet-100">
            <table className="w-full min-w-[820px] border-separate border-spacing-0 text-left text-sm">
              <thead className="bg-violet-50/80">
                <tr>
                  <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">
                    Company Name
                  </th>
                  <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">
                    Status
                  </th>
                  <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">
                    Subscription Tier
                  </th>
                  <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredCompanies.map((company) => (
                  <tr
                    key={company.id}
                    className={`transition hover:bg-violet-50/50 ${company.status === 'Suspended' ? 'bg-amber-50/50' : 'bg-white'}`}
                  >
                    <td className="border-b border-violet-50 px-4 py-3">
                      <button
                        type="button"
                        className="flex items-center gap-2 font-semibold text-slate-800 hover:text-violet-700"
                        onClick={() => setSelectedCompanyId(company.id)}
                      >
                        <Building2 size={14} />
                        {company.name}
                      </button>
                    </td>
                    <td className="border-b border-violet-50 px-4 py-3">
                      <Badge variant={statusVariant(company.status)}>{company.status}</Badge>
                    </td>
                    <td className="border-b border-violet-50 px-4 py-3">
                      <Badge variant={tierVariant(company.subscriptionTier)}>{company.subscriptionTier}</Badge>
                    </td>
                    <td className="border-b border-violet-50 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(company.id)}
                          className="gap-1"
                        >
                          <Pencil size={12} />
                          Edit Company
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="secondary" size="sm" className="gap-1">
                              <ChevronsUpDown size={12} />
                              Actions
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={openCreate}>Create Company</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEdit(company.id)}>
                              Edit Company
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => applySuspend(company.id)}>
                              Suspend Company
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => applyActivate(company.id)}>
                              Activate Company
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {selectedCompany && <CompanyHub company={selectedCompany} logs={selectedCompanyLogs} />}

      <CompanyFormDialog
        open={dialogOpen}
        mode={dialogMode}
        initialData={editingCompany}
        onOpenChange={setDialogOpen}
        onSubmit={handleFormSubmit}
      />
    </div>
  )
}

function TenantDashboardView({ companyId }: { companyId: string }) {
  const selectedCompany = useMemo(() => {
    return companyProfilesMock.find((company) => company.id === companyId) ?? companyProfilesMock[0]
  }, [companyId])

  const tenantContext = useMemo<TenantContext>(() => {
    return {
      activeCompany: selectedCompany,
      status: selectedCompany.status,
      metrics: {
        vehicleCount: selectedCompany.vehicles,
        driverCount: selectedCompany.drivers,
        runningTrips: Math.max(3, Math.round(selectedCompany.vehicles * 0.18)),
        pendingExpenses: Math.round(selectedCompany.monthlyRevenue * 0.12),
      },
      alerts: [
        {
          id: `${selectedCompany.id}-alert-1`,
          category: 'Compliance',
          severity: selectedCompany.status === 'Suspended' ? 'High' : 'Medium',
          title: 'Regulatory renewal approaching',
          description: 'Operating certification expires within 14 days and requires admin acknowledgement.',
          timestamp: '2026-06-25T05:20:00Z',
        },
        {
          id: `${selectedCompany.id}-alert-2`,
          category: 'Maintenance',
          severity: 'High',
          title: 'Scheduled maintenance pending',
          description: 'Two vehicles require servicing before the next utilization window.',
          timestamp: '2026-06-25T05:05:00Z',
        },
        {
          id: `${selectedCompany.id}-alert-3`,
          category: 'Finance',
          severity: 'Medium',
          title: 'Expense approval pending',
          description: 'Three financial expenditures are awaiting supervisor approval.',
          timestamp: '2026-06-25T04:48:00Z',
        },
      ],
    }
  }, [selectedCompany])

  return (
    <div className="mx-auto w-full max-w-7xl pb-8">
      <TenantDashboard context={tenantContext} />
    </div>
  )
}

function FleetModuleView({ companyId }: { companyId: string }) {
  const selectedCompany = useMemo(() => {
    return companyProfilesMock.find((company) => company.id === companyId) ?? companyProfilesMock[0]
  }, [companyId])

  const tenantContext = useMemo<TenantContext>(() => {
    return {
      activeCompany: selectedCompany,
      status: selectedCompany.status,
      metrics: {
        vehicleCount: selectedCompany.vehicles,
        driverCount: selectedCompany.drivers,
        runningTrips: Math.max(3, Math.round(selectedCompany.vehicles * 0.18)),
        pendingExpenses: Math.round(selectedCompany.monthlyRevenue * 0.12),
      },
      alerts: [],
    }
  }, [selectedCompany])

  return (
    <div className="mx-auto w-full max-w-7xl pb-8 pt-8">
      <FleetModule tenantContext={tenantContext} />
    </div>
  )
}

function SuperAdminLayout({ onLogout }: { onLogout: () => void }) {
  const location = useLocation()
  
  return (
    <div className="flex h-screen w-full bg-[#F8F8FC] font-sans text-[#0F172A]">
      <aside className="flex w-64 flex-col border-r border-slate-200 bg-white">
        <div className="flex h-16 items-center border-b border-slate-200 px-6">
          <span className="text-lg font-bold tracking-tight text-[#6D28D9]">Duolink Platform</span>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          <Link
            to="/admin/dashboard"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              location.pathname === '/admin/dashboard'
                ? 'bg-[#F8F8FC] text-[#6D28D9]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </Link>
          <Link
            to="/admin/companies"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              location.pathname === '/admin/companies'
                ? 'bg-[#F8F8FC] text-[#6D28D9]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Building2 size={18} />
            Companies
          </Link>
        </nav>
        <div className="border-t border-slate-200 p-4">
          <Button variant="ghost" className="w-full justify-start gap-3 text-slate-600 hover:bg-slate-50 hover:text-slate-900" onClick={onLogout}>
            <LogOut size={18} />
            Sign Out
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 md:p-8 lg:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

function TenantLayout({ companyId, onLogout }: { companyId: string, onLogout: () => void }) {
  const location = useLocation()
  
  return (
    <div className="flex h-screen w-full bg-[#F8F8FC] font-sans text-[#0F172A]">
      <aside className="flex w-64 flex-col border-r border-slate-200 bg-white">
        <div className="flex h-16 items-center border-b border-slate-200 px-6">
          <span className="text-lg font-bold tracking-tight text-[#6D28D9]">Duolink App</span>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          <Link
            to="/app/dashboard"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              location.pathname === '/app/dashboard'
                ? 'bg-[#F8F8FC] text-[#6D28D9]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </Link>
          <Link
            to="/app/customers"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              location.pathname === '/app/customers'
                ? 'bg-[#F8F8FC] text-[#6D28D9]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Users size={18} />
            Customers
          </Link>
          <Link
            to="/app/operations"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              location.pathname === '/app/operations'
                ? 'bg-[#F8F8FC] text-[#6D28D9]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Activity size={18} />
            Operations
          </Link>
          <Link
            to="/app/tracking"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              location.pathname === '/app/tracking'
                ? 'bg-[#F8F8FC] text-[#6D28D9]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <MapPin size={18} />
            Live Tracking
          </Link>
          <Link
            to="/app/fleet"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              location.pathname === '/app/fleet'
                ? 'bg-[#F8F8FC] text-[#6D28D9]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Truck size={18} />
            Fleet
          </Link>
          <Link
            to="/app/finance"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              location.pathname === '/app/finance'
                ? 'bg-[#F8F8FC] text-[#6D28D9]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Banknote size={18} />
            Finance
          </Link>
          <Link
            to="/app/maintenance"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              location.pathname === '/app/maintenance'
                ? 'bg-[#F8F8FC] text-[#6D28D9]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Wrench size={18} />
            Maintenance
          </Link>
          <Link
            to="/app/documents"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              location.pathname === '/app/documents'
                ? 'bg-[#F8F8FC] text-[#6D28D9]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <ShieldCheck size={18} />
            Compliance
          </Link>
          <Link
            to="/app/reports"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              location.pathname === '/app/reports'
                ? 'bg-[#F8F8FC] text-[#6D28D9]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <BarChart3 size={18} />
            Reports
          </Link>
        </nav>
        <div className="border-t border-slate-200 p-4">
          <Button variant="ghost" className="w-full justify-start gap-3 text-slate-600 hover:bg-slate-50 hover:text-slate-900" onClick={onLogout}>
            <LogOut size={18} />
            Sign Out
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 md:p-8 lg:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

function LoginView({ onLogin }: { onLogin: (role: 'superadmin' | 'tenant', companyId: string | null) => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F8FC] p-4">
      <Card className="w-full max-w-md border-none bg-white shadow-xl ring-1 ring-slate-200/50">
        <CardHeader className="space-y-1 pb-8 text-center">
          <CardTitle className="text-2xl font-bold tracking-tight text-[#0F172A]">Welcome back</CardTitle>
          <CardDescription>Select a role to sign in to your account</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Button onClick={() => onLogin('superadmin', null)} className="bg-[#6D28D9] text-white hover:bg-[#8B5CF6]">
            Sign in as Super Admin
          </Button>
          <Button onClick={() => onLogin('tenant', 'cmp-101')} variant="outline" className="border-slate-200 text-[#0F172A] hover:bg-slate-50">
            Sign in as Tenant (cmp-101)
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function App() {
  const [auth, setAuth] = useState<AuthState>({
    isAuthenticated: false,
    role: null,
    companyId: null,
  })

  const handleLogin = (role: 'superadmin' | 'tenant', companyId: string | null) => {
    setAuth({ isAuthenticated: true, role, companyId })
  }

  const handleLogout = () => {
    setAuth({ isAuthenticated: false, role: null, companyId: null })
  }

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
        <Route path="/login" element={
          auth.isAuthenticated ? (
            auth.role === 'superadmin' ? <Navigate to="/admin/companies" replace /> : <Navigate to="/app/dashboard" replace />
          ) : (
            <LoginView onLogin={handleLogin} />
          )
        } />

        <Route path="/admin" element={
          auth.isAuthenticated && auth.role === 'superadmin' ? (
            <SuperAdminLayout onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }>
          <Route path="dashboard" element={<div className="mx-auto w-full max-w-7xl"><PlatformOpsSection /></div>} />
          <Route path="companies" element={<AdminCompaniesView />} />
          <Route index element={<Navigate to="/admin/companies" replace />} />
        </Route>

        <Route path="/app" element={
          auth.isAuthenticated && auth.role === 'tenant' && auth.companyId ? (
            <TenantLayout companyId={auth.companyId} onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }>
          <Route path="dashboard" element={<TenantDashboardView companyId={auth.companyId!} />} />
          <Route path="customers" element={<div className="-mx-6 -my-6 md:-mx-8 lg:-mx-10"><CustomerModulePage company_id={auth.companyId!} /></div>} />
          <Route path="operations" element={<div className="-mx-6 -my-6 md:-mx-8 lg:-mx-10"><OperationsModulePage company_id={auth.companyId!} /></div>} />
          <Route path="tracking" element={<div className="-mx-6 -my-6 md:-mx-8 lg:-mx-10"><LiveTrackingPage company_id={auth.companyId!} /></div>} />
          <Route path="fleet" element={<FleetModuleView companyId={auth.companyId!} />} />
          <Route path="finance" element={<div className="-mx-6 -my-6 md:-mx-8 lg:-mx-10"><FinanceModulePage company_id={auth.companyId!} /></div>} />
          <Route path="maintenance" element={<div className="-mx-6 -my-6 md:-mx-8 lg:-mx-10"><MaintenanceModulePage company_id={auth.companyId!} /></div>} />
          <Route path="documents" element={<div className="-mx-6 -my-6 md:-mx-8 lg:-mx-10"><DocumentCompliancePage company_id={auth.companyId!} /></div>} />
          <Route path="reports" element={<div className="-mx-6 -my-6 md:-mx-8 lg:-mx-10"><ReportsModulePage company_id={auth.companyId!} /></div>} />
          <Route index element={<Navigate to="/app/dashboard" replace />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
