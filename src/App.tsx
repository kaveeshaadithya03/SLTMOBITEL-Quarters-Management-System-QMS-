import React, { lazy, Suspense, useEffect, useState } from 'react'
import { Building2, UserRound, BookOpen, FileText, Video, Sparkles, ShieldCheck, ExternalLink, Globe, CheckCircle, Smartphone, Monitor } from 'lucide-react'

const AdminApp = lazy(() => import('./admin/App'))
const EmployeeApp = lazy(() => import('./employee/App'))
const GoogleDrivePdfViewer = lazy(() => import('./components/GoogleDrivePdfViewer').then(module => ({ default: module.GoogleDrivePdfViewer })))
const GoogleDriveVideoPlayer = lazy(() => import('./components/GoogleDriveVideoPlayer').then(module => ({ default: module.GoogleDriveVideoPlayer })))
const SystemDocumentationHub = lazy(() => import('./components/SystemDocumentationHub').then(module => ({ default: module.SystemDocumentationHub })))

function getInitialTab(): 'admin' | 'employee' | 'docs' | 'pdf' | 'video' {
  if (typeof window === 'undefined') return 'docs'
  const params = new URLSearchParams(window.location.search)
  const view = params.get('view')?.toLowerCase() || window.location.hash.slice(1).toLowerCase()
  if (view === 'admin') return 'admin'
  if (view === 'employee' || view === 'mobile') return 'employee'
  if (view === 'docs') return 'docs'
  if (view === 'pdf') return 'pdf'
  if (view === 'video') return 'video'

  const isMobile = window.innerWidth < 768 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  return isMobile ? 'employee' : 'docs'
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'admin' | 'employee' | 'docs' | 'pdf' | 'video'>(getInitialTab)
  const [isMobileDevice, setIsMobileDevice] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.innerWidth < 768 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  })
  const headerRef = React.useRef<HTMLElement>(null)

  useEffect(() => {
    const updateHeaderHeight = () => {
      if (headerRef.current) {
        const height = headerRef.current.offsetHeight
        document.documentElement.style.setProperty('--vercel-header-height', `${height}px`)
      } else {
        document.documentElement.style.setProperty('--vercel-header-height', '0px')
      }
    }
    updateHeaderHeight()
    window.addEventListener('resize', updateHeaderHeight)
    return () => window.removeEventListener('resize', updateHeaderHeight)
  }, [activeTab])

  useEffect(() => {
    const handleResize = () => {
      setIsMobileDevice(window.innerWidth < 768 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent))
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div className="min-h-dvh bg-slate-50 font-sans text-slate-900 flex flex-col">
      {/* GLOBAL VERCEL UNIFIED TOP HEADER */}
      <header ref={headerRef} className="sticky top-0 z-50 border-b border-line bg-gradient-to-r from-[#062447] via-[#073b70] to-[#044230] text-white shadow-md">
        <div className="blueprint absolute inset-0 pointer-events-none opacity-20" />
        <div className="relative mx-auto flex w-full max-w-[1700px] flex-col gap-3 px-3 py-3 sm:px-6 xl:flex-row xl:items-center xl:justify-between">
          {/* System Brand */}
          <div className="flex min-w-0 items-center gap-2.5">
            <img src="/sltmobitel-logo.webp" alt="SLTMOBITEL" className="h-8 w-auto shrink-0 rounded-md bg-white px-2 py-1 object-contain sm:h-10" />
            <div className="min-w-0">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                <strong className="min-w-0 break-words text-xs font-extrabold leading-snug tracking-tight sm:text-sm">SLTMOBITEL Quarters Management System</strong>
                <span className="hidden lg:inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-[#00a94f]/20 px-2 py-0.5 text-[10px] font-black text-[#5ce09b]">
                  <CheckCircle size={11} /> Vercel Hosted
                </span>
                {/* Auto Device Match Badge */}
                <span className={`hidden md:inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-black ${isMobileDevice ? 'bg-amber-400/20 text-amber-200 border-amber-300/40' : 'bg-blue-400/20 text-blue-200 border-blue-300/40'}`}>
                  {isMobileDevice ? <Smartphone size={11} /> : <Monitor size={11} />}
                  {isMobileDevice ? 'Mobile Device Matched' : 'Desktop Device Matched'}
                </span>
              </div>
              <span className="block text-[10px] font-medium text-blue-200 sm:text-[11px]">
                Official Staff Quarters Enterprise Platform · Sri Lanka Telecom PLC
              </span>
            </div>
          </div>

          {/* Tab View Switcher Navigation */}
          <nav aria-label="Portal section navigation" className="flex w-full max-w-full flex-wrap items-center gap-1 rounded-2xl border border-white/15 bg-white/10 p-1 backdrop-blur-md xl:w-auto xl:flex-nowrap">
            <button
              onClick={() => setActiveTab('docs')}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-extrabold transition-all cursor-pointer sm:px-3 ${
                activeTab === 'docs'
                  ? 'bg-white text-[#073b70] shadow-md scale-[1.02]'
                  : 'text-blue-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <BookOpen size={15} className={activeTab === 'docs' ? 'text-brand' : ''} />
              <span className="hidden md:inline">Documentation & Diagrams</span>
              <span className="md:hidden">Docs</span>
            </button>

            <button
              onClick={() => setActiveTab('pdf')}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-extrabold transition-all cursor-pointer sm:px-3 ${
                activeTab === 'pdf'
                  ? 'bg-white text-[#073b70] shadow-md scale-[1.02]'
                  : 'text-blue-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <FileText size={15} className={activeTab === 'pdf' ? 'text-brand' : ''} />
              <span className="hidden sm:inline">Google Drive PDF</span>
              <span className="sm:hidden">PDF</span>
            </button>

            <button
              onClick={() => setActiveTab('video')}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-extrabold transition-all cursor-pointer sm:px-3 ${
                activeTab === 'video'
                  ? 'bg-white text-[#073b70] shadow-md scale-[1.02]'
                  : 'text-blue-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Video size={15} className={activeTab === 'video' ? 'text-brand' : ''} />
              <span className="hidden sm:inline">Google Drive Video</span>
              <span className="sm:hidden">Video</span>
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              aria-label="Admin Portal"
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-extrabold transition-all cursor-pointer sm:px-3 ${
                activeTab === 'admin'
                  ? 'bg-[#0066b3] text-white shadow-md scale-[1.02] ring-1 ring-white/40'
                  : 'text-blue-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Building2 size={15} />
              <span className="hidden sm:inline">Admin Portal</span>
              <span className="sm:hidden">Admin</span>
            </button>

            <button
              onClick={() => setActiveTab('employee')}
              aria-label="Employee Portal"
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-extrabold transition-all cursor-pointer sm:px-3 ${
                activeTab === 'employee'
                  ? 'bg-[#00a94f] text-white shadow-md scale-[1.02] ring-1 ring-white/40'
                  : 'text-blue-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <UserRound size={15} />
              <span className="hidden sm:inline">Employee Portal</span>
              <span className="sm:hidden">Employee</span>
            </button>
          </nav>
        </div>
      </header>

      {/* ACTIVE VIEW CONTENT AREA */}
      <main className="flex-1">
        <Suspense fallback={<div role="status" className="mx-auto max-w-[1600px] p-4 text-sm font-semibold text-muted sm:p-7">Loading portal...</div>}>
        {activeTab === 'docs' && (
          <div className="mx-auto max-w-[1600px] p-4 sm:p-7">
            <SystemDocumentationHub />
          </div>
        )}

        {activeTab === 'pdf' && (
          <div className="mx-auto max-w-[1600px] p-4 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-line shadow-xs">
              <div>
                <h3 className="text-sm font-extrabold text-[#073b70]">Separate Portal Context Switch:</h3>
                <p className="text-xs text-muted font-medium">Toggle preview documents by target user role portal context.</p>
              </div>
              <div className="flex gap-2 text-xs font-bold">
                <button
                  onClick={() => setActiveTab('admin')}
                  className="px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50 text-brand hover:bg-blue-100 cursor-pointer"
                >
                  Go to Admin Portal →
                </button>
                <button
                  onClick={() => setActiveTab('employee')}
                  className="px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                >
                  Go to Employee Portal →
                </button>
              </div>
            </div>
            <GoogleDrivePdfViewer portalType="Both" />
          </div>
        )}

        {activeTab === 'video' && (
          <div className="mx-auto max-w-[1600px] p-4 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-line shadow-xs">
              <div>
                <h3 className="text-sm font-extrabold text-[#073b70]">Video System Manuals:</h3>
                <p className="text-xs text-muted font-medium">Watch embedded Google Drive videos with play/pause and fullscreen controls.</p>
              </div>
              <div className="flex gap-2 text-xs font-bold">
                <button
                  onClick={() => setActiveTab('admin')}
                  className="px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50 text-brand hover:bg-blue-100 cursor-pointer"
                >
                  Admin Video Guide →
                </button>
                <button
                  onClick={() => setActiveTab('employee')}
                  className="px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                >
                  Employee Video Guide →
                </button>
              </div>
            </div>
            <GoogleDriveVideoPlayer portalType="Both" />
          </div>
        )}

        {activeTab === 'admin' && (
          <div className="relative">
            <AdminApp />
          </div>
        )}

        {activeTab === 'employee' && (
          <div className="relative">
            <EmployeeApp />
          </div>
        )}
        </Suspense>
      </main>

      {/* FOOTER WITH SUPERVISOR & TEAM CREDITS */}
      <footer className="border-t border-line bg-white py-5 px-6 text-xs text-slate-600">
        <div className="mx-auto max-w-[1700px] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/sltmobitel-logo.webp" alt="SLTMOBITEL" className="h-7 w-auto object-contain opacity-90" />
            <div>
              <strong className="block text-xs font-black text-[#073b70]">Sri Lanka Telecom PLC © {new Date().getFullYear()}</strong>
              <span className="text-[11px] text-muted font-semibold">SLTMOBITEL Quarters Management System (QMS)</span>
            </div>
          </div>

          {/* Project Team & Supervision Badge */}
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-gradient-to-r from-blue-50/90 via-canvas to-emerald-50/80 p-2.5 px-4 border border-line shadow-2xs">
            <div className="flex items-center gap-2 border-r border-line/80 pr-3.5">
              <span className="grid size-7 place-items-center rounded-lg bg-[#073b70] text-white text-[10px] font-black shadow-2xs">
                SUP
              </span>
              <div>
                <span className="text-[10px] font-extrabold text-muted uppercase tracking-wider block">Project Supervisor</span>
                <strong className="text-xs font-black text-[#073b70]">Kalindu Lakshan</strong>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-xs">
              <span className="text-[10px] font-extrabold text-muted uppercase tracking-wider block">Team Members:</span>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 font-extrabold text-slate-800 border border-line shadow-2xs">
                  <span className="font-mono text-[10px] font-black text-brand bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">ID: 4195</span> Kaveesha Adithya
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 font-extrabold text-slate-800 border border-line shadow-2xs">
                  <span className="font-mono text-[10px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">ID: 4197</span> Raminthi Nevanja
                </span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
