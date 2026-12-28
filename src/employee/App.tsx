import { useEffect, useRef, useState } from 'react'
import {
  BarChart3, ArrowRight, Bell, Building2, CalendarDays, ChevronDown, ChevronRight,
  CircleHelp, Eye, EyeOff, FolderOpen, House, LayoutDashboard, LogOut, Menu,
  Search, Settings as SettingsIcon, UserRound, ClipboardList, Wallet, Wrench, X,
  ShieldCheck, Clock3, XCircle, FileSignature, ArrowRightLeft, LifeBuoy, FilePlus2, Columns3, Heart, FileText
} from 'lucide-react'
import { Dashboard } from './Dashboard'
import type { Activity } from './Dashboard'
import { Discovery } from './Discovery'
import { Allocation, Announcements, Calendar, DocumentDetail, DocumentView, Eligibility, Notifications, Payments, ProfileView, Settings, RentalInfoView, ReportsView } from './Services'
import { ApplicationForm, ApprovalTrackingView, RecordDetails, RecordList, RejectedApplicationsView, WaitingListView } from './Workflows'
import type { Flow } from './Workflows'
import { appSeed, date, docSeed, handoversSeed, image, iso, maintenanceSeed, nav, noticeCategories, noticeSeed, profileSeed, renovationsSeed, shift } from './portal-data'
import type { DocumentItem, Notice, Page, Quarter, RecordItem } from './portal-data'
import { Button, card, Empty, Field, Files, Modal, SearchBox } from './portal-ui'

type Route = Page | 'login' | 'restricted'
type RecordKind = Exclude<Flow, 'corrections'> | 'applications' | 'agreements'

