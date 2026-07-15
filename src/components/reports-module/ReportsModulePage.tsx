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
      <Card className="border-violet-200/70 bg-gradient-to-r from-white via-white to-violet-50/80">
        <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-['Sora'] text-xs uppercase tracking-[0.24em] text-[#6D28D9]">Business Intelligence</p>
            <h1 className="mt-2 font-['Sora'] text-2xl font-semibold text-slate-900 md:text-3xl">
              Reports & Analytics
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2 border-[#8B5CF6] text-[#6D28D9] hover:bg-violet-50">
              <FileSpreadsheet size={16} /> Export Excel
            </Button>
            <Button className="bg-[#6D28D9] hover:bg-[#8B5CF6] gap-2">
              <FileText size={16} /> Export PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border-violet-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
              <TrendingUp size={16} className="text-[#8B5CF6]" /> Profitability Trends (Last 6 Months)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48 w-full flex items-end justify-between gap-2 pt-4">
              {profitabilityData.map((data, i) => {
                const heightPercent = (data.netProfit / 80000) * 100 // 80k is max in mock
                return (
                  <div key={i} className="flex flex-col items-center gap-2 flex-1 group">
                    <div className="w-full relative bg-[#F8F8FC] rounded-t-sm h-full flex items-end justify-center">
                      <div 
                        className="w-4/5 bg-gradient-to-t from-[#6D28D9] to-[#8B5CF6] rounded-t-sm transition-all group-hover:opacity-80"
                        style={{ height: `${heightPercent}%` }}
                      ></div>
                      <div className="absolute -top-8 bg-slate-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        {currencyFormatter.format(data.netProfit)}
                      </div>
                    </div>
                    <span className="text-xs font-medium text-slate-500">{data.period}</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-violet-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
              <PieChart size={16} className="text-[#8B5CF6]" /> Expense Breakdowns (MTD)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-center justify-center gap-8 pt-4">
              <div className="relative h-32 w-32 rounded-full border-[12px] border-[#F8F8FC]">
                {/* Mock CSS Pie Chart equivalent using conic-gradient for modern browsers */}
                <div 
                  className="absolute inset-0 rounded-full border-[12px] border-transparent"
                  style={{
                    background: `conic-gradient(#6D28D9 0% 45%, #8B5CF6 45% 75%, #A855F7 75% 90%, #cbd5e1 90% 100%)`,
                    WebkitMaskImage: 'radial-gradient(transparent 55%, black 56%)',
                    maskImage: 'radial-gradient(transparent 55%, black 56%)',
                    borderRadius: '50%',
                    margin: '-12px'
                  }}
                />
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 rounded-full bg-[#6D28D9]" /> Fuel (45%)
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 rounded-full bg-[#8B5CF6]" /> Maintenance (30%)
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 rounded-full bg-[#A855F7]" /> Payroll (15%)
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="h-3 w-3 rounded-full bg-slate-300" /> Other (10%)
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <Card className="w-full md:w-64 border-violet-100 shrink-0">
          <CardHeader className="pb-3 border-b border-violet-50">
            <CardTitle className="text-sm uppercase tracking-wider text-slate-500">Report Types</CardTitle>
          </CardHeader>
          <CardContent className="p-2 flex flex-col gap-1">
            {reportTypes.map((type) => (
              <button
                key={type}
                onClick={() => setActiveReport(type)}
                className={`flex items-center w-full px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeReport === type 
                    ? 'bg-violet-50 text-[#6D28D9]' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {type} Report
              </button>
            ))}
          </CardContent>
        </Card>

        <Card className="flex-1 border-violet-200/70 shadow-sm">
          <CardHeader className="pb-4 border-b border-violet-100">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle className="text-lg text-slate-900">{activeReport} Data</CardTitle>
                <CardDescription>Generated records and aggregated metrics</CardDescription>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative">
                  <CalendarIcon size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input 
                    type="date" 
                    className="pl-8 h-9 text-xs w-[130px]" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <span className="text-slate-400 text-xs">to</span>
                <div className="relative">
                  <CalendarIcon size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input 
                    type="date" 
                    className="pl-8 h-9 text-xs w-[130px]" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
                <Button variant="outline" size="sm" className="h-9 gap-1 text-slate-600">
                  <Filter size={14} /> Filter
                </Button>
              </div>
            </div>
            <div className="relative w-full max-w-sm mt-4">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search entities or categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-separate border-spacing-0 text-left text-sm">
                <thead className="bg-violet-50/80">
                  <tr>
                    <th className="border-b border-violet-100 px-6 py-4 font-semibold text-slate-600">Date</th>
                    <th className="border-b border-violet-100 px-6 py-4 font-semibold text-slate-600">Entity</th>
                    <th className="border-b border-violet-100 px-6 py-4 font-semibold text-slate-600">Category</th>
                    <th className="border-b border-violet-100 px-6 py-4 font-semibold text-slate-600">Metric 1</th>
                    <th className="border-b border-violet-100 px-6 py-4 font-semibold text-slate-600">Metric 2</th>
                  </tr>
                </thead>
                <tbody>
                  {currentReportData.map((row) => (
                    <tr key={row.id} className="bg-white transition hover:bg-violet-50/50">
                      <td className="border-b border-violet-50 px-6 py-4 text-slate-700">{row.date}</td>
                      <td className="border-b border-violet-50 px-6 py-4 font-medium text-[#6D28D9]">{row.entity}</td>
                      <td className="border-b border-violet-50 px-6 py-4 text-slate-700">{row.category}</td>
                      <td className="border-b border-violet-50 px-6 py-4 font-medium text-slate-900">
                        {typeof row.metric1 === 'number' ? currencyFormatter.format(row.metric1) : row.metric1}
                      </td>
                      <td className="border-b border-violet-50 px-6 py-4 text-slate-700">{row.metric2}</td>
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
