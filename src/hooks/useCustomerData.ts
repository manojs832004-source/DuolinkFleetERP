import { useState, useCallback, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import type { Customer, CustomerContract } from '../types/customer'
import * as customerService from '../api/services/customers'

export function useCustomerData() {
  const { user } = useAuth()
  const companyId = user?.companyId

  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const fetchCustomers = useCallback(async (status?: string, search?: string) => {
    if (!companyId) return
    setLoading(true)
    setError(null)
    try {
      const data = await customerService.getCustomers(companyId, status, search)
      setCustomers(data)
    } catch (err: any) {
      setError(err)
      console.error('Failed to fetch customers:', err)
    } finally {
      setLoading(false)
    }
  }, [companyId])

  const fetchCustomerDetails = useCallback(async (id: string) => {
    if (!companyId) return null
    try {
      return await customerService.getCustomer(companyId, id)
    } catch (err) {
      console.error('Failed to fetch customer details:', err)
      return null
    }
  }, [companyId])

  const createCustomer = useCallback(async (customer: Omit<Customer, 'id' | 'contracts'>) => {
    if (!companyId) return null
    try {
      const newCustomer = await customerService.createCustomer(companyId, customer)
      await fetchCustomers()
      return newCustomer
    } catch (err) {
      console.error('Failed to create customer:', err)
      return null
    }
  }, [companyId, fetchCustomers])

  const updateCustomer = useCallback(async (id: string, customer: Omit<Customer, 'contracts'>) => {
    if (!companyId) return false
    try {
      await customerService.updateCustomer(companyId, id, customer)
      await fetchCustomers()
      return true
    } catch (err) {
      console.error('Failed to update customer:', err)
      return false
    }
  }, [companyId, fetchCustomers])

  const toggleCustomerStatus = useCallback(async (id: string) => {
    if (!companyId) return false
    try {
      await customerService.toggleCustomerStatus(companyId, id)
      await fetchCustomers()
      return true
    } catch (err) {
      console.error('Failed to toggle customer status:', err)
      return false
    }
  }, [companyId, fetchCustomers])

  const addCustomerContract = useCallback(async (customerId: string, contract: Omit<CustomerContract, 'id' | 'customerId'>) => {
    if (!companyId) return null
    try {
      const newContract = await customerService.addCustomerContract(companyId, customerId, contract)
      return newContract
    } catch (err) {
      console.error('Failed to add contract:', err)
      return null
    }
  }, [companyId])

  useEffect(() => {
    if (companyId) {
      fetchCustomers()
    }
  }, [companyId, fetchCustomers])

  return {
    customers,
    loading,
    error,
    fetchCustomers,
    fetchCustomerDetails,
    createCustomer,
    updateCustomer,
    toggleCustomerStatus,
    addCustomerContract
  }
}
