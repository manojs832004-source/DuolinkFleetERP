import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, X, DollarSign, FileText, Wallet, Search, Banknote, Download, Plus, TrendingUp, TrendingDown, Clock, Building } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog'
import { type ExpenseRecord, type PayrollEntry, type Invoice } from '../../types/finance'
import { fetchExpenses, fetchPayrollEstimate, fetchInvoices, updateExpense, payInvoice, createInvoice } from '../../api/services/finance'

interface FinanceModulePageProps {
  company_id: string
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function getExpenseStatusVariant(status: ExpenseRecord['status']): 'default' | 'secondary' | 'outline' {
  if (status === 'Approved') return 'default'
  if (status === 'Pending') return 'secondary'
  return 'outline'
}

function getInvoiceStatusVariant(status: Invoice['status']): 'default' | 'secondary' | 'outline' {
  if (status === 'Paid') return 'default'
  if (status === 'Outstanding') return 'secondary'
  return 'outline'
}

export default function FinanceModulePage({ company_id }: FinanceModulePageProps) {
  const [activeTab, setActiveTab] = useState('expenses')
  const [expenseFilter, setExpenseFilter] = useState<'All' | ExpenseRecord['status']>('Pending')
  const [searchQuery, setSearchQuery] = useState('')
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false)
  const [newInvoice, setNewInvoice] = useState({
    customerName: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    amount: 0,
  })
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const queryClient = useQueryClient()

  const handleExpenseStatusUpdate = async (expense: ExpenseRecord, newStatus: ExpenseRecord['status']) => {
    try {
      await updateExpense(company_id, expense.id, { ...expense, status: newStatus })
      queryClient.invalidateQueries({ queryKey: ['expenses', company_id] })
    } catch (error) {
      console.error('Failed to update expense', error)
    }
  }

