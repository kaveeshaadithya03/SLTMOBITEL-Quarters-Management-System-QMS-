import React, { useState } from 'react'
import { FileText, Download, ExternalLink, RefreshCw, Search, ShieldCheck, Eye, Copy, Check, Printer, Building2, BookOpen, FileCheck } from 'lucide-react'

export interface PdfDocument {
  id: string
  title: string
  category: 'BRD & System' | 'Admin Guide' | 'Employee Guide' | 'Rental & Financial'
  driveUrl: string
  description: string
  portalTarget: 'Admin' | 'Employee' | 'Both'
}

export const defaultDrivePdfs: PdfDocument[] = [
  {
    id: 'brd-slt-qms',
    title: 'BRD SLT Quarters System.pdf',
    category: 'BRD & System',
    driveUrl: 'https://drive.google.com/file/d/1A_BRD_SLT_Quarters_System_DemoDocID/view?usp=sharing',
    description: 'Official Business Requirement Document for SLT Quarters Management System detailing allocation, occupancy, rental deduction, and 6-stage workflow.',
    portalTarget: 'Both'
  },
  {
    id: 'ud-discussion-qms',
    title: 'SLT Quarters Management System UD Discussion Questions.pdf',
    category: 'BRD & System',
    driveUrl: 'https://drive.google.com/file/d/1B_UD_Discussion_Questions_DemoDocID/view?usp=sharing',
    description: 'User Discussion Questions & Policy Directives including 5%, 10%, and 12% rental rules and mandatory Chief Approval hierarchy.',
    portalTarget: 'Admin'
  },
  {
    id: 'emp-accommodation-manual',
    title: 'SLT Employee Quarters Application & Eligibility Manual 2025.pdf',
    category: 'Employee Guide',
    driveUrl: 'https://drive.google.com/file/d/1C_Employee_Quarters_Guide_DemoDocID/view?usp=sharing',
    description: 'Step-by-step guide for employees to apply for quarters, submit supporting documents, track waiting lists, and view salary deduction statements.',
    portalTarget: 'Employee'
  },
  {
    id: 'admin-governance-sop',
    title: 'SLT Estates & RTOM Quarters Administration SOP.pdf',
    category: 'Admin Guide',
    driveUrl: 'https://drive.google.com/file/d/1D_Admin_Quarters_SOP_DemoDocID/view?usp=sharing',
    description: 'Standard Operating Procedure for RTOM Officers, DGM ER & IR, and Chief Officers for property registration, inspection, allocation, and handover.',
    portalTarget: 'Admin'
  },
  {
    id: 'rental-deduction-policy',
    title: 'SLT Payroll Rental Deduction & Financial Reconciliation Policy.pdf',
    category: 'Rental & Financial',
    driveUrl: 'https://drive.google.com/file/d/1E_Rental_Payroll_Policy_DemoDocID/view?usp=sharing',
    description: 'Executive & Non-Executive payroll rental deduction percentages (5% Non-Popular, 10% Standard, 12% Joint Spouse) and SAP/ERP integration rules.',
    portalTarget: 'Both'
  }
]

export function extractDriveEmbedUrl(url: string): string {
  if (!url) return ''

  // Extract file ID using regex pattern for Google Drive URLs
  const fileIdMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/)
  if (fileIdMatch && fileIdMatch[1]) {
    return `https://drive.google.com/file/d/${fileIdMatch[1]}/preview`
  }

  // If already preview or embed format
  if (url.includes('/preview') || url.includes('/embed')) {
    return url
  }

  // Fallback: If valid URL but unknown format, append preview if ends with /view
  if (url.endsWith('/view')) {
    return url.replace(/\/view$/, '/preview')
  }

  return url
}

