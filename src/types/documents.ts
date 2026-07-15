export interface ExpiryAlert {
  id: string
  company_id: string
  documentId: string
  urgency: 'Low' | 'Medium' | 'High'
  message: string
  daysRemaining: number
}

export interface ComplianceDocument {
  id: string
  company_id: string
  documentType: 'RC' | 'Insurance' | 'Permit' | 'License' | 'Company Document'
  linkedAsset: string
  uploadDate: string
  issueDate: string
  expiryDate: string
  status: 'Valid' | 'Expiring Soon' | 'Expired'
  fileName?: string
  fileContentBase64?: string
}

export const documentMockAlerts: ExpiryAlert[] = [
  { id: 'AL-01', company_id: 'C-01', documentId: 'DOC-102', urgency: 'High', message: 'Insurance for VH-012 expires in 3 days.', daysRemaining: 3 },
  { id: 'AL-02', company_id: 'C-01', documentId: 'DOC-105', urgency: 'Medium', message: 'National Permit for VH-044 expires in 12 days.', daysRemaining: 12 },
  { id: 'AL-03', company_id: 'C-01', documentId: 'DOC-108', urgency: 'Low', message: 'Driver License for Rajesh Kumar expires in 28 days.', daysRemaining: 28 },
]

export const documentMockData: ComplianceDocument[] = [
  { id: 'DOC-101', company_id: 'C-01', documentType: 'RC', linkedAsset: 'VH-012', uploadDate: '2025-01-15', issueDate: '2025-01-10', expiryDate: '2030-01-09', status: 'Valid' },
  { id: 'DOC-102', company_id: 'C-01', documentType: 'Insurance', linkedAsset: 'VH-012', uploadDate: '2025-07-01', issueDate: '2025-07-05', expiryDate: '2026-07-05', status: 'High' as any }, // Will dynamically calculate status in UI
  { id: 'DOC-103', company_id: 'C-02', documentType: 'Permit', linkedAsset: 'VH-055', uploadDate: '2025-03-22', issueDate: '2025-03-20', expiryDate: '2026-03-20', status: 'Valid' },
  { id: 'DOC-104', company_id: 'C-01', documentType: 'License', linkedAsset: 'Rajesh Kumar', uploadDate: '2021-08-10', issueDate: '2021-08-01', expiryDate: '2026-07-30', status: 'Expiring Soon' },
  { id: 'DOC-105', company_id: 'C-01', documentType: 'Permit', linkedAsset: 'VH-044', uploadDate: '2025-07-10', issueDate: '2025-07-14', expiryDate: '2026-07-14', status: 'Expiring Soon' },
]
