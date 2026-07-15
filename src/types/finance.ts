export interface ExpenseRecord {
  id: string
  company_id: string
  date: string
  submittedBy: string
  category: 'Diesel' | 'Toll' | 'Food' | 'Parking' | 'Repair' | 'Advance' | 'Other'
  amount: number
  status: 'Pending' | 'Approved' | 'Rejected'
}

export interface PayrollEntry {
  id: string
  company_id: string
  employeeName: string
  role: 'Driver' | 'Operator' | 'Staff'
  baseSalary: number
  advances: number
  deductions: number
  netPay: number
}

export interface Invoice {
  id: string
  company_id: string
  customerName: string
  invoiceDate: string
  dueDate: string
  amount: number
  amountPaid: number
  status: 'Paid' | 'Outstanding' | 'Overdue'
}

export const financeMockExpenses: ExpenseRecord[] = [
  { id: 'EXP-101', company_id: 'C-01', date: '2026-07-01', submittedBy: 'Rajesh Kumar', category: 'Diesel', amount: 4500, status: 'Pending' },
  { id: 'EXP-102', company_id: 'C-01', date: '2026-07-02', submittedBy: 'Amit Singh', category: 'Toll', amount: 350, status: 'Approved' },
  { id: 'EXP-103', company_id: 'C-02', date: '2026-07-02', submittedBy: 'John Doe', category: 'Repair', amount: 12000, status: 'Pending' },
  { id: 'EXP-104', company_id: 'C-01', date: '2026-07-03', submittedBy: 'Suresh Verma', category: 'Food', amount: 500, status: 'Rejected' },
]

export const financeMockPayroll: PayrollEntry[] = [
  { id: 'PAY-201', company_id: 'C-01', employeeName: 'Rajesh Kumar', role: 'Driver', baseSalary: 25000, advances: 5000, deductions: 1000, netPay: 19000 },
  { id: 'PAY-202', company_id: 'C-01', employeeName: 'Suresh Verma', role: 'Operator', baseSalary: 30000, advances: 0, deductions: 500, netPay: 29500 },
  { id: 'PAY-203', company_id: 'C-01', employeeName: 'Anil Desai', role: 'Staff', baseSalary: 40000, advances: 2000, deductions: 0, netPay: 38000 },
]

export const financeMockInvoices: Invoice[] = [
  { id: 'INV-301', company_id: 'C-01', customerName: 'Acme Logistics', invoiceDate: '2026-06-15', dueDate: '2026-07-15', amount: 50000, amountPaid: 25000, status: 'Outstanding' },
  { id: 'INV-302', company_id: 'C-01', customerName: 'Global Freight', invoiceDate: '2026-06-10', dueDate: '2026-06-25', amount: 75000, amountPaid: 75000, status: 'Paid' },
  { id: 'INV-303', company_id: 'C-01', customerName: 'MegaCorp Shipping', invoiceDate: '2026-05-20', dueDate: '2026-06-20', amount: 120000, amountPaid: 0, status: 'Overdue' },
]
