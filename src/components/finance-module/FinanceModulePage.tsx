import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, X, DollarSign, FileText, Wallet, Search, Banknote, Download, Plus } from 'lucide-react'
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
      <Card className="border-violet-200/70 bg-gradient-to-r from-white via-white to-violet-50/80">
        <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-['Sora'] text-xs uppercase tracking-[0.24em] text-[#6D28D9]">Accountant Workspace</p>
            <h1 className="mt-2 font-['Sora'] text-2xl font-semibold text-slate-900 md:text-3xl">
              Finance Module
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="bg-[#6D28D9] hover:bg-[#8B5CF6]">Accountant Role</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-violet-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Outstanding Invoices</CardTitle>
            <FileText className="h-4 w-4 text-[#8B5CF6]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{currencyFormatter.format(metrics.outstandingInvoices)}</div>
          </CardContent>
        </Card>
        <Card className="border-violet-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Pending Expense Approvals</CardTitle>
            <Wallet className="h-4 w-4 text-[#8B5CF6]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{metrics.pendingExpensesCount}</div>
          </CardContent>
        </Card>
        <Card className="border-violet-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Current Month Payroll Estimate</CardTitle>
            <Banknote className="h-4 w-4 text-[#8B5CF6]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{currencyFormatter.format(metrics.payrollEstimate)}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-violet-200/70 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg text-slate-900">Financial Operations</CardTitle>
          <CardDescription>Manage expenses, payroll, and customer billing</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6 grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="expenses">Expenses</TabsTrigger>
              <TabsTrigger value="payroll">Payroll</TabsTrigger>
              <TabsTrigger value="invoices">Invoicing</TabsTrigger>
            </TabsList>

            <TabsContent value="expenses" className="space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-2">
                  <Button
                    variant={expenseFilter === 'Pending' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setExpenseFilter('Pending')}
                    className={expenseFilter === 'Pending' ? 'bg-[#6D28D9] text-white hover:bg-[#8B5CF6]' : ''}
                  >
                    Pending
                  </Button>
                  <Button
                    variant={expenseFilter === 'Approved' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setExpenseFilter('Approved')}
                    className={expenseFilter === 'Approved' ? 'bg-[#6D28D9] text-white hover:bg-[#8B5CF6]' : ''}
                  >
                    Approved
                  </Button>
                  <Button
                    variant={expenseFilter === 'Rejected' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setExpenseFilter('Rejected')}
                    className={expenseFilter === 'Rejected' ? 'bg-[#6D28D9] text-white hover:bg-[#8B5CF6]' : ''}
                  >
                    Rejected
                  </Button>
                  <Button
                    variant={expenseFilter === 'All' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setExpenseFilter('All')}
                    className={expenseFilter === 'All' ? 'bg-[#6D28D9] text-white hover:bg-[#8B5CF6]' : ''}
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
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-violet-100">
                <table className="w-full min-w-[800px] border-separate border-spacing-0 text-left text-sm">
                  <thead className="bg-violet-50/80">
                    <tr>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Date</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Submitted By</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Category</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Amount</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Status</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExpenses.map((expense) => (
                      <tr key={expense.id} className="bg-white transition hover:bg-violet-50/50">
                        <td className="border-b border-violet-50 px-4 py-3 text-slate-700">{expense.date}</td>
                        <td className="border-b border-violet-50 px-4 py-3 font-medium text-slate-900">{expense.submittedBy}</td>
                        <td className="border-b border-violet-50 px-4 py-3 text-slate-700">{expense.category}</td>
                        <td className="border-b border-violet-50 px-4 py-3 font-medium text-[#0F172A]">{currencyFormatter.format(expense.amount)}</td>
                        <td className="border-b border-violet-50 px-4 py-3">
                          <Badge variant={getExpenseStatusVariant(expense.status)}>{expense.status}</Badge>
                        </td>
                        <td className="border-b border-violet-50 px-4 py-3">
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

            <TabsContent value="payroll" className="space-y-4">
              <div className="flex justify-end">
                <Button variant="outline" className="gap-2 bg-white" onClick={handleDownloadPayroll}>
                  <Download size={16} /> Download Statement
                </Button>
              </div>
              <div className="overflow-x-auto rounded-xl border border-violet-100">
                <table className="w-full min-w-[800px] border-separate border-spacing-0 text-left text-sm">
                  <thead className="bg-violet-50/80">
                    <tr>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Employee</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Role</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Base Salary</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Advances</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Deductions</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Net Pay</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payroll.map((entry) => (
                      <tr key={entry.id} className="bg-white transition hover:bg-violet-50/50">
                        <td className="border-b border-violet-50 px-4 py-3 font-medium text-slate-900">{entry.employeeName}</td>
                        <td className="border-b border-violet-50 px-4 py-3 text-slate-700">{entry.role}</td>
                        <td className="border-b border-violet-50 px-4 py-3 text-slate-700">{currencyFormatter.format(entry.baseSalary)}</td>
                        <td className="border-b border-violet-50 px-4 py-3 text-amber-600">{currencyFormatter.format(entry.advances)}</td>
                        <td className="border-b border-violet-50 px-4 py-3 text-red-600">{currencyFormatter.format(entry.deductions)}</td>
                        <td className="border-b border-violet-50 px-4 py-3 font-bold text-[#6D28D9]">{currencyFormatter.format(entry.netPay)}</td>
                      </tr>
                    ))}
                    {payroll.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-slate-500">No payroll records found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            <TabsContent value="invoices" className="space-y-4">
              <div className="flex justify-end">
                <Dialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="gap-2 bg-[#6D28D9] text-white hover:bg-[#8B5CF6]">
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
                      <Button type="submit" className="mt-4 bg-[#6D28D9] hover:bg-[#8B5CF6]">
                        Create Invoice
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="overflow-x-auto rounded-xl border border-violet-100">
                <table className="w-full min-w-[900px] border-separate border-spacing-0 text-left text-sm">
                  <thead className="bg-violet-50/80">
                    <tr>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Invoice ID</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Customer</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Date</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Due Date</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Amount</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Balance</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Status</th>
                      <th className="border-b border-violet-100 px-4 py-3 font-semibold text-slate-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((invoice) => {
                      const balance = invoice.amount - invoice.amountPaid
                      return (
                        <tr key={invoice.id} className="bg-white transition hover:bg-violet-50/50">
                          <td className="border-b border-violet-50 px-4 py-3 font-medium text-slate-900">{invoice.id}</td>
                          <td className="border-b border-violet-50 px-4 py-3 text-slate-700">{invoice.customerName}</td>
                          <td className="border-b border-violet-50 px-4 py-3 text-slate-700">{invoice.invoiceDate}</td>
                          <td className="border-b border-violet-50 px-4 py-3 text-slate-700">{invoice.dueDate}</td>
                          <td className="border-b border-violet-50 px-4 py-3 font-medium text-slate-900">{currencyFormatter.format(invoice.amount)}</td>
                          <td className="border-b border-violet-50 px-4 py-3 font-medium text-[#6D28D9]">{currencyFormatter.format(balance)}</td>
                          <td className="border-b border-violet-50 px-4 py-3">
                            <Badge variant={getInvoiceStatusVariant(invoice.status)}>{invoice.status}</Badge>
                          </td>
                          <td className="border-b border-violet-50 px-4 py-3">
                            {invoice.status !== 'Paid' && (
                              <Button size="sm" variant="outline" className="h-8 text-[#6D28D9] hover:bg-violet-50" onClick={() => handlePayInvoice(invoice.id)}>
                                Record Payment
                              </Button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                    {invoices.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-4 py-8 text-center text-slate-500">No invoices found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