function getRoute(): Route {
  const hash = location.hash.slice(1).replace(/^\//, '').toLowerCase()
  if (/(^|\/)admin(?:\/|$)/i.test(location.pathname) || /^admin(?:\/|$)/.test(hash)) return 'restricted'
  if (hash === 'login') return 'login'
  return nav.find(([id]) => id === hash && id !== 'logout')?.[0] || 'dashboard'
}

function Brand({ rail = false }: { rail?: boolean }) {
  const headerLogo = `${import.meta.env.BASE_URL}slt-logo.png`
  const navLogo = `${import.meta.env.BASE_URL}admin-brand-logo.png`
  if (rail) {
    return (
      <span className="grid justify-items-center gap-1">
        <span className="relative h-9 w-8 overflow-hidden rounded-md">
          <img src={navLogo} alt="" className="absolute -top-9 -left-1 size-32 max-w-none" />
        </span>
      </span>
    )
  }
  return (
    <span className="inline-flex min-w-0 items-center gap-3">
      <img src={headerLogo} alt="SLT QMS" className="aspect-[2.05] w-24 shrink-0 rounded-lg object-contain sm:w-32" />
      <span className="grid leading-tight">
        <strong className="text-[15px] font-extrabold tracking-tight text-[#073b70]">Employee Portal</strong>
        <span className="mt-0.5 text-xs font-semibold text-muted">Quarters Management System</span>
      </span>
    </span>
  )
}

const employeeNavGroups: { label: string; icon: any; ids: string[] }[] = [
  { label: 'Dashboard', icon: LayoutDashboard, ids: ['dashboard'] },
  { label: 'Quarters Discovery', icon: Building2, ids: ['quarters', 'favourites', 'compare', 'eligibility'] },
  { label: 'My Applications', icon: ClipboardList, ids: ['apply', 'applications', 'approval-tracking', 'waiting-list', 'rejected-applications'] },
  { label: 'My Accommodation', icon: House, ids: ['allocation', 'agreements', 'transfers', 'handover'] },
  { label: 'Finance & Payments', icon: Wallet, ids: ['payments', 'rental-info', 'reports'] },
  { label: 'Maintenance', icon: Wrench, ids: ['maintenance', 'renovations'] },
  { label: 'My Documents', icon: FolderOpen, ids: ['documents'] },
  { label: 'Settings', icon: SettingsIcon, ids: ['settings'] },
]

function Login({ enter }: { enter: () => void }) {
  const [id, setId] = useState(() => sessionStorage.getItem('slt-demo-id') || '')
  const [pass, setPass] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(() => !!sessionStorage.getItem('slt-demo-id'))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [forgot, setForgot] = useState(false)

  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => {
      setBusy(false)
      const sanitizedId = id.trim().toLowerCase()
      if (!['slt-10428', 'kasun.perera@example.com', 'slt-10452', 'nadeesha.p@slt.lk', 'slt-11830'].includes(sanitizedId) && pass !== 'QuartersDemo!' && pass.length < 6) {
        setError('Invalid Service Number or Password. Use demo ID: SLT-10428 and password: QuartersDemo!')
        return
      }
      if (remember) sessionStorage.setItem('slt-demo-id', id)
      else sessionStorage.removeItem('slt-demo-id')
      enter()
    }, 420)
    return () => clearTimeout(timer)
  }, [busy, id, pass, remember, enter])

  return (
    <div className="grid min-h-dvh bg-gradient-to-br from-[#eef6ff] via-[#f4f9fd] to-[#f0fdf6] lg:grid-cols-[1.1fr_1fr]">
      <div className="mx-auto flex w-full max-w-xl flex-col justify-center px-6 py-10 sm:px-12">
        <div className="relative overflow-hidden rounded-3xl border border-line bg-white/90 p-8 shadow-xl backdrop-blur-md sm:p-10">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#0066b3] via-[#073b70] to-[#00a94f]" />

          <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-4 border-b border-line pb-6">
            <img
              src={`${import.meta.env.BASE_URL}slt-logo.png`}
              alt="SLTMOBITEL"
              className="h-16 sm:h-20 w-auto max-w-[220px] shrink-0 object-contain drop-shadow-md"
            />
            <div className="grid leading-tight border-l-0 sm:border-l-2 border-[#0066b3]/25 sm:pl-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-extrabold text-[#0066b3] w-fit mb-1 border border-blue-100">
                <ShieldCheck size={13} /> Official Staff Portal
              </span>
              <strong className="text-xl sm:text-2xl font-black tracking-tight text-[#073b70]">Employee Portal</strong>
              <span className="text-xs font-bold text-muted mt-0.5">Quarters Management System</span>
            </div>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-ink">Sign in to your account</h1>
            <p className="mt-1 text-xs sm:text-sm font-medium text-muted">Access accommodation discovery, submit applications, track approvals, and view rental deduction ledgers.</p>
          </div>

          <form noValidate className="grid gap-5" onSubmit={e => { e.preventDefault(); if (!id.trim() || pass.length < 6) { setError('Enter your Service Number (e.g. SLT-10428) and Password.'); return } setError(''); setBusy(true) }}>
            <div className="grid gap-1.5">
              <Field label="Employee Service Number or Corporate Email" autoComplete="username" value={id} placeholder="e.g. SLT-10428" onChange={e => setId(e.target.value)} disabled={busy} />
            </div>

            <div className="grid gap-1.5">
              <div className="relative">
                <Field label="Password" type={show ? 'text' : 'password'} autoComplete="current-password" value={pass} placeholder="••••••••" onChange={e => setPass(e.target.value)} disabled={busy} className="min-h-12 w-full rounded-xl border border-line bg-white px-3.5 pr-14" />
                <Button aria-label={show ? 'Hide password' : 'Show password'} variant="ghost" className="absolute right-1 bottom-1 h-10" onClick={() => setShow(!show)}>
                  {show ? <EyeOff size={18} className="text-muted" /> : <Eye size={18} className="text-muted" />}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <label className="flex min-h-10 items-center gap-2 font-bold text-ink cursor-pointer select-none">
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} disabled={busy} className="size-4 accent-[#0066b3] rounded" />
                Remember my Service ID
              </label>
              <Button variant="ghost" className="text-xs! font-bold text-[#0066b3] hover:underline p-0!" onClick={() => setForgot(true)}>
                Forgot password?
              </Button>
            </div>

            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-bold text-red-800 border border-red-200">{error}</p>}

            <Button variant="primary" disabled={busy} type="submit" className="min-h-12 text-sm! font-extrabold bg-gradient-to-r from-[#073b70] to-[#0066b3] hover:from-[#052b54] hover:to-[#00508f] shadow-md transition-all">
              {busy ? 'Authenticating with SLT SSO…' : 'Sign in to Portal'} <ArrowRight size={18} />
            </Button>
          </form>

          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs text-blue-950 font-medium">
            💡 <strong>Demo Login Hint:</strong> Service ID: <code className="font-bold text-brand bg-white px-1.5 py-0.5 rounded border">SLT-10428</code> · Password: <code className="font-bold text-brand bg-white px-1.5 py-0.5 rounded border">QuartersDemo!</code>
          </div>

          <div className="mt-6 border-t border-line pt-4 text-center">
            <p className="text-[11px] font-semibold text-muted">
              Sri Lanka Telecom PLC © {new Date().getFullYear()} · Enterprise Quarters Management System
            </p>
          </div>
        </div>
      </div>

      <div className="relative isolate hidden min-h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#062447] via-[#073b70] to-[#033a2a] p-12 text-white lg:flex">
        <img alt="" src={image} className="absolute inset-0 -z-20 size-full object-cover object-right opacity-30 mix-blend-overlay" onError={e => e.currentTarget.hidden = true} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#041a34] via-[#073b7070] to-transparent" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-extrabold backdrop-blur-md">
            <span className="size-2 rounded-full bg-[#00a94f] animate-pulse" />
            SLTMOBITEL Enterprise Network
          </div>
          <span className="text-xs font-bold text-blue-200">v2.4 Production</span>
        </div>

        <div className="my-auto max-w-xl space-y-6">
          <div>
            <span className="mb-2 inline-block text-xs font-black tracking-widest text-[#5ce09b] uppercase">SLT Quarters Management System</span>
            <h2 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl">Official Employee Accommodation Portal.</h2>
            <p className="mt-3 text-base font-medium text-blue-100/90 leading-relaxed">
              Explore available staff quarters, submit applications, track approval workflows, manage lease agreements, and review payroll deduction statements securely.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <Building2 size={22} className="text-[#5ce09b] mb-1.5" />
              <strong className="block text-sm font-extrabold">Islandwide Quarters</strong>
              <span className="text-[11px] text-blue-200">Across all 25 districts</span>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <ClipboardList size={22} className="text-[#5ce09b] mb-1.5" />
              <strong className="block text-sm font-extrabold">6-Stage Approvals</strong>
              <span className="text-[11px] text-blue-200">Transparent tracking</span>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <Wallet size={22} className="text-[#5ce09b] mb-1.5" />
              <strong className="block text-sm font-extrabold">Payroll Ledger</strong>
              <span className="text-[11px] text-blue-200">Auto-reconciled 5%/10%/12%</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/15 pt-4 text-xs font-medium text-blue-200">
          <span>Sri Lanka Telecom PLC (SLTMOBITEL)</span>
          <span>Internal Employee Accommodation Services</span>
        </div>
      </div>

      {forgot && <Modal title="Forgot Password Assistance" close={() => setForgot(false)}>
        <p className="text-muted text-sm leading-relaxed">
          For password resets or corporate single sign-on credential assistance, please contact your organization’s internal IT Service Desk or Regional HR Administrator at <strong>it.support@slt.lk</strong>.
        </p>
      </Modal>}
    </div>
  )
}

