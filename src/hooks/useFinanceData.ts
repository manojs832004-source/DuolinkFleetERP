import { useState, useCallback } from 'react'
import { apiClient } from '../api/client'
import { toast } from 'sonner'

export interface Expense {
  id: string
  companyId: string
  date: string
  submittedBy: string
  category: string
  amount: number
  status: string
}

export function useFinanceData() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(false)

  const fetchExpenses = useCallback(async () => {
    setLoading(true)
    try {
      const response = await apiClient.get<Expense[]>('/expenses')
      setExpenses(response.data)
    } catch (error) {
      toast.error('Failed to fetch expenses')
    } finally {
      setLoading(false)
    }
  }, [])

  return { expenses, loading, fetchExpenses }
}
