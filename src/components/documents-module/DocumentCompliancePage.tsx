import { useMemo, useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ShieldAlert, ShieldCheck, FileSearch, Eye, RefreshCw, UploadCloud, Plus, AlertTriangle, AlertCircle, FileWarning, Search, Upload } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Select } from '../ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog'
import { type ComplianceDocument, type ExpiryAlert } from '../../types/documents'
import { fetchDocuments, fetchDocumentAlerts, uploadDocument } from '../../api/services/documents'

interface DocumentCompliancePageProps {
  company_id: string
}

function getUrgencyColors(urgency: ExpiryAlert['urgency']) {
  if (urgency === 'High') return 'bg-red-50 border-red-200 text-red-700'
  if (urgency === 'Medium') return 'bg-orange-50 border-orange-200 text-orange-700'
  return 'bg-yellow-50 border-yellow-200 text-yellow-700'
}

function getUrgencyIcon(urgency: ExpiryAlert['urgency']) {
  if (urgency === 'High') return <AlertTriangle size={18} className="text-red-600" />
  if (urgency === 'Medium') return <FileWarning size={18} className="text-orange-600" />
  return <AlertCircle size={18} className="text-yellow-600" />
}

export default function DocumentCompliancePage({ company_id }: DocumentCompliancePageProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [viewingDocument, setViewingDocument] = useState<ComplianceDocument | null>(null)
  const queryClient = useQueryClient()

  // Form states
  const [docType, setDocType] = useState<ComplianceDocument['documentType']>('RC')
  const [linkedAsset, setLinkedAsset] = useState('')
  const [issueDate, setIssueDate] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const uploadMutation = useMutation({
    mutationFn: (payload: Omit<ComplianceDocument, 'id' | 'company_id'>) => uploadDocument(company_id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', company_id] })
      setIsUploadModalOpen(false)
      // Reset form
      setLinkedAsset('')
      setIssueDate('')
      setExpiryDate('')
      setSelectedFile(null)
    }
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0])
    }
  }

  const getBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  }

  const handleUploadSubmit = async () => {
    let base64 = '';
    if (selectedFile) {
      try {
        base64 = await getBase64(selectedFile);
      } catch (err) {
        console.error("Failed to read file", err);
      }
    }

    uploadMutation.mutate({
      documentType: docType,
      linkedAsset,
      uploadDate: new Date().toISOString().split('T')[0],
      issueDate,
      expiryDate,
      status: 'Valid',
      fileName: selectedFile ? selectedFile.name : undefined,
      fileContentBase64: base64 || undefined
    })
  }

  const downloadFile = (fileName: string, base64Data: string) => {
    const link = document.createElement('a');
    link.href = base64Data;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const { data: documents = [], isLoading: loadingDocuments } = useQuery({
    queryKey: ['documents', company_id],
    queryFn: () => fetchDocuments(company_id),
  })

  const { data: rawAlerts = [], isLoading: loadingAlerts } = useQuery({
    queryKey: ['documentAlerts', company_id],
    queryFn: () => fetchDocumentAlerts(company_id),
  })

  const alerts = useMemo(() => {
    return [...rawAlerts].sort((a, b) => a.daysRemaining - b.daysRemaining)
  }, [rawAlerts])

  const filteredDocuments = useMemo(() => {
    return documents.filter((d) => 
      d.linkedAsset.toLowerCase().includes(searchQuery.toLowerCase()) || 
      d.documentType.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [documents, searchQuery])

  const getCalculatedStatus = (expiryStr: string) => {
    const today = new Date('2026-07-02') // Mock today date for consistent UI
    const expiry = new Date(expiryStr)
    const diffTime = expiry.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays <= 7) return { label: 'Expired or <7 Days', variant: 'destructive', bg: 'bg-red-100 text-red-800' }
    if (diffDays <= 15) return { label: '<15 Days', variant: 'warning', bg: 'bg-orange-100 text-orange-800' }
    if (diffDays <= 30) return { label: '<30 Days', variant: 'caution', bg: 'bg-yellow-100 text-yellow-800' }
    return { label: 'Valid', variant: 'success', bg: 'bg-emerald-100 text-emerald-800' }
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 font-sans text-[#0F172A]">
      <Card className="border-white/40 bg-white/60 backdrop-blur-xl shadow-sm ring-1 ring-slate-200/50">
        <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="font-['Sora'] text-xs uppercase tracking-[0.24em] font-semibold text-slate-400">Compliance & Safety</span>
            </div>
            <h1 className="font-['Sora'] text-3xl font-bold tracking-tight text-slate-900 md:text-3xl">
              Document Vault
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-500/20 gap-2" onClick={() => setIsUploadModalOpen(true)}>
              <UploadCloud size={16} /> Upload Document
            </Button>
          </div>
        </CardContent>
      </Card>

      {alerts.length > 0 && (
        <div className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <ShieldAlert size={18} className="text-violet-600" /> 
            Action Required
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {alerts.map((alert) => (
              <div key={alert.id} className={`flex flex-col justify-between rounded-xl border p-4 shadow-sm backdrop-blur-sm transition-all hover:shadow-md ${getUrgencyColors(alert.urgency)}`}>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{getUrgencyIcon(alert.urgency)}</div>
                  <div>
                    <h4 className="font-semibold text-sm">{alert.urgency} Urgency</h4>
                    <p className="mt-1 text-sm">{alert.message}</p>
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <Button size="sm" variant="outline" className="h-8 bg-white/60 hover:bg-white text-xs shadow-sm">Renew Now</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Card className="overflow-hidden rounded-2xl border border-slate-200/60 bg-white/50 backdrop-blur-sm shadow-sm transition-all flex flex-col mt-2 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
        <CardHeader className="border-b border-slate-100/80 pb-5 pt-6 bg-slate-50/50 backdrop-blur-md flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle className="text-lg font-medium text-slate-900 flex items-center gap-2">
              <ShieldCheck size={18} className="text-violet-600" />
              Master Compliance Registry
            </CardTitle>
            <CardDescription className="text-slate-500">All regulatory and operational documents on file</CardDescription>
          </div>
          <div className="relative w-full md:w-72">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search assets or types..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 border-slate-200 bg-white/80 pl-9 text-sm focus-visible:ring-violet-500 shadow-sm"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50/60 backdrop-blur-md">
                <tr>
                  <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Document Type</th>
                  <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Linked Asset</th>
                  <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Upload Date</th>
                  <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Expiry Date</th>
                  <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                  <th className="border-b border-slate-100/80 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50 bg-white/40">
                {filteredDocuments.map((doc) => {
                  const calculatedStatus = getCalculatedStatus(doc.expiryDate)
                  return (
                    <tr key={doc.id} className="group transition-colors hover:bg-violet-50/50 cursor-pointer">
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {doc.documentType}
                      </td>
                      <td className="px-6 py-4 font-medium text-violet-600">
                        {doc.linkedAsset}
                      </td>
                      <td className="px-6 py-4 text-slate-700">{doc.uploadDate}</td>
                      <td className="px-6 py-4 text-slate-700">{doc.expiryDate}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border border-white/20 shadow-sm ${calculatedStatus.bg}`}>
                          {calculatedStatus.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button size="sm" variant="ghost" className="h-8 gap-1 text-slate-600 hover:text-slate-900" onClick={() => setViewingDocument(doc)}>
                            <Eye size={14} /> View
                          </Button>
                          <Button size="sm" variant="ghost" className="h-8 gap-1 text-violet-600 hover:bg-violet-50 hover:text-violet-700">
                            <RefreshCw size={14} /> Renew
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {filteredDocuments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center text-slate-500">
                        <FileSearch size={32} className="mb-2 text-slate-300" />
                        <p>No documents found matching "{searchQuery}"</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Upload Compliance Document</DialogTitle>
            <DialogDescription>
              Securely store regulatory documents and set up automated expiry reminders.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <label className="text-right text-sm font-medium text-slate-700">Type</label>
              <Select value={docType} onChange={(e) => setDocType(e.target.value as ComplianceDocument['documentType'])}>
                <option value="RC">RC (Registration Certificate)</option>
                <option value="Insurance">Insurance Policy</option>
                <option value="Permit">Route Permit</option>
                <option value="License">Driving License</option>
                <option value="Company Document">Company Document</option>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label className="text-right text-sm font-medium text-slate-700">Linked Asset</label>
              <Input placeholder="e.g. VH-012 or Driver Name" className="col-span-3" value={linkedAsset} onChange={(e) => setLinkedAsset(e.target.value)} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label className="text-right text-sm font-medium text-slate-700">Issue Date</label>
              <Input type="date" className="col-span-3" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label className="text-right text-sm font-medium text-slate-700">Expiry Date</label>
              <Input type="date" className="col-span-3" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
            </div>
            <div className="col-span-4 mt-2">
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 py-8 text-slate-500 hover:border-[#8B5CF6] hover:bg-violet-50 transition-colors cursor-pointer"
              >
                {selectedFile ? (
                  <div className="text-center">
                    <Upload size={24} className="mb-2 mx-auto text-violet-500" />
                    <p className="text-sm font-medium text-slate-900">{selectedFile.name}</p>
                    <p className="text-xs text-slate-400 mt-1">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    <Button size="sm" variant="ghost" className="mt-2 text-xs text-red-500 hover:text-red-700" onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}>Remove</Button>
                  </div>
                ) : (
                  <>
                    <Upload size={24} className="mb-2 text-slate-400" />
                    <p className="text-sm font-medium">Drag & drop your file here</p>
                    <p className="text-xs text-slate-400 mt-1">PDF, JPG, or PNG (Max 10MB)</p>
                    <Button size="sm" variant="outline" className="mt-4 h-8" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>Browse Files</Button>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setIsUploadModalOpen(false)}>Cancel</Button>
            <Button className="bg-[#6D28D9] hover:bg-[#8B5CF6]" onClick={handleUploadSubmit} disabled={uploadMutation.isPending}>
              {uploadMutation.isPending ? 'Uploading...' : 'Upload Document'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={viewingDocument !== null} onOpenChange={(open) => !open && setViewingDocument(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="text-[#6D28D9]" size={20} />
              Document Details
            </DialogTitle>
            <DialogDescription>
              Details and preview of compliance record for {viewingDocument?.linkedAsset}
            </DialogDescription>
          </DialogHeader>
          {viewingDocument && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4 rounded-lg border border-slate-100 bg-slate-50/50 p-4 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Document Type</p>
                  <p className="mt-1 font-medium text-slate-900">{viewingDocument.documentType}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Linked Asset</p>
                  <p className="mt-1 font-medium text-slate-900">{viewingDocument.linkedAsset}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Upload Date</p>
                  <p className="mt-1 font-medium text-slate-900">{viewingDocument.uploadDate || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Expiry Date</p>
                  <p className="mt-1 font-medium text-slate-900">{viewingDocument.expiryDate}</p>
                </div>
              </div>
              
              {viewingDocument.fileName && viewingDocument.fileContentBase64 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-violet-200 bg-violet-50/30 py-10 text-slate-500">
                  <Upload size={32} className="mb-2 text-violet-400" />
                  <p className="font-semibold text-slate-900 text-sm">{viewingDocument.fileName}</p>
                  <Button size="sm" variant="outline" className="mt-4 border-violet-200 text-[#6D28D9] hover:bg-violet-50 bg-white" onClick={() => downloadFile(viewingDocument.fileName!, viewingDocument.fileContentBase64!)}>
                    Download Document
                  </Button>
                </div>
              ) : (
                <p className="text-center text-sm text-slate-500 py-6">No attachment uploaded for this document.</p>
              )}
            </div>
          )}
          <div className="flex justify-end pt-2">
            <Button onClick={() => setViewingDocument(null)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