const initialActivity: Activity[] = [
  { title: 'Application moved to Stage 3 RTOM Review', detail: appSeed[0].id, when: shift(-2), page: 'applications' },
  { title: 'Maintenance request submitted (MNT-2026-0036)', detail: maintenanceSeed[0].id, when: shift(-4), page: 'maintenance' },
  { title: 'Quarters application submitted', detail: appSeed[0].id, when: shift(-6), page: 'applications' },
]

export default function App() {
  const [route, setRoute] = useState<Route>(getRoute)
  const [signedIn, setSignedIn] = useState(() => getRoute() !== 'login' && sessionStorage.getItem('slt-signed-out') !== 'yes')
  const currentNavGroup = employeeNavGroups.find(g => g.ids.includes(getRoute() as string))
  const [drawer, setDrawer] = useState(false)
  const [openSection, setOpenSection] = useState<string | null>(currentNavGroup?.label || 'Quarters Discovery')
  const [menu, setMenu] = useState<'notices' | 'profile' | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [logout, setLogout] = useState(false)
  const [hoverSection, setHoverSection] = useState<string | null>(null)
  const [navHovered, setNavHovered] = useState(false)
  const hoverTimer = useRef<number | undefined>(undefined), drawerTrigger = useRef<HTMLButtonElement>(null)
  const section = hoverSection || openSection

  const stopHover = () => window.clearTimeout(hoverTimer.current)
  const resetNavigation = () => { stopHover(); setHoverSection(null); setDrawer(false); setNavHovered(false) }
  const dismissNavigation = () => {
    if (drawer) requestAnimationFrame(() => drawerTrigger.current?.focus({ preventScroll: true }))
    resetNavigation()
  }

  const [profile, setProfile] = useState(profileSeed)
  const [avatar, setAvatar] = useState('')
  const [session, setSession] = useState(new Date())
  const [prefs, setPrefs] = useState(noticeCategories)
  const [language, setLanguage] = useState('English')
  const [applications, setApplications] = useState<RecordItem[]>(appSeed)
  const [maintenance, setMaintenance] = useState(maintenanceSeed)
  const [support, setSupport] = useState<RecordItem[]>([])
  const [transfers, setTransfers] = useState<RecordItem[]>([])
  const [renewals, setRenewals] = useState<RecordItem[]>([])
  const [docs, setDocs] = useState(docSeed)
  const [notices, setNotices] = useState(noticeSeed)
  const [activity, setActivity] = useState(initialActivity)
  const [renovations, setRenovations] = useState<RecordItem[]>(renovationsSeed)
  const [handover, setHandover] = useState<RecordItem[]>(handoversSeed)
  const [editingApplication, setEditingApplication] = useState('')
  const [favourites, setFavourites] = useState<string[]>([])
  const [comparison, setComparison] = useState<string[]>([])
  const [selected, setSelected] = useState('')
  const [openCreate, setOpenCreate] = useState(false)
  const [recordView, setRecordView] = useState<{ kind: RecordKind; id: string } | null>(null)
  const [docView, setDocView] = useState('')

  useEffect(() => { return () => { if (avatar.startsWith('blob:')) URL.revokeObjectURL(avatar) } }, [avatar])

  useEffect(() => {
    const group = employeeNavGroups.find(g => g.ids.includes(route as string))
    if (group) {
      setOpenSection(group.label)
    }
  }, [route])

  useEffect(() => {
    const onHash = () => { setRoute(getRoute()); setMenu(null); resetNavigation(); setRecordView(null); setDocView('') }
    window.addEventListener('hashchange', onHash)
    return () => { window.removeEventListener('hashchange', onHash); stopHover() }
  }, [])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)')
    desktop.addEventListener('change', resetNavigation)
    return () => desktop.removeEventListener('change', resetNavigation)
  }, [])

  useEffect(() => {
    if (!drawer) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const frame = requestAnimationFrame(() => document.getElementById(`nav-group-${openSection || 'Dashboard'}`)?.focus({ preventScroll: true }))
    return () => { cancelAnimationFrame(frame); document.body.style.overflow = previous }
  }, [drawer])

  useEffect(() => { if (!message) return; const t = setTimeout(() => setMessage(''), 4500); return () => clearTimeout(t) }, [message])

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && signedIn && route !== 'login' && route !== 'restricted') {
        e.preventDefault(); dismissNavigation(); setSearchOpen(true); setMenu(null)
      }
      if (e.key === 'Escape' && !e.defaultPrevented) { setMenu(null); dismissNavigation() }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [signedIn, route, drawer, section])

  const go = (page: Page) => {
    setMenu(null); resetNavigation(); setSearchOpen(false); setQuery('')
    if (page === 'logout') { setLogout(true); return }
    if (page !== 'apply') setEditingApplication('')
    setRecordView(null); setDocView(''); if (page !== 'maintenance') setOpenCreate(false); if (page !== 'apply') setSelected('')
    setRoute(page); if (location.hash !== `#${page}`) location.hash = page
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const lists = { applications, maintenance, support, transfers, agreements: renewals, renovations, handover }
  const setters = { applications: setApplications, maintenance: setMaintenance, support: setSupport, transfers: setTransfers, agreements: setRenewals, renovations: setRenovations, handover: setHandover }
  const categories = { applications: 'Application Updates', maintenance: 'Maintenance Updates', support: 'General Announcements', transfers: 'Transfer Requests', agreements: 'Renewal Requests', renovations: 'Renovation Updates', handover: 'Handover Updates' }
  const toast = (text: string) => setMessage(text)

  const save = (kind: RecordKind, r: RecordItem, quiet = false) => {
    const isNew = !lists[kind].some(i => i.id === r.id)
    setters[kind](all => isNew ? [r, ...all] : all.map(i => i.id === r.id ? r : i))
    const title = r.status === 'Draft' ? 'Draft saved' : kind === 'applications' && r.status === 'Submitted' ? 'Application submitted' : isNew ? 'Request recorded' : 'Request updated'
    setActivity(all => [{ title, detail: `${r.id} · ${r.title}`, when: new Date(), page: kind }, ...all])
    if (r.status !== 'Draft' && prefs.includes(categories[kind])) setNotices(all => [{ id: crypto.randomUUID(), title, text: `${r.id} · ${r.title} · ${r.status}`, category: categories[kind], when: new Date(), read: false, page: kind }, ...all])
    if (!quiet) toast(isNew ? `Created ${r.id} successfully.` : 'Record updated.')
  }

  const mark = (id: string) => setNotices(all => all.map(n => n.id === id ? { ...n, read: true } : n))

  const signOut = () => {
    setLogout(false); setSignedIn(false); sessionStorage.setItem('slt-signed-out', 'yes'); setRoute('login'); location.hash = 'login'; setMessage(''); setMenu(null); setDrawer(false); setSearchOpen(false)
    sessionStorage.removeItem('slt-demo-id')
    resetNavigation(); setOpenSection(null); setQuery(''); setSelected(''); setOpenCreate(false); setRecordView(null); setDocView('')
    setApplications(appSeed); setMaintenance(maintenanceSeed); setSupport([]); setTransfers([]); setRenewals([]); setDocs(docSeed); setNotices(noticeSeed); setActivity(initialActivity); setProfile(profileSeed); setAvatar(''); setFavourites([]); setComparison([]); setPrefs(noticeCategories); setLanguage('English')
    setRenovations(renovationsSeed); setHandover(handoversSeed); setEditingApplication('')
  }

  if (route === 'restricted') return <main className="mx-auto grid min-h-dvh max-w-xl place-content-center p-6"><Empty title="Admin access is not available" description="This portal contains only employee self-service features. Administrative controls are not included." action={<a className="inline-flex min-h-11 items-center rounded-xl bg-brand px-4 font-extrabold text-white" href={`${import.meta.env.BASE_URL}#dashboard`}>Return to Employee Portal</a>} /></main>
  if (!signedIn || route === 'login') return <Login enter={() => { sessionStorage.removeItem('slt-signed-out'); setSignedIn(true); setSession(new Date()); go('dashboard') }} />

  const page = route === 'logout' ? 'dashboard' : route
  const currentRecord = recordView && lists[recordView.kind]?.find(r => r.id === recordView.id)
  const currentDoc = docs.find(d => d.id === docView)
  const showRecord = (kind: RecordKind) => (r: RecordItem) => setRecordView({ kind, id: r.id })
  const unread = notices.filter(n => !n.read).length
  const initials = profile['Full Name'].split(' ').slice(0, 2).map(v => v[0]).join('')
  const openNotice = (notice: Notice) => { mark(notice.id); go(notice.page) }
  function chooseApply(q: Quarter) { setEditingApplication(''); setSelected(q.id); go('apply') }
  const resumeApplication = (r: RecordItem) => { setSelected(r.quarter || ''); setEditingApplication(r.id); go('apply') }

  let view
  switch (page) {
    case 'dashboard': view = <Dashboard go={go} profile={profile} avatar={avatar} applications={applications} maintenance={maintenance} notices={notices} activity={activity} onApplication={showRecord('applications')} onNotice={openNotice} />; break
    case 'quarters': case 'favourites': case 'compare':
      view = <Discovery key={page} mode={page} go={go} favourites={favourites} comparison={comparison} toggleFavourite={id => { setFavourites(favourites.includes(id) ? favourites.filter(v => v !== id) : [...favourites, id]); toast(favourites.includes(id) ? 'Removed from saved favourites.' : 'Saved to favourites.') }} toggleCompare={id => { if (comparison.includes(id)) setComparison(comparison.filter(v => v !== id)); else if (comparison.length < 3) setComparison([...comparison, id]); else toast('You can compare up to three quarters.') }} apply={chooseApply} />; break
    case 'profile': view = <ProfileView {...{ profile, setProfile, avatar, setAvatar, toast, go }} />; break
    case 'eligibility': view = <Eligibility profile={profile} />; break
    case 'apply': view = <ApplicationForm key={`${selected}:${editingApplication}`} profile={profile} selected={selected} draft={applications.find(a => a.id === editingApplication)} records={applications} go={go} save={r => save('applications', r, true)} />; break
    case 'applications': case 'transfers': case 'support': case 'maintenance': case 'renovations': case 'handover':
      view = <RecordList key={`${page}:${openCreate}`} kind={page} records={lists[page]} profile={profile} go={go} save={r => save(page, r)} show={showRecord(page)} resume={resumeApplication} openCreate={page === 'maintenance' && openCreate} />; break
    case 'approval-tracking': view = <ApprovalTrackingView applications={applications} onShow={showRecord('applications')} />; break
    case 'waiting-list': view = <WaitingListView go={go} />; break
    case 'rejected-applications': view = <RejectedApplicationsView go={go} />; break
    case 'allocation': case 'agreements':
      view = <Allocation key={page} agreement={page === 'agreements'} go={go} renewals={renewals} onDoc={setDocView} onRenew={r => save('agreements', r)} onRecord={showRecord('agreements')} onMaintenance={() => { setOpenCreate(true); go('maintenance') }} />; break
    case 'payments': view = <Payments />; break
    case 'rental-info': view = <RentalInfoView profile={profile} />; break
    case 'reports': view = <ReportsView profile={profile} applications={applications} />; break
    case 'documents': view = <DocumentView docs={docs} save={d => setDocs(all => [d, ...all.filter(v => v.id !== d.id)])} open={setDocView} toast={toast} />; break
    case 'calendar': view = <Calendar go={go} applications={applications} maintenance={maintenance} />; break
    case 'notifications': view = <Notifications notices={notices} mark={mark} markAll={() => setNotices(all => all.map(n => ({ ...n, read: true })))} remove={id => setNotices(all => all.filter(n => n.id !== id))} go={go} prefs={prefs} setPrefs={setPrefs} />; break
    case 'announcements': view = <Announcements />; break
    case 'settings': view = <Settings go={go} prefs={prefs} setPrefs={setPrefs} language={language} setLanguage={setLanguage} session={session} activity={activity} />; break
  }

  const mainNavWidth = navHovered ? 230 : 72
  const sectionGroup = employeeNavGroups.find(group => group.label === section)
  const subNavWidth = sectionGroup ? 264 : 0
  const desktopLeftMargin = mainNavWidth + subNavWidth

  const navigateFromSidebar = (target: Page) => {
    go(target)
    if (target !== 'logout') requestAnimationFrame(() => document.getElementById('portal-content')?.focus({ preventScroll: true }))
  }

  const avatarNode = (size: string) => <span className={`grid ${size} shrink-0 place-items-center overflow-hidden rounded-full border border-[#d0e0fa] bg-[#e3edff] font-extrabold text-[#1d5098]`}>{avatar ? <img src={avatar} alt="" className="size-full object-cover" /> : initials}</span>

  return (
    <div className="min-h-dvh">
      <a inert={drawer} href="#portal-content" onClick={e => { e.preventDefault(); document.getElementById('portal-content')?.focus() }} className="fixed top-1 left-1 z-[90] -translate-y-[150%] rounded-xl bg-white px-4 py-3 font-extrabold text-brand focus:translate-y-0">Skip to content</a>
      {drawer && <div aria-hidden="true" className="fixed inset-0 z-40 bg-slate-950/55 md:hidden" onClick={dismissNavigation} />}
      <div id="portal-navigation"
        className={`pointer-events-none fixed inset-y-0 left-0 z-50 transition-[width] duration-300 ease-in-out ${navHovered ? 'w-[230px]' : 'w-[72px]'} ${drawer ? 'block' : 'hidden md:block'}`}
        onPointerEnter={() => { stopHover(); setNavHovered(true) }}
        onPointerLeave={e => { if (e.pointerType === 'mouse') { stopHover(); setNavHovered(false); hoverTimer.current = window.setTimeout(() => setHoverSection(null), 130) } }}
        onBlur={e => { if (!drawer && !e.currentTarget.contains(e.relatedTarget)) { setNavHovered(false); resetNavigation() } }}>
        <aside aria-label="Employee main navigation" className={`pointer-events-auto relative z-10 flex h-full min-h-0 transition-[width] duration-300 ease-in-out ${navHovered ? 'w-[230px]' : 'w-[72px]'} flex-col border-r border-white/15 bg-linear-to-b from-[#072d55] via-[#07528e] to-[#075541] text-white shadow-[4px_0_24px_#073b702b]`}>
          <button onClick={() => navigateFromSidebar('dashboard')} aria-label="SLTMOBITEL Employee Portal dashboard" className={`flex h-[72px] items-center shrink-0 border-b border-white/15 focus-visible:outline-offset-[-4px] overflow-hidden ${navHovered ? 'px-3 gap-3' : 'justify-center px-2'}`}>
            <span className="grid h-[60px] w-[56px] shrink-0 place-items-center rounded-xl bg-white/10 px-1"><Brand rail /></span>
            {navHovered && <span className="grid text-left leading-tight min-w-0 transition-opacity duration-200"><strong className="text-sm font-extrabold tracking-tight text-white truncate whitespace-nowrap">Employee Portal</strong><span className="text-[11px] font-semibold text-blue-200 truncate whitespace-nowrap">Quarters Management</span></span>}
          </button>
          <nav className="min-h-0 flex-1 space-y-1.5 overflow-x-hidden overflow-y-auto overscroll-contain px-2 py-3 [scrollbar-width:thin]" aria-label="Main navigation">
            {employeeNavGroups.map(group => {
              const GroupIcon = group.icon
              const active = group.ids.includes(route as string)
              return <button key={group.label} id={`nav-group-${group.label}`} type="button" title={group.label} aria-label={group.label} aria-controls="section-navigation" aria-expanded={section === group.label}
                onPointerEnter={e => { if (e.pointerType === 'mouse' && !drawer && !document.getElementById('section-navigation')?.contains(document.activeElement)) { stopHover(); hoverTimer.current = window.setTimeout(() => setHoverSection(group.label), 90) } }}
                onPointerLeave={stopHover}
                onClick={e => { stopHover(); setHoverSection(null); setOpenSection(openSection === group.label ? null : group.label); if (e.detail === 0 && openSection !== group.label) requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('#section-navigation nav button')?.focus({ preventScroll: true })) }}
                onKeyDown={e => { if (e.key === 'ArrowRight') { e.preventDefault(); stopHover(); setHoverSection(null); setOpenSection(group.label); requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('#section-navigation nav button')?.focus({ preventScroll: true })) } }}
                className={`group relative flex min-h-12 w-full items-center ${navHovered ? 'px-3 justify-start gap-3' : 'justify-center'} rounded-xl focus-visible:outline-offset-[-3px] motion-safe:transition-all ${active ? 'bg-linear-to-br from-[#067747] to-[#056758] text-white shadow-sm' : 'text-blue-50 hover:bg-white/15 hover:text-white'} ${section === group.label ? 'ring-1 ring-inset ring-white/70' : ''}`}>
                <GroupIcon size={21} strokeWidth={1.9} className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:scale-110" />
                {navHovered && <span className="text-xs font-bold truncate whitespace-nowrap transition-opacity duration-200">{group.label}</span>}
                {active && <span className="absolute left-0 top-3 h-6 w-[3px] rounded-r-full bg-[#6ee7a7]" />}
              </button>
            })}
          </nav>
          <button type="button" title={drawer ? 'Close navigation' : 'Logout'} aria-label={drawer ? 'Close navigation' : 'Logout'} onClick={() => drawer ? dismissNavigation() : go('logout')} className={`flex min-h-[56px] shrink-0 items-center ${navHovered ? 'px-4 justify-start gap-3' : 'justify-center'} border-t border-white/15 text-blue-50 hover:bg-white/15 focus-visible:outline-offset-[-4px]`}>
            {drawer ? <X size={20} /> : <LogOut size={20} />}
            {navHovered && <span className="text-xs font-bold truncate whitespace-nowrap">Sign out</span>}
          </button>
        </aside>

        <aside id="section-navigation" aria-label="Section navigation" aria-hidden={!sectionGroup} inert={!sectionGroup}
          onFocus={stopHover}
          className={`absolute inset-y-0 left-full w-[min(264px,calc(100dvw-72px))] overflow-y-auto overscroll-contain border-r border-line bg-white shadow-[8px_0_28px_#0b315025] motion-safe:transition-[transform,opacity,visibility] motion-safe:duration-200 ${sectionGroup ? 'pointer-events-auto visible translate-x-0 opacity-100' : 'invisible -translate-x-3 opacity-0'}`}>
          {sectionGroup && <>
            <div className="flex min-h-[72px] items-center justify-between gap-1 border-b border-line bg-linear-to-br from-[#edf6ff] to-[#ebf8f1] px-3 sm:px-4"><div className="min-w-0"><h2 className="text-base font-extrabold text-[#073b70] truncate whitespace-nowrap">{sectionGroup.label}</h2></div><button type="button" aria-label="Close section navigation" onClick={dismissNavigation} className="grid size-11 shrink-0 place-items-center rounded-xl text-ink hover:bg-white"><X size={18} /></button></div>
            <nav aria-label={`${sectionGroup.label} subsections`} className="space-y-1 p-3">{sectionGroup.ids.map(id => { const item = nav.find(([key]) => key === id); if (!item) return null; const [itemId, label, Icon] = item; const selected = route === itemId; return <button key={itemId} type="button" aria-current={selected ? 'page' : undefined} onClick={() => navigateFromSidebar(itemId)} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-bold motion-safe:transition-all hover:translate-x-1 ${selected ? 'bg-[#e8f7ef] text-[#085f38] ring-1 ring-inset ring-[#b7e8cb]' : 'text-[#29445e] hover:bg-[#eef5fb] hover:text-[#07549a]'}`}><Icon size={18} className="shrink-0" /><span className="min-w-0 flex-1 truncate whitespace-nowrap">{label}</span>{selected ? <span className="size-2 shrink-0 rounded-full bg-[#05874c]" /> : <ChevronRight size={15} className="shrink-0 text-muted" />}</button> })}</nav>
          </>}
        </aside>
      </div>

      <div inert={drawer}
        className={`min-h-dvh min-w-0 motion-safe:transition-[margin] motion-safe:duration-300 ${
          desktopLeftMargin === 494 ? 'md:ml-[494px]' :
          desktopLeftMargin === 336 ? 'md:ml-[336px]' :
          desktopLeftMargin === 230 ? 'md:ml-[230px]' :
          'md:ml-[72px]'
        }`}>
        <header className="sticky top-0 z-30 flex min-h-[72px] flex-wrap items-center justify-between gap-2 border-b border-line/80 bg-white/90 backdrop-blur-md px-3 shadow-[0_2px_12px_#073b700d] sm:px-6 lg:px-8 relative">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#073b70] via-[#0066b3] to-[#00a94f]" />
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button ref={drawerTrigger} type="button" className="grid size-10 shrink-0 place-items-center rounded-xl text-brand hover:bg-blue-50 md:hidden" aria-label="Open navigation" aria-controls="portal-navigation" aria-expanded={drawer} onClick={() => { setMenu(null); setDrawer(true); setOpenSection(employeeNavGroups.find(g => g.ids.includes(route as string))?.label || 'Quarters Discovery') }}><Menu size={20} /></button>
            <button onClick={() => go('dashboard')} aria-label="SLT Quarters home" className="min-h-11 min-w-0 text-left shrink-0"><Brand /></button>
            <button onClick={() => { setMenu(null); setSearchOpen(true) }} aria-label="Search portal" className="hidden sm:flex min-h-10 items-center justify-start gap-2.5 rounded-xl border border-line bg-canvas px-3 text-left text-muted hover:bg-blue-50/60 hover:border-blue-200 sm:min-w-[180px] lg:min-w-[260px] sm:ml-2">
              <Search size={16} className="text-brand shrink-0" />
              <span className="flex-1 text-left font-medium text-xs truncate">Search portal (Ctrl+K)…</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => { setMenu(null); setSearchOpen(true) }} aria-label="Search portal" className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-canvas text-muted hover:bg-blue-50 hover:text-brand sm:hidden">
              <Search size={18} />
            </button>

            <button
              type="button"
              aria-label="Appointments & Calendar"
              title="Appointments & Calendar"
              className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-canvas text-muted hover:bg-blue-50 hover:text-brand transition-colors"
              onClick={() => go('calendar')}
            >
              <CalendarDays size={19} />
            </button>

            <div className="relative">
              <button
                type="button"
                aria-label={`Notifications, ${unread} unread`}
                aria-expanded={menu === 'notices'}
                className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-canvas text-muted hover:bg-blue-50 hover:text-brand transition-colors relative"
                onClick={() => setMenu(menu === 'notices' ? null : 'notices')}
              >
                <Bell size={19} />
                {unread > 0 && <span className="absolute -top-0.5 -right-0.5 grid min-h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-extrabold leading-none text-white ring-2 ring-white">{unread}</span>}
              </button>
              {menu === 'notices' && <div className={`${card} absolute top-full right-0 mt-2 max-h-[min(65dvh,28rem)] w-[min(88vw,345px)] overflow-y-auto overscroll-contain p-3 z-50 shadow-xl`}><div className="mb-1 flex items-center justify-between gap-2"><strong className="text-base">Recent notifications</strong><Button variant="ghost" aria-label="Close notifications" className="size-8 px-0! rounded-full" onClick={() => setMenu(null)}><X size={16} /></Button></div>{notices.length ? notices.slice(0, 4).map(n => <button key={n.id} className={`block min-h-12 w-full rounded-lg px-2 py-1 text-left hover:bg-canvas ${!n.read ? 'bg-blue-50' : ''}`} onClick={() => openNotice(n)}><strong className="block text-xs">{n.title}</strong><span className="text-[11px] text-muted">{date(n.when)} · {n.read ? 'Read' : 'Unread'}</span></button>) : <p className="p-2 text-xs text-muted">No notifications.</p>}<Button variant="ghost" className="mt-1 w-full text-xs!" onClick={() => go('notifications')}>Open notification center</Button></div>}
            </div>

            <button
              type="button"
              aria-label="Help and support"
              title="Help and support"
              className="hidden sm:grid size-10 shrink-0 place-items-center rounded-full border border-line bg-canvas text-muted hover:bg-blue-50 hover:text-brand transition-colors"
              onClick={() => go('support')}
            >
              <CircleHelp size={19} />
            </button>

            <div className="relative sm:ml-1 sm:border-l sm:border-line sm:pl-2">
              <button aria-label="Employee profile menu" aria-expanded={menu === 'profile'} onClick={() => setMenu(menu === 'profile' ? null : 'profile')} className="flex min-h-10 items-center gap-2 rounded-xl px-1.5 py-1 text-left hover:bg-canvas">
                {avatarNode('size-8')}
                <span className="hidden leading-tight sm:block">
                  <strong className="block text-xs text-ink">{profile['Full Name']}</strong>
                  <span className="text-[11px] text-muted">{profile['Employee ID']}</span>
                </span>
                <ChevronDown size={14} className="hidden text-muted sm:block" />
              </button>
              {menu === 'profile' && <div className={`${card} absolute top-full right-0 mt-2 grid w-48 gap-1 p-2 z-50 shadow-xl`}>{([['profile', 'View Profile', UserRound], ['settings', 'Account Settings', SettingsIcon], ['logout', 'Logout', LogOut]] as const).map(([target, label, Icon]) => <Button key={target} variant="ghost" className="justify-start! text-xs!" onClick={() => go(target)}><Icon size={16} />{label}</Button>)}</div>}
            </div>
          </div>
        </header>

        {menu && <button tabIndex={-1} aria-label="Dismiss menu" onClick={() => setMenu(null)} className="fixed inset-0 z-20 cursor-default" />}
        <main id="portal-content" tabIndex={-1} className="mx-auto min-w-0 max-w-[1580px] scroll-mt-32 px-3.5 pt-6 pb-4 outline-none sm:px-6 lg:px-8">{view}</main>
      </div>

      {searchOpen && <Modal title="Search Employee Portal" close={() => { setSearchOpen(false); setQuery('') }}><SearchBox value={query} onChange={setQuery} placeholder="Search pages and services" /><div className="mt-3 max-h-[50vh] overflow-auto">{nav.filter(([id, label]) => id !== 'logout' && `${label} ${id === 'quarters' ? 'map find browse discover' : ''}`.toLowerCase().includes(query.toLowerCase())).map(([id, label, Icon]) => <button key={id} onClick={() => go(id)} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left font-bold hover:bg-canvas"><Icon size={17} className="text-brand" />{label}<ArrowRight size={16} className="ml-auto text-muted" /></button>)}{!nav.some(([id, label]) => id !== 'logout' && `${label} ${id === 'quarters' ? 'map find browse discover' : ''}`.toLowerCase().includes(query.toLowerCase())) && <p className="p-3 text-muted">No pages found.</p>}</div></Modal>}
      {currentRecord && recordView && <RecordDetails key={currentRecord.id} kind={recordView.kind} record={currentRecord} close={() => setRecordView(null)} update={r => save(recordView.kind, r)} />}
      {currentDoc && <DocumentDetail doc={currentDoc} close={() => setDocView('')} />}
      {logout && <Modal title="Sign out of Employee Portal?" close={() => setLogout(false)}><p className="mb-4 text-muted">This will end your current session. You can sign back in anytime using your employee ID.</p><div className="flex flex-wrap justify-end gap-2"><Button onClick={() => setLogout(false)}>Stay signed in</Button><Button variant="danger" onClick={signOut}><LogOut size={17} />Sign out</Button></div></Modal>}
      {message && <div role="status" className="fixed right-3 bottom-3 z-[70] flex max-w-[calc(100vw-24px)] items-center gap-2 rounded-xl bg-[#132e55] py-1 pr-2 pl-4 font-bold text-white shadow-lg">{message}<Button variant="ghost" aria-label="Dismiss message" className="px-2! text-white! hover:bg-white/15!" onClick={() => setMessage('')}><X size={17} /></Button></div>}
    </div>
  )
}
