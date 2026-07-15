import { useMemo, useState } from 'react'
import { ArrowUpRight, BellRing, ShieldCheck } from 'lucide-react'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import {
  globalSettingsMock,
  revenueTransactionsMock,
  subscriptionTierMockData,
  type GlobalSettings,
  type RevenueTransaction,
  type SubscriptionTier,
} from '../types/subscription'

const revenueSeries = [320, 342, 368, 355, 389, 410, 438, 455, 479, 488, 501, 525]
const paymentSeries = [84, 81, 89, 92, 87, 94, 97, 96, 101, 103, 108, 111]
const renewalSeries = [12, 15, 18, 17, 21, 23, 24, 27, 29, 28, 31, 33]
const monthlyLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function currency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

function statusVariant(status: RevenueTransaction['status']) {
  if (status === 'Success') return 'success'
  if (status === 'Pending') return 'warning'
  return 'outline'
}

function buildPolyline(values: number[], width: number, height: number, padding: number) {
  const max = Math.max(...values)
  const min = Math.min(...values)
  const innerWidth = width - padding * 2
  const innerHeight = height - padding * 2
  const range = max - min || 1

  return values
    .map((value, index) => {
      const x = padding + (innerWidth * index) / Math.max(values.length - 1, 1)
      const y = padding + innerHeight - ((value - min) / range) * innerHeight
      return `${x},${y}`
    })
    .join(' ')
}

