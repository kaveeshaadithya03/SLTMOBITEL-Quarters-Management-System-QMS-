import React, { useEffect, useState } from 'react'
import { Building2, UserRound, BookOpen, FileText, Video, Sparkles, ShieldCheck, ExternalLink, Globe, CheckCircle, Smartphone, Monitor } from 'lucide-react'
import AdminApp from './admin/App'
import EmployeeApp from './employee/App'
import { GoogleDrivePdfViewer } from './components/GoogleDrivePdfViewer'
import { GoogleDriveVideoPlayer } from './components/GoogleDriveVideoPlayer'
import { SystemDocumentationHub } from './components/SystemDocumentationHub'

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
      <header className="sticky top-0 z-50 border-b border-line bg-gradient-to-r from-[#062447] via-[#073b70] to-[#044230] text-white shadow-md">
        <div className="blueprint absolute inset-0 pointer-events-none opacity-20" />
        <div className="relative mx-auto flex max-w-[1700px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* System Brand */}
          <div className="flex items-center gap-3">
            <img src="/slt-logo.png" alt="SLTMOBITEL" className="h-9 w-auto object-contain bg-white/90 p-1 rounded-lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-sm font-extrabold tracking-tight">SLTMOBITEL Quarters Management System</strong>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#00a94f]/20 px-2 py-0.5 text-[10px] font-black text-[#5ce09b] border border-emerald-400/30">
                  <CheckCircle size={11} /> Vercel Hosted
                </span>
                {/* Auto Device Match Badge */}
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black border ${isMobileDevice ? 'bg-amber-400/20 text-amber-200 border-amber-300/40' : 'bg-blue-400/20 text-blue-200 border-blue-300/40'}`}>
                  {isMobileDevice ? <Smartphone size={11} /> : <Monitor size={11} />}
                  {isMobileDevice ? 'Mobile Device Matched' : 'Desktop Device Matched'}
                </span>
              </div>
              <span className="text-[11px] text-blue-200 font-medium block">
                Official Staff Quarters Enterprise Platform · Sri Lanka Telecom PLC
              </span>
            </div>
          </div>

          {/* Tab View Switcher Navigation */}
          <nav aria-label="Portal section navigation" className="flex flex-wrap items-center gap-1 rounded-2xl bg-white/10 p-1 backdrop-blur-md border border-white/15">
            <button
              onClick={() => setActiveTab('docs')}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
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
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'pdf'
                  ? 'bg-white text-[#073b70] shadow-md scale-[1.02]'
                  : 'text-blue-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <FileText size={15} className={activeTab === 'pdf' ? 'text-brand' : ''} />
              <span>Google Drive PDF</span>
            </button>

            <button
              onClick={() => setActiveTab('video')}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'video'
                  ? 'bg-white text-[#073b70] shadow-md scale-[1.02]'
                  : 'text-blue-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Video size={15} className={activeTab === 'video' ? 'text-brand' : ''} />
              <span>Google Drive Video</span>
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-[#0066b3] text-white shadow-md scale-[1.02] ring-1 ring-white/40'
                  : 'text-blue-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Building2 size={15} />
              <span>Admin Portal</span>
            </button>

            <button
              onClick={() => setActiveTab('employee')}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'employee'
                  ? 'bg-[#00a94f] text-white shadow-md scale-[1.02] ring-1 ring-white/40'
                  : 'text-blue-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <UserRound size={15} />
              <span>Employee Portal</span>
            </button>
          </nav>
        </div>
      </header>

      {/* ACTIVE VIEW CONTENT AREA */}
      <main className="flex-1">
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
      </main>

      {/* FOOTER WITH SUPERVISOR & TEAM CREDITS */}
      <footer className="border-t border-line bg-white py-5 px-6 text-xs text-slate-600">
        <div className="mx-auto max-w-[1700px] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/slt-logo.png" alt="SLTMOBITEL" className="h-7 w-auto object-contain opacity-90" />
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
