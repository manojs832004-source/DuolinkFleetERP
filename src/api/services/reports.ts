import { apiClient } from '../client'
import type { ReportParameters, ProfitabilityMetrics, GenericReportRow } from '../../types/reports'
import { reportMockProfitability, reportMockData } from '../../types/reports'

export const fetchProfitabilityTrends = async (companyId: string): Promise<ProfitabilityMetrics[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(reportMockProfitability.filter((p) => p.company_id === companyId))
    }, 400)
  })
}

export const fetchReportData = async (companyId: string, reportType: ReportParameters['reportType']): Promise<GenericReportRow[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Assuming mock data is already filtered per company for generic rows, 
      // but in real world we'd pass companyId to the API.
      resolve(reportMockData[reportType] || [])
    }, 400)
  })
}