  const handlePayInvoice = async (invoiceId: string) => {
    try {
      await payInvoice(company_id, invoiceId)
      queryClient.invalidateQueries({ queryKey: ['invoices', company_id] })
    } catch (error) {
      console.error('Failed to pay invoice', error)
    }
  }

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createInvoice(company_id, {
        ...newInvoice,
        amountPaid: 0,
        status: 'Outstanding'
      } as any)
      setIsInvoiceDialogOpen(false)
      setNewInvoice({ customerName: '', invoiceDate: new Date().toISOString().split('T')[0], dueDate: '', amount: 0 })
      queryClient.invalidateQueries({ queryKey: ['invoices', company_id] })
    } catch (error) {
      console.error('Failed to create invoice', error)
    }
  }

  const handleDownloadPayroll = () => {
    const csvHeader = 'Employee,Role,Base Salary,Advances,Deductions,Net Pay\n'
    const csvContent = payroll.map(p => 
      `${p.employeeName},${p.role},${p.baseSalary},${p.advances},${p.deductions},${p.netPay}`
    ).join('\n')
    
    const blob = new Blob([csvHeader + csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `payroll_estimate_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const { data: expenses = [], isLoading: loadingExpenses } = useQuery({
    queryKey: ['expenses', company_id],
    queryFn: () => fetchExpenses(company_id),
  })

  const { data: payroll = [], isLoading: loadingPayroll } = useQuery({
    queryKey: ['payrollEstimate', company_id],
    queryFn: () => fetchPayrollEstimate(company_id),
  })

  const { data: invoices = [], isLoading: loadingInvoices } = useQuery({
    queryKey: ['invoices', company_id],
    queryFn: () => fetchInvoices(company_id),
  })

  const filteredExpenses = useMemo(() => {
    return expenses.filter(
      (e) => (expenseFilter === 'All' || e.status === expenseFilter) &&
             e.submittedBy.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [expenses, expenseFilter, searchQuery])

  const metrics = useMemo(() => {
    const outstandingInvoices = invoices
      .filter((i) => i.status !== 'Paid')
      .reduce((sum, i) => sum + (i.amount - i.amountPaid), 0)
    const pendingExpensesCount = expenses.filter((e) => e.status === 'Pending').length
    const payrollEstimate = payroll.reduce((sum, p) => sum + p.netPay, 0)

    return {
      outstandingInvoices,
      pendingExpensesCount,
      payrollEstimate,
    }
  }, [invoices, expenses, payroll])

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 font-sans text-[#0F172A]">
      <Card className="border-white/40 bg-white/60 backdrop-blur-xl shadow-sm ring-1 ring-slate-200/50">
        <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="font-['Sora'] text-xs uppercase tracking-[0.24em] font-semibold text-slate-400">Accountant Workspace</span>
            </div>
            <h1 className="font-['Sora'] text-3xl font-bold tracking-tight text-slate-900 md:text-3xl">
              Finance Module
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm shadow-violet-500/20">Accountant Role</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="group border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">Total Outstanding Invoices</CardTitle>
            <div className="rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-2.5 text-violet-600 shadow-inner transition-all group-hover:shadow-violet-500/20"><FileText className="h-4 w-4" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-slate-900">{currencyFormatter.format(metrics.outstandingInvoices)}</div>
            <div className="mt-2 flex items-center gap-1 text-sm font-medium text-emerald-600">
              <TrendingUp size={14} /> +4.2% from last month
            </div>
          </CardContent>
        </Card>
        <Card className="group border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">Pending Expense Approvals</CardTitle>
            <div className="rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-2.5 text-violet-600 shadow-inner transition-all group-hover:shadow-violet-500/20"><Wallet className="h-4 w-4" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-slate-900">{metrics.pendingExpensesCount}</div>
            <div className="mt-2 flex items-center gap-1 text-sm font-medium text-amber-600">
              <TrendingDown size={14} className="text-amber-600" /> -1.8% from last month
            </div>
          </CardContent>
        </Card>
        <Card className="group border-slate-200/60 bg-white/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold tracking-wide text-slate-500 transition-colors group-hover:text-slate-700">Current Month Payroll Estimate</CardTitle>
            <div className="rounded-xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-2.5 text-violet-600 shadow-inner transition-all group-hover:shadow-violet-500/20"><Banknote className="h-4 w-4" /></div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight text-slate-900">{currencyFormatter.format(metrics.payrollEstimate)}</div>
            <div className="mt-2 flex items-center gap-1 text-sm font-medium text-emerald-600">
              <TrendingUp size={14} /> +2.1% from last month
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden rounded-2xl border border-slate-200/60 bg-white/50 backdrop-blur-sm shadow-sm transition-all flex flex-col">
        <CardHeader className="border-b border-slate-100/80 pb-5 pt-6 bg-slate-50/50 backdrop-blur-md">
          <CardTitle className="text-lg font-medium text-slate-900">Financial Operations</CardTitle>
          <CardDescription className="text-slate-500">Manage expenses, payroll, and customer billing</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val)}>
            <TabsList className="mb-6 grid w-full max-w-md grid-cols-3 bg-slate-100/80 p-1 shadow-inner">
              <TabsTrigger value="expenses" className="data-[state=active]:shadow-sm">Expenses</TabsTrigger>
              <TabsTrigger value="payroll" className="data-[state=active]:shadow-sm">Payroll</TabsTrigger>
              <TabsTrigger value="invoices" className="data-[state=active]:shadow-sm">Invoicing</TabsTrigger>
            </TabsList>

            <TabsContent value="expenses" className="space-y-4 animate-in fade-in duration-300">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-2">
                  <Button
                    variant={expenseFilter === 'Pending' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setExpenseFilter('Pending')}
                    className={expenseFilter === 'Pending' ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20' : 'bg-white/60 backdrop-blur-sm shadow-sm hover:bg-white'}
                  >
                    Pending
                  </Button>
                  <Button
                    variant={expenseFilter === 'Approved' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setExpenseFilter('Approved')}
                    className={expenseFilter === 'Approved' ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20' : 'bg-white/60 backdrop-blur-sm shadow-sm hover:bg-white'}
                  >
                    Approved
                  </Button>
                  <Button
                    variant={expenseFilter === 'Rejected' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setExpenseFilter('Rejected')}
                    className={expenseFilter === 'Rejected' ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20' : 'bg-white/60 backdrop-blur-sm shadow-sm hover:bg-white'}
                  >
                    Rejected
                  </Button>
                  <Button
                    variant={expenseFilter === 'All' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setExpenseFilter('All')}
                    className={expenseFilter === 'All' ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20' : 'bg-white/60 backdrop-blur-sm shadow-sm hover:bg-white'}
                  >
                    All
                  </Button>
                </div>
                <div className="relative w-full max-w-xs">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="Search by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-9 border-slate-200 bg-white/80 focus-visible:ring-violet-500 shadow-sm"
                  />
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200/60 shadow-sm">
                <table className="w-full min-w-[800px] text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50/60 backdrop-blur-md">
                    <tr>
                      <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
                      <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Submitted By</th>
                      <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Category</th>
                      <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Amount</th>
                      <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                      <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 bg-white/40">
                    {filteredExpenses.map((expense) => (
                      <tr key={expense.id} className="group transition-colors hover:bg-violet-50/50">
                        <td className="px-6 py-4 text-slate-700">{expense.date}</td>
                        <td className="px-6 py-4 font-medium text-slate-900">{expense.submittedBy}</td>
                        <td className="px-6 py-4 text-slate-700">{expense.category}</td>
                        <td className="px-6 py-4 font-medium text-[#0F172A]">{currencyFormatter.format(expense.amount)}</td>
                        <td className="px-6 py-4">
                          <Badge variant={getExpenseStatusVariant(expense.status)} className="shadow-sm">{expense.status}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            {expense.status === 'Pending' && (
                              <>
                                <Button size="sm" variant="outline" className="h-8 gap-1 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700" onClick={() => handleExpenseStatusUpdate(expense, 'Approved')}>
                                  <Check size={14} /> Approve
                                </Button>
                                <Button size="sm" variant="outline" className="h-8 gap-1 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleExpenseStatusUpdate(expense, 'Rejected')}>
                                  <X size={14} /> Reject
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredExpenses.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-slate-500">No expenses found matching the criteria.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            <TabsContent value="payroll" className="space-y-4 animate-in fade-in duration-300">
              <div className="flex justify-end">
                <Button variant="outline" className="gap-2 bg-white/60 backdrop-blur-sm shadow-sm hover:bg-white" onClick={handleDownloadPayroll}>
                  <Download size={16} /> Download Statement
                </Button>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200/60 shadow-sm">
                <table className="w-full min-w-[800px] text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50/60 backdrop-blur-md">
                    <tr>
                      <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Employee</th>
                      <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Role</th>
                      <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Base Salary</th>
                      <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Advances</th>
                      <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Deductions</th>
                      <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Net Pay</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 bg-white/40">
                    {payroll.map((entry) => (
                      <tr key={entry.id} className="group transition-colors hover:bg-violet-50/50">
                        <td className="px-6 py-4 font-medium text-slate-900">{entry.employeeName}</td>
                        <td className="px-6 py-4 text-slate-700">{entry.role}</td>
                        <td className="px-6 py-4 text-slate-700">{currencyFormatter.format(entry.baseSalary)}</td>
                        <td className="px-6 py-4 text-amber-600">{currencyFormatter.format(entry.advances)}</td>
                        <td className="px-6 py-4 text-red-600">{currencyFormatter.format(entry.deductions)}</td>
                        <td className="px-6 py-4 font-bold text-violet-600">{currencyFormatter.format(entry.netPay)}</td>
                      </tr>
                    ))}
                    {payroll.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-slate-500">No payroll records found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            <TabsContent value="invoices" className="animate-in fade-in duration-300">
              <div className="mb-4 flex justify-end">
                <Dialog open={isInvoiceDialogOpen} onOpenChange={(val) => setIsInvoiceDialogOpen(val)}>
                  <DialogTrigger asChild>
                    <Button className="gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20 hover:from-violet-700 hover:to-indigo-700">
                      <Plus size={16} /> Create Invoice
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Create New Invoice</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCreateInvoice} className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <label htmlFor="customerName" className="text-sm font-medium text-slate-700">Customer Name</label>
                        <Input
                          id="customerName"
                          required
                          value={newInvoice.customerName}
                          onChange={(e) => setNewInvoice({ ...newInvoice, customerName: e.target.value })}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <label htmlFor="invoiceDate" className="text-sm font-medium text-slate-700">Invoice Date</label>
                          <Input
                            id="invoiceDate"
                            type="date"
                            required
                            value={newInvoice.invoiceDate}
                            onChange={(e) => setNewInvoice({ ...newInvoice, invoiceDate: e.target.value })}
                          />
                        </div>
                        <div className="grid gap-2">
                          <label htmlFor="dueDate" className="text-sm font-medium text-slate-700">Due Date</label>
                          <Input
                            id="dueDate"
                            type="date"
                            required
                            value={newInvoice.dueDate}
                            onChange={(e) => setNewInvoice({ ...newInvoice, dueDate: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <label htmlFor="amount" className="text-sm font-medium text-slate-700">Total Amount (₹)</label>
                        <Input
                          id="amount"
                          type="number"
                          required
                          min="1"
                          value={newInvoice.amount || ''}
                          onChange={(e) => setNewInvoice({ ...newInvoice, amount: Number(e.target.value) })}
                        />
                      </div>
                      <Button type="submit" className="mt-4 bg-violet-600 text-white hover:bg-violet-700">
                        Create Invoice
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="flex gap-6 relative items-start">
                <div className={`overflow-x-auto rounded-xl border border-slate-200/60 shadow-sm transition-all duration-300 flex-1 ${selectedInvoice ? 'hidden lg:block lg:w-2/3' : 'w-full'}`}>
                  <table className="w-full min-w-[800px] text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-50/60 backdrop-blur-md sticky top-0 z-10">
                      <tr>
                        <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Invoice ID</th>
                        <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Customer</th>
                        <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
                        <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Amount</th>
                        <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                        <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 sticky right-0 bg-slate-50/90 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100/50 bg-white/40">
                      {invoices.map((invoice) => {
                        const isSelected = selectedInvoice?.id === invoice.id
                        return (
                          <tr 
                            key={invoice.id} 
                            onClick={() => setSelectedInvoice(invoice)}
                            className={`group cursor-pointer transition-colors ${isSelected ? 'bg-violet-50/80 ring-1 ring-violet-200 shadow-sm' : 'hover:bg-violet-50/50'}`}
                          >
                            <td className="px-6 py-4 font-medium text-slate-900">{invoice.id}</td>
                            <td className="px-6 py-4 text-slate-700">{invoice.customerName}</td>
                            <td className="px-6 py-4 text-slate-700">{invoice.invoiceDate}</td>
                            <td className="px-6 py-4 font-medium text-slate-900">{currencyFormatter.format(invoice.amount)}</td>
                            <td className="px-6 py-4">
                              <Badge variant={getInvoiceStatusVariant(invoice.status)} className="shadow-sm">{invoice.status}</Badge>
                            </td>
                            <td className="px-6 py-4 sticky right-0 text-right backdrop-blur-md bg-white/40 group-hover:bg-violet-50/90 transition-colors">
                              {invoice.status !== 'Paid' && (
                                <Button size="sm" variant="outline" className="h-8 text-violet-600 hover:bg-violet-100 hover:text-violet-700 shadow-sm" onClick={(e) => { e.stopPropagation(); handlePayInvoice(invoice.id); }}>
                                  Pay
                                </Button>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                      {invoices.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-6 py-12">
                            <div className="flex flex-col items-center justify-center text-slate-400">
                              <FileText size={32} className="mb-3 opacity-20" />
                              <p className="text-sm font-medium text-slate-900">No invoices found</p>
                              <p className="text-xs mt-1">Create an invoice to get started</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {selectedInvoice && (
                  <div className="w-full lg:w-1/3 shrink-0 animate-in slide-in-from-right-8 duration-300">
                    <Card className="border-slate-200/60 bg-white/80 backdrop-blur-xl shadow-xl">
                      <CardHeader className="border-b border-slate-100/80 bg-slate-50/50 pb-4 pt-5 backdrop-blur-md flex flex-row items-start justify-between space-y-0">
                        <div>
                          <CardTitle className="text-base font-semibold text-slate-900">Invoice Details</CardTitle>
                          <CardDescription className="text-slate-500 mt-1">{selectedInvoice.id}</CardDescription>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setSelectedInvoice(null)} className="h-8 w-8 text-slate-400 hover:text-slate-700">
                          <X size={16} />
                        </Button>
                      </CardHeader>
                      <CardContent className="p-5 space-y-6">
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600 shadow-inner">
                            <Building size={20} />
                          </div>
                          <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Billed To</p>
                            <p className="font-semibold text-slate-900">{selectedInvoice.customerName}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100">
                          <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Amount Due</p>
                            <p className="text-lg font-bold text-slate-900 mt-1">{currencyFormatter.format(selectedInvoice.amount - selectedInvoice.amountPaid)}</p>
                          </div>
                          <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Status</p>
                            <Badge variant={getInvoiceStatusVariant(selectedInvoice.status)} className="mt-1">{selectedInvoice.status}</Badge>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-slate-500"><Clock size={14} /> Invoice Date</span>
                            <span className="font-medium text-slate-900">{selectedInvoice.invoiceDate}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-slate-500"><Clock size={14} /> Due Date</span>
                            <span className="font-medium text-slate-900">{selectedInvoice.dueDate}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-slate-500"><Banknote size={14} /> Total Amount</span>
                            <span className="font-medium text-slate-900">{currencyFormatter.format(selectedInvoice.amount)}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-slate-500"><Check size={14} /> Amount Paid</span>
                            <span className="font-medium text-emerald-600">{currencyFormatter.format(selectedInvoice.amountPaid)}</span>
                          </div>
                        </div>

                        {selectedInvoice.status !== 'Paid' && (
                          <div className="pt-4 border-t border-slate-100">
                            <Button className="w-full bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-500/20" onClick={() => handlePayInvoice(selectedInvoice.id)}>
                              Record Full Payment
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
