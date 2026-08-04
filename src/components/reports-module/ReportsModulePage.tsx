import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BarChart3, Download, FileText, FileSpreadsheet, Calendar as CalendarIcon, Filter, Search, TrendingUp, PieChart } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { type ProfitabilityMetrics, type ReportParameters } from '../../types/reports'
import { fetchProfitabilityTrends, fetchReportData } from '../../api/services/reports'

interface ReportsModulePageProps {
  company_id: string
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const reportTypes: ReportParameters['reportType'][] = [
  'Fleet', 'Vehicle', 'Driver', 'Trip', 'Expense', 'Payroll', 'Maintenance', 'Profitability'
]

export default function ReportsModulePage({ company_id }: ReportsModulePageProps) {
  const [activeReport, setActiveReport] = useState<ReportParameters['reportType']>('Fleet')
  const [searchQuery, setSearchQuery] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const { data: profitabilityData = [], isLoading: loadingProfitability } = useQuery({
    queryKey: ['profitabilityTrends', company_id],
    queryFn: () => fetchProfitabilityTrends(company_id),
  })

  const { data: rawReportData = [], isLoading: loadingReport } = useQuery({
    queryKey: ['reportData', company_id, activeReport],
    queryFn: () => fetchReportData(company_id, activeReport),
  })

  const currentReportData = useMemo(() => {
    return rawReportData.filter(row => 
      row.entity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.category.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [rawReportData, searchQuery])

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 font-sans text-[#0F172A]">
      <Card className="border-white/40 bg-white/60 backdrop-blur-xl shadow-sm ring-1 ring-slate-200/50">
        <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="font-['Sora'] text-xs uppercase tracking-[0.24em] font-semibold text-slate-400">Business Intelligence</span>
            </div>
            <h1 className="font-['Sora'] text-3xl font-bold tracking-tight text-slate-900 md:text-3xl">
              Reports & Analytics
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2 border-violet-200 text-violet-700 hover:bg-violet-50 bg-white/60 backdrop-blur-sm shadow-sm">
              <FileSpreadsheet size={16} /> Export Excel
            </Button>
            <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-500/20 gap-2">
              <FileText size={16} /> Export PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border-slate-200/60 bg-white/50 backdrop-blur-sm shadow-sm transition-all hover:shadow-md">
          <CardHeader className="pb-2 border-b border-slate-100/50">
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-500 flex items-center gap-2">
              <div className="rounded-md bg-violet-100 p-1.5 text-violet-600"><TrendingUp size={14} /></div> Profitability Trends (Last 6 Months)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48 w-full flex items-end justify-between gap-2 pt-6">
              {profitabilityData.map((data, i) => {
                const heightPercent = (data.netProfit / 80000) * 100 // 80k is max in mock
                return (
                  <div key={i} className="flex flex-col items-center gap-2 flex-1 group">
                    <div className="w-full relative bg-slate-100/50 rounded-t-md h-full flex items-end justify-center group-hover:bg-violet-50/50 transition-colors">
                      <div 
                        className="w-3/4 bg-gradient-to-t from-violet-600 to-indigo-500 rounded-t-md transition-all duration-300 group-hover:shadow-[0_0_15px_rgba(139,92,246,0.3)] group-hover:scale-y-[1.02] origin-bottom"
                        style={{ height: `${heightPercent}%` }}
                      ></div>
                      <div className="absolute -top-10 bg-slate-800 text-white text-xs px-2 py-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg transform -translate-y-1 group-hover:translate-y-0 duration-200">
                        {currencyFormatter.format(data.netProfit)}
                      </div>
                    </div>
                    <span className="text-xs font-medium text-slate-500 group-hover:text-violet-600 transition-colors">{data.period}</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-slate-200/60 bg-white/50 backdrop-blur-sm shadow-sm transition-all hover:shadow-md">
          <CardHeader className="pb-2 border-b border-slate-100/50">
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-500 flex items-center gap-2">
              <div className="rounded-md bg-violet-100 p-1.5 text-violet-600"><PieChart size={14} /></div> Expense Breakdowns (MTD)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-center justify-center gap-12 pt-4">
              <div className="relative h-36 w-36 rounded-full border-[14px] border-slate-100/50 shadow-inner">
                {/* Mock CSS Pie Chart equivalent using conic-gradient for modern browsers */}
                <div 
                  className="absolute inset-0 rounded-full border-[14px] border-transparent"
                  style={{
                    background: `conic-gradient(#6D28D9 0% 45%, #8B5CF6 45% 75%, #A855F7 75% 90%, #cbd5e1 90% 100%)`,
                    WebkitMaskImage: 'radial-gradient(transparent 52%, black 53%)',
                    maskImage: 'radial-gradient(transparent 52%, black 53%)',
                    borderRadius: '50%',
                    margin: '-14px'
                  }}
                />
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
                  <span className="h-3 w-3 rounded-full bg-violet-700 shadow-sm shadow-violet-700/50" /> Fuel (45%)
                </div>
                <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
                  <span className="h-3 w-3 rounded-full bg-violet-500 shadow-sm shadow-violet-500/50" /> Maintenance (30%)
                </div>
                <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
                  <span className="h-3 w-3 rounded-full bg-fuchsia-500 shadow-sm shadow-fuchsia-500/50" /> Payroll (15%)
                </div>
                <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
                  <span className="h-3 w-3 rounded-full bg-slate-300 shadow-sm shadow-slate-300/50" /> Other (10%)
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <Card className="w-full md:w-64 border-slate-200/60 bg-white/50 backdrop-blur-sm shadow-sm shrink-0 h-fit">
          <CardHeader className="pb-3 border-b border-slate-100/50 bg-slate-50/50">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">Report Categories</CardTitle>
          </CardHeader>
          <CardContent className="p-2 flex flex-col gap-1">
            {reportTypes.map((type) => (
              <button
                key={type}
                onClick={() => setActiveReport(type)}
                className={`flex items-center w-full px-4 py-2.5 text-sm font-medium rounded-lg transition-all ${
                  activeReport === type 
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20 translate-x-1' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5'
                }`}
              >
                {type}
              </button>
            ))}
          </CardContent>
        </Card>

        <Card className="flex-1 overflow-hidden rounded-2xl border border-slate-200/60 bg-white/50 backdrop-blur-sm shadow-sm transition-all flex flex-col">
          <CardHeader className="pb-4 border-b border-slate-100/80 bg-slate-50/50 backdrop-blur-md">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <CardTitle className="text-lg font-medium text-slate-900">{activeReport} Data</CardTitle>
                <CardDescription className="text-slate-500">Generated records and aggregated metrics</CardDescription>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative">
                  <CalendarIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input 
                    type="date" 
                    className="pl-9 h-9 text-xs w-[140px] border-slate-200 bg-white/80 focus-visible:ring-violet-500 shadow-sm" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <span className="text-slate-400 text-xs font-medium">to</span>
                <div className="relative">
                  <CalendarIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input 
                    type="date" 
                    className="pl-9 h-9 text-xs w-[140px] border-slate-200 bg-white/80 focus-visible:ring-violet-500 shadow-sm" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
                <Button variant="outline" size="sm" className="h-9 gap-1.5 text-slate-600 border-slate-200 bg-white/60 hover:bg-white shadow-sm">
                  <Filter size={14} /> Filter
                </Button>
              </div>
            </div>
            <div className="relative w-full max-w-sm mt-5">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search entities or categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 border-slate-200 bg-white/80 text-sm focus-visible:ring-violet-500 shadow-sm"
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm whitespace-nowrap animate-in fade-in duration-300">
                <thead className="bg-slate-50/60 backdrop-blur-md">
                  <tr>
                    <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
                    <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Entity</th>
                    <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Category</th>
                    <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Metric 1</th>
                    <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Metric 2</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/50 bg-white/40">
                  {currentReportData.map((row) => (
                    <tr key={row.id} className="group transition-colors hover:bg-violet-50/50">
                      <td className="px-6 py-4 text-slate-700">{row.date}</td>
                      <td className="px-6 py-4 font-medium text-violet-700">{row.entity}</td>
                      <td className="px-6 py-4 text-slate-700">{row.category}</td>
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {typeof row.metric1 === 'number' ? currencyFormatter.format(row.metric1) : row.metric1}
                      </td>
                      <td className="px-6 py-4 text-slate-700">{row.metric2}</td>
                    </tr>
                  ))}
                  {currentReportData.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center justify-center text-slate-500">
                          <BarChart3 size={32} className="mb-2 text-slate-300" />
                          <p>No report data found matching filters</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