function TrendGraph({
  title,
  value,
  values,
  accent,
  subtitle,
}: {
  title: string
  value: string
  values: number[]
  accent: string
  subtitle: string
}) {
  const width = 340
  const height = 130
  const padding = 12
  const points = useMemo(() => buildPolyline(values, width, height, padding), [values])
  const area = `${points} ${width - padding},${height - padding} ${padding},${height - padding}`

  return (
    <Card className="border-violet-100">
      <CardHeader className="space-y-2 pb-3">
        <CardTitle className="text-base text-slate-900">{title}</CardTitle>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-2xl font-bold text-slate-950">{value}</p>
            <CardDescription>{subtitle}</CardDescription>
          </div>
          <Badge variant="secondary" className="gap-1">
            <ArrowUpRight size={12} />
            Trending up
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <svg viewBox={`0 0 ${width} ${height}`} className="h-32 w-full">
          <defs>
            <linearGradient id={accent} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <polyline fill={`url(#${accent})`} stroke="none" points={area} />
          <polyline fill="none" stroke="#6D28D9" strokeWidth="3" strokeLinecap="round" points={points} />
          {values.map((valuePoint, index) => {
            const x = padding + ((width - padding * 2) * index) / Math.max(values.length - 1, 1)
            const max = Math.max(...values)
            const min = Math.min(...values)
            const y = padding + (height - padding * 2) - ((valuePoint - min) / (max - min || 1)) * (height - padding * 2)
            return <circle key={`${title}-${index}`} cx={x} cy={y} r="3.5" fill="#A855F7" />
          })}
        </svg>
        <div className="mt-1 flex justify-between text-xs text-slate-500">
          {monthlyLabels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function TierCard({ tier }: { tier: SubscriptionTier }) {
  const limits = tier.limits
  const isUnlimited = tier.name === 'Enterprise'

  return (
    <Card className="h-full border-violet-100">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base text-slate-900">{tier.name}</CardTitle>
            <CardDescription>{tier.metadata.billingCycle}</CardDescription>
          </div>
          <Badge variant={tier.name === 'Enterprise' ? 'default' : tier.name === 'Growth' ? 'secondary' : 'outline'}>
            {tier.activeSubscriptions} Active
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Vehicles</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{isUnlimited ? 'Unlimited' : limits.vehicles}</p>
          </div>
          <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Drivers</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{isUnlimited ? 'Unlimited' : limits.drivers}</p>
          </div>
          <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Operators</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{isUnlimited ? 'Unlimited' : limits.operators}</p>
          </div>
          <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Users</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{isUnlimited ? 'Unlimited' : limits.users}</p>
          </div>
        </div>
        <div className="rounded-xl border border-violet-100 bg-white p-3">
          <p className="text-xs uppercase tracking-wide text-slate-500">Monthly Price</p>
          <p className="mt-1 text-lg font-bold text-slate-900">
            {typeof tier.priceMonthly === 'number' ? currency(tier.priceMonthly) : tier.priceMonthly}
          </p>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-violet-100 bg-violet-50/60 px-3 py-2">
          <span className="text-slate-600">Renewal rate</span>
          <strong className="text-slate-900">{tier.renewalRate}%</strong>
        </div>
        <div className="space-y-2 text-sm text-slate-600">
          <p>{tier.metadata.includedSupport}</p>
          <p>{tier.metadata.seatPolicy}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function TransactionRow({ transaction }: { transaction: RevenueTransaction }) {
  return (
    <tr className="odd:bg-slate-50/60">
      <td className="border-b border-violet-50 px-4 py-3">
        <div className="font-semibold text-slate-800">{transaction.companyName}</div>
        <div className="text-xs text-slate-500">{transaction.channel}</div>
      </td>
      <td className="border-b border-violet-50 px-4 py-3 text-slate-700">{transaction.tier}</td>
      <td className="border-b border-violet-50 px-4 py-3 font-semibold text-slate-900">{currency(transaction.amount)}</td>
      <td className="border-b border-violet-50 px-4 py-3">
        <Badge variant={statusVariant(transaction.status)}>{transaction.status}</Badge>
      </td>
      <td className="border-b border-violet-50 px-4 py-3 text-slate-600">{new Date(transaction.timestamp).toLocaleString()}</td>
      <td className="border-b border-violet-50 px-4 py-3 text-slate-700">{transaction.description}</td>
    </tr>
  )
}

function PlatformSettingsPanel({ settings }: { settings: GlobalSettings }) {
  const [localSettings, setLocalSettings] = useState(settings)

  return (
    <Card className="border-violet-200/70">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg text-slate-900">Platform Settings & System Configuration</CardTitle>
        <CardDescription>Global parameters, validation rules, and notification triggers.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-violet-100 bg-slate-50/70 p-4">
          <div className="grid grid-cols-1 gap-3">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">System Name</label>
              <Input value={localSettings.systemName} onChange={(event) => setLocalSettings({ ...localSettings, systemName: event.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Audit Retention Days</label>
                <Input
                  type="number"
                  value={localSettings.auditRetentionDays}
                  onChange={(event) =>
                    setLocalSettings({ ...localSettings, auditRetentionDays: Number(event.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Max Trial Days</label>
                <Input
                  type="number"
                  value={localSettings.maxTrialDays}
                  onChange={(event) => setLocalSettings({ ...localSettings, maxTrialDays: Number(event.target.value) })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Renewal Reminder Days</label>
              <Input
                value={localSettings.renewalReminderDays.join(', ')}
                onChange={(event) =>
                  setLocalSettings({
                    ...localSettings,
                    renewalReminderDays: event.target.value
                      .split(',')
                      .map((value) => Number(value.trim()))
                      .filter((value) => !Number.isNaN(value)),
                  })
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2 text-sm">
            {[
              ['Subscription Pricing Lock', 'subscriptionPricingLock'],
              ['Auto Renewals Enabled', 'autoRenewalsEnabled'],
              ['Billing Notifications Enabled', 'billingNotificationsEnabled'],
              ['Compliance Validation Enabled', 'complianceValidationEnabled'],
            ].map(([label, key]) => (
              <button
                type="button"
                key={label}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition ${localSettings[key as keyof GlobalSettings] ? 'border-violet-200 bg-violet-50 text-slate-900' : 'border-slate-200 bg-white text-slate-500'}`}
                onClick={() => setLocalSettings({ ...localSettings, [key]: !localSettings[key as keyof GlobalSettings] } as GlobalSettings)}
              >
                <span>{label}</span>
                <span className="font-semibold">{localSettings[key as keyof GlobalSettings] ? 'On' : 'Off'}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-2xl border border-violet-100 bg-white p-4">
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck size={16} className="text-violet-600" />
              <h3 className="font-['Sora'] text-sm font-semibold text-slate-900">Validation Rule Triggers</h3>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs uppercase tracking-wide text-slate-500">Pricing Guard</p>
                <p className="mt-1 font-semibold text-slate-900">{localSettings.subscriptionPricingLock ? 'Locked' : 'Editable'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs uppercase tracking-wide text-slate-500">Renewal Validation</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {localSettings.autoRenewalsEnabled ? 'Automatic' : 'Manual review'}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs uppercase tracking-wide text-slate-500">Audit Policy</p>
                <p className="mt-1 font-semibold text-slate-900">{localSettings.auditRetentionDays} days</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs uppercase tracking-wide text-slate-500">Trial Policy</p>
                <p className="mt-1 font-semibold text-slate-900">{localSettings.maxTrialDays} days</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-violet-100 bg-white p-4">
            <div className="mb-3 flex items-center gap-2">
              <BellRing size={16} className="text-violet-600" />
              <h3 className="font-['Sora'] text-sm font-semibold text-slate-900">Notification Triggers</h3>
            </div>
            <div className="space-y-2 text-sm text-slate-700">
              {Object.entries(localSettings.notificationTriggers).map(([label, enabled]) => (
                <div key={label} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                  <span className="capitalize">{label.replace(/([A-Z])/g, ' $1')}</span>
                  <Badge variant={enabled ? 'success' : 'outline'}>{enabled ? 'Enabled' : 'Muted'}</Badge>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button variant="outline">Reset Defaults</Button>
            <Button>Save Global Settings</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function PlatformOpsSection() {
  const [tierDrafts, setTierDrafts] = useState(subscriptionTierMockData)

  const overview = useMemo(() => {
    const totalSubscriptions = tierDrafts.reduce((sum, tier) => sum + tier.activeSubscriptions, 0)
    const upcomingRenewals = tierDrafts.reduce((sum, tier) => sum + Math.round(tier.activeSubscriptions * (100 - tier.renewalRate) / 100), 0)
    const mrr = tierDrafts.reduce((sum, tier) => sum + (typeof tier.priceMonthly === 'number' ? tier.priceMonthly * tier.activeSubscriptions : 0), 0)
    const failedPayments = revenueTransactionsMock.filter((item) => item.status === 'Failed').length

    return {
      totalSubscriptions,
      upcomingRenewals,
      mrr,
      failedPayments,
    }
  }, [tierDrafts])

  const activeSubscriptions = tierDrafts.map((tier) => ({
    tier: tier.name,
    count: tier.activeSubscriptions,
    price: tier.priceMonthly,
  }))

  const upcomingRenewals = [
    { company: 'Aster Logistics', tier: 'Enterprise', date: '2026-07-01', amount: 25000 },
    { company: 'BlueRoute Transit', tier: 'Growth', date: '2026-06-29', amount: 799 },
    { company: 'Cargo Nexus', tier: 'Starter', date: '2026-06-28', amount: 249 },
  ]

  return (
    <section className="mt-6 space-y-6">
      <Card className="border-violet-200/70 bg-gradient-to-r from-white via-white to-violet-50/70">
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-['Sora'] text-xs uppercase tracking-[0.24em] text-slate-500">Platform Operations</p>
            <h2 className="mt-2 font-['Sora'] text-2xl font-semibold text-slate-900">
              Subscription Management, Revenue Reports, and Platform Settings
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">
              Administrative control center for subscription lifecycle, revenue visibility, and system-wide governance.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{overview.totalSubscriptions} Active Subscriptions</Badge>
            <Badge variant="outline">{overview.upcomingRenewals} Renewals Due</Badge>
            <Badge variant="success">{currency(overview.mrr)} MRR</Badge>
            <Badge variant="warning">{overview.failedPayments} Failed Payments</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="border-violet-100">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-900">Active Subscriptions</CardTitle>
            <CardDescription>Across all plans</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-950">{overview.totalSubscriptions}</p>
            <p className="mt-1 text-sm text-slate-500">Consolidated tenant footprint</p>
          </CardContent>
        </Card>
        <Card className="border-violet-100">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-900">Upcoming Renewals</CardTitle>
            <CardDescription>Next 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-950">{overview.upcomingRenewals}</p>
            <p className="mt-1 text-sm text-slate-500">At-risk plan transitions</p>
          </CardContent>
        </Card>
        <Card className="border-violet-100">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-900">Monthly Recurring Revenue</CardTitle>
            <CardDescription>Platform-wide billing</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-950">{currency(overview.mrr)}</p>
            <p className="mt-1 text-sm text-slate-500">Net recurring value</p>
          </CardContent>
        </Card>
        <Card className="border-violet-100">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-slate-900">Payments Risk</CardTitle>
            <CardDescription>Failures tracked</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-950">{overview.failedPayments}</p>
            <p className="mt-1 text-sm text-slate-500">Requires collections review</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-violet-200/70">
        <CardHeader className="pb-5">
          <CardTitle className="text-lg text-slate-900">Subscription Tier Management Board</CardTitle>
          <CardDescription>
            Manage Starter, Growth, and Enterprise plans, pricing, limits, and metadata.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            {tierDrafts.map((tier) => (
              <TierCard key={tier.name} tier={tier} />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="border-violet-100">
              <CardHeader className="pb-3">
                <CardTitle className="text-base text-slate-900">Administrative Subscription View</CardTitle>
                <CardDescription>Active subscriptions and upcoming plan renewals</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {activeSubscriptions.map((item) => (
                  <div key={item.tier} className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2">
                    <div>
                      <p className="font-semibold text-slate-900">{item.tier}</p>
                      <p className="text-xs text-slate-500">
                        {typeof item.price === 'number' ? currency(item.price) : item.price} monthly
                      </p>
                    </div>
                    <Badge variant="secondary">{item.count} Active</Badge>
                  </div>
                ))}
                {upcomingRenewals.map((renewal) => (
                  <div key={renewal.company} className="flex items-center justify-between rounded-xl border border-violet-100 bg-violet-50/50 px-3 py-2">
                    <div>
                      <p className="font-semibold text-slate-900">{renewal.company}</p>
                      <p className="text-xs text-slate-500">{renewal.tier} renewal on {renewal.date}</p>
                    </div>
                    <span className="font-semibold text-slate-900">{currency(renewal.amount)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card className="border-violet-100">
              <CardHeader className="pb-3">
                <CardTitle className="text-base text-slate-900">Subscription Pricing & Metadata</CardTitle>
                <CardDescription>Editable system-wide configuration for plan controls</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {tierDrafts.map((tier, index) => (
                  <div key={tier.name} className="rounded-2xl border border-slate-100 p-3">
                    <div className="mb-3 flex items-center justify-between">
                      <strong className="text-slate-900">{tier.name}</strong>
                      <Badge variant="outline">{tier.metadata.billingCycle}</Badge>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Price</label>
                        <Input
                          value={typeof tier.priceMonthly === 'number' ? String(tier.priceMonthly) : tier.priceMonthly}
                          onChange={(event) =>
                            setTierDrafts((prev) =>
                              prev.map((item, currentIndex) =>
                                currentIndex === index
                                  ? {
                                      ...item,
                                      priceMonthly: event.target.value === 'Custom' ? 'Custom' : Number(event.target.value || 0),
                                    }
                                  : item,
                              ),
                            )
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Support</label>
                        <Input
                          value={tier.metadata.includedSupport}
                          onChange={(event) =>
                            setTierDrafts((prev) =>
                              prev.map((item, currentIndex) =>
                                currentIndex === index
                                  ? { ...item, metadata: { ...item.metadata, includedSupport: event.target.value } }
                                  : item,
                              ),
                            )
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
                <div className="flex justify-end">
                  <Button>Save Subscription Configuration</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <TrendGraph title="Revenue Reports" value={currency(525000)} values={revenueSeries} accent="revenue-gradient" subtitle="Platform revenue growth over the last 12 months" />
        <TrendGraph title="Payments" value="111" values={paymentSeries} accent="payments-gradient" subtitle="Completed payment activity and processing volume" />
        <TrendGraph title="Renewals" value="33" values={renewalSeries} accent="renewals-gradient" subtitle="Upcoming renewals activity and retention motion" />
      </div>

      <Card className="border-violet-200/70">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg text-slate-900">Financial Ledger</CardTitle>
          <CardDescription>Recent transaction logs with payment status and company metadata.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[940px] border-separate border-spacing-0 text-left text-sm">
            <thead className="bg-violet-50/80">
              <tr>
                <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Company</th>
                <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Tier</th>
                <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Amount</th>
                <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Status</th>
                <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Timestamp</th>
                <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Description</th>
              </tr>
            </thead>
            <tbody>
              {revenueTransactionsMock.map((transaction) => (
                <TransactionRow key={transaction.id} transaction={transaction} />
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <PlatformSettingsPanel settings={globalSettingsMock} />
    </section>
  )
}