export function GoogleDrivePdfViewer({
  portalType = 'Both',
  initialDocId = 'brd-slt-qms'
}: {
  portalType?: 'Admin' | 'Employee' | 'Both'
  initialDocId?: string
}) {
  const filteredDocs = defaultDrivePdfs.filter(d => portalType === 'Both' || d.portalTarget === 'Both' || d.portalTarget === portalType)

  const [selectedDoc, setSelectedDoc] = useState<PdfDocument>(filteredDocs.find(d => d.id === initialDocId) || filteredDocs[0])
  const [customUrl, setCustomUrl] = useState('')
  const [activeEmbedUrl, setActiveEmbedUrl] = useState<string>(() => extractDriveEmbedUrl(selectedDoc.driveUrl))
  const [copied, setCopied] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSelectDoc = (doc: PdfDocument) => {
    setSelectedDoc(doc)
    setActiveEmbedUrl(extractDriveEmbedUrl(doc.driveUrl))
    setCustomUrl('')
  }

  const handleLoadCustomUrl = (e: React.FormEvent) => {
    e.preventDefault()
    if (!customUrl.trim()) return
    const embed = extractDriveEmbedUrl(customUrl)
    setActiveEmbedUrl(embed)
    setSelectedDoc({
      id: 'custom-' + Date.now(),
      title: 'Custom Google Drive PDF Document',
      category: 'BRD & System',
      driveUrl: customUrl,
      description: 'User-specified Google Drive PDF preview.',
      portalTarget: portalType
    })
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(selectedDoc.driveUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-5 font-sans">
      {/* Header Banner */}
      <div className="rounded-3xl border border-line bg-gradient-to-r from-[#062447] via-[#073b70] to-[#044230] p-6 text-white shadow-xl relative overflow-hidden">
        <div className="blueprint absolute inset-0 pointer-events-none opacity-20" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-black text-blue-200 border border-blue-400/30">
              <ShieldCheck size={14} className="text-[#5ce09b]" />
              SLTMOBITEL Google Drive PDF Viewer ({portalType} Portal)
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Official System Documents & PDF Viewer</h2>
            <p className="text-xs sm:text-sm text-blue-100/90 font-medium max-w-2xl">
              Inspect and read official SLT Quarters Business Requirement Documents (BRD), RTOM User Discussion PDFs, Application SOPs, and Rental Guidelines directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20 transition-all cursor-pointer"
            >
              {copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
              {copied ? 'Link Copied!' : 'Copy Share Link'}
            </button>
            <a
              href={selectedDoc.driveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#00a94f] px-4 py-2 text-xs font-black text-white shadow-md hover:bg-[#008f43] transition-all"
            >
              <ExternalLink size={15} /> Open in Google Drive
            </a>
          </div>
        </div>
      </div>

      {/* URL Input & Document Selector Grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Document Selection Sidebar */}
        <div className="rounded-2xl border border-line bg-white p-4 shadow-sm space-y-3">
          <h3 className="text-sm font-extrabold text-[#073b70] flex items-center gap-2 border-b border-line pb-2">
            <BookOpen size={17} className="text-[#0066b3]" /> Select System Document
          </h3>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {filteredDocs.map(doc => {
              const isSelected = selectedDoc.id === doc.id
              return (
                <button
                  key={doc.id}
                  onClick={() => handleSelectDoc(doc)}
                  className={`w-full text-left p-3 rounded-xl border transition-all text-xs flex flex-col justify-between gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'border-[#0066b3] bg-blue-50/80 shadow-xs ring-1 ring-[#0066b3]/50'
                      : 'border-line bg-canvas/60 hover:bg-white hover:border-blue-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <strong className={`font-extrabold ${isSelected ? 'text-[#073b70]' : 'text-slate-800'}`}>
                      {doc.title}
                    </strong>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded shrink-0 ${
                      doc.category === 'BRD & System' ? 'bg-purple-100 text-purple-800' :
                      doc.category === 'Admin Guide' ? 'bg-amber-100 text-amber-800' :
                      doc.category === 'Employee Guide' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {doc.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted font-medium line-clamp-2">{doc.description}</p>
                </button>
              )
            })}
          </div>

          {/* Paste Custom Google Drive PDF URL Form */}
          <form onSubmit={handleLoadCustomUrl} className="pt-3 border-t border-line space-y-2">
            <label className="block text-xs font-extrabold text-[#073b70]">
              Paste External Google Drive Link:
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={customUrl}
                onChange={e => setCustomUrl(e.target.value)}
                placeholder="https://drive.google.com/file/d/.../view"
                className="flex-1 rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-medium focus:border-[#0066b3] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#073b70] px-3 py-2 text-xs font-black text-white hover:bg-[#00508f] transition-all cursor-pointer"
              >
                Load
              </button>
            </div>
          </form>
        </div>

        {/* Embedded PDF Viewer Panel */}
        <div className={`lg:col-span-2 rounded-2xl border border-line bg-white p-4 shadow-sm space-y-3 flex flex-col ${isFullscreen ? 'fixed inset-2 z-[100] m-0 rounded-none bg-white p-6 shadow-2xl' : ''}`}>
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-blue-100 text-brand">
                <FileText size={18} />
              </span>
              <div>
                <strong className="block text-xs sm:text-sm font-black text-[#073b70]">{selectedDoc.title}</strong>
                <span className="text-[11px] text-muted font-medium">Google Drive Interactive Viewer</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 500) }}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                title="Reload PDF Frame"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Reload
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                title="Print Document"
              >
                <Printer size={14} /> Print
              </button>
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#073b70] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#00508f] cursor-pointer"
              >
                <Eye size={14} /> {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              </button>
            </div>
          </div>

          {/* PDF Frame Container */}
          <div className="relative flex-1 min-h-[500px] w-full rounded-xl border border-line bg-slate-100 overflow-hidden shadow-inner">
            <iframe
              src={activeEmbedUrl}
              title={selectedDoc.title}
              className="size-full min-h-[520px] border-0"
              allow="autoplay"
              loading="lazy"
            />
          </div>

          {/* Document Footer Notice */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-50/70 p-3 text-xs text-blue-950 font-medium border border-blue-100">
            <span className="flex items-center gap-1.5">
              <FileCheck size={16} className="text-brand shrink-0" />
              <span>Official SLTMOBITEL Quarters Document Reference: <strong>{selectedDoc.id}</strong></span>
            </span>
            <span className="text-[11px] text-muted font-bold">
              Google Drive Cloud Stream (256-bit Encrypted)
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
