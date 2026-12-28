import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  FileText,
  House,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from "./icons";
import {
  adminNavGroups,
  Badge,
  Brand,
  Button,
  card,
  Dialog,
  Sidebar,
} from "./QmsUI";
import { initialQuarters } from "./qmsData";
import type { Quarter } from "./qmsData";
import { SriLankaQuartersMap } from "./SriLankaQuartersMap";
import {
  AdminLogin,
  InteractiveQuarterFlipCard,
  OfficialSltReportModal,
  RegisterProperty,
  useWorkspace,
  WorkspacePage,
} from "./QmsWorkspace";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("slt_admin_logged_in") !== "false";
  });
  const [activePage, setPage] = useState("Dashboard");
  const [properties, setProperties] = useState<Quarter[]>(initialQuarters);
  const [selectedQuarterId, setSelectedQuarterId] = useState<number>(initialQuarters[0].id);
  const [selectedUnit, setSelectedUnit] = useState("");
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [myProfileModalOpen, setMyProfileModalOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [quickReportOpen, setQuickReportOpen] = useState(false);
  const workspace = useWorkspace(initialQuarters);
  const { data, activeRole, setActiveRole, message, setMessage } = workspace;

  const selectedQuarter = useMemo(() => {
    return properties.find((q) => q.id === selectedQuarterId) || properties[0];
  }, [properties, selectedQuarterId]);

  function navigateTo(pageTitle: string, unitId = "") {
    setPage(pageTitle);
    setSelectedUnit(unitId);
    setSearchModalOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Handle Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchModalOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const totalUnits = useMemo(() => properties.reduce((sum, q) => sum + q.units, 0), [properties]);
  const totalAvailable = useMemo(() => properties.reduce((sum, q) => sum + q.available, 0), [properties]);
  const totalOccupied = useMemo(() => properties.reduce((sum, q) => sum + q.occupied, 0), [properties]);

  const pendingAppsCount = data.applications.filter((a) => a.status === "Under Review" || a.status === "Pending Approval").length;
  const pendingChiefApprovals = data.applications.filter((a) => (a.currentStage || "").includes("Chief") && (a.status === "Under Review" || a.status === "Pending Approval")).length;
  const unreadNotifsCount = data.notifications.filter((n) => n.status === "Unread").length;
  const roleOptions = data.roles.map((role) => <option key={role.id} value={role.name}>{role.name}</option>);

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.setItem("slt_admin_logged_in", "false");
    setProfileOpen(false);
  };

  if (!isAuthenticated) {
    return (
      <AdminLogin
        onLogin={(roleName) => {
          setActiveRole(roleName);
          setIsAuthenticated(true);
          localStorage.setItem("slt_admin_logged_in", "true");
        }}
      />
    );
  }

  return (
    <div className="min-h-dvh bg-canvas font-sans text-ink [--rail-width:72px] [--section-width:275px] [@media(hover:hover)]:has-[#main-navigation:hover]:[--rail-width:256px] has-[#main-navigation_:focus-visible]:[--rail-width:256px]">
      <Sidebar page={activePage} onNavigate={navigateTo} onLogout={handleLogout} />

      <div className="@container/portal min-h-dvh min-w-0 transition-[margin] duration-300 ease-in-out min-[960px]:ml-[calc(var(--rail-width)+var(--section-width))]">
        <header className="relative z-30 flex min-h-[72px] items-center justify-between gap-2 border-b border-line bg-white/85 backdrop-blur-md px-3 shadow-[0_4px_20px_rgba(7,59,112,0.08)] @min-[600px]/portal:gap-4 @min-[600px]/portal:px-7 min-[960px]:sticky min-[960px]:top-0">
          <div className="flex min-w-0 flex-1 items-center gap-2 @min-[600px]/portal:gap-4">
            <Brand />
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              aria-label="Search portal"
              aria-keyshortcuts="Control+K Meta+K"
              className="flex size-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-line bg-canvas text-left text-muted transition-colors hover:border-blue-200 hover:bg-blue-50 focus-visible:outline-brand @min-[700px]/portal:w-[clamp(125px,20cqw,240px)] @min-[700px]/portal:justify-start @min-[700px]/portal:px-3"
            >
              <Search size={16} className="text-brand shrink-0" />
              <span className="hidden truncate text-sm font-semibold @min-[700px]/portal:block">Search portal…</span>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 @min-[600px]/portal:gap-3">
            {/* Role Switcher Dropdown */}
            <label className="hidden min-h-11 items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 text-sm font-extrabold text-[#073b70] @min-[920px]/portal:flex">
              <ShieldCheck size={16} className="text-brand shrink-0" />
              <span>Role</span>
              <select
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value)}
                className="min-h-11 max-w-[165px] truncate bg-transparent font-extrabold text-brand focus-visible:outline-brand"
              >
                {roleOptions}
              </select>
            </label>

            {/* Circular Notifications Button */}
            <div className="relative">
              <button
                type="button"
                aria-label={`Notifications, ${unreadNotifsCount} unread`}
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative grid size-11 shrink-0 place-items-center rounded-full border border-line bg-canvas text-muted transition-colors hover:bg-blue-50 hover:text-brand focus-visible:outline-brand"
              >
                <Bell size={19} />
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 grid min-h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-xs font-extrabold leading-none text-white ring-2 ring-white">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className={`${card} absolute top-full -right-12 mt-2 max-h-[min(65dvh,28rem)] w-[min(calc(100vw-2.5rem),350px)] space-y-2 overflow-y-auto p-3 shadow-xl @min-[460px]/portal:right-0`}>
                  <div className="flex items-center justify-between border-b border-line pb-2">
                    <strong className="text-sm font-extrabold text-[#073b70]">Admin Notifications</strong>
                    <Button variant="ghost" aria-label="Close notifications" className="size-11 p-0! rounded-full" onClick={() => setNotificationsOpen(false)}>
                      <X size={16} />
                    </Button>
                  </div>
                  {data.notifications.length ? (
                    data.notifications.slice(0, 4).map((n) => (
                      <button
                        key={n.id}
                        onClick={() => navigateTo("Notifications")}
                        className="block w-full text-left p-2 rounded-xl hover:bg-canvas transition-colors border border-line/60"
                      >
                        <strong className="block text-xs font-bold text-ink truncate">{n.name}</strong>
                        <span className="text-xs text-muted">{n.date} · Priority: {n.priority}</span>
                      </button>
                    ))
                  ) : (
                    <p className="p-2 text-xs text-muted">No notifications.</p>
                  )}
                  <Button variant="ghost" className="w-full text-xs!" onClick={() => navigateTo("Notifications")}>
                    Open All Notifications
                  </Button>
                </div>
              )}
            </div>

            {/* Help Button */}
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Help & documentation"
              className="hidden size-11 shrink-0 place-items-center rounded-full border border-line bg-canvas text-muted transition-colors hover:bg-blue-50 hover:text-brand focus-visible:outline-brand @min-[460px]/portal:grid"
            >
              <CircleHelp size={19} />
            </button>

            {/* User Profile */}
            <div className="relative shrink-0 @min-[600px]/portal:border-l @min-[600px]/portal:border-line @min-[600px]/portal:pl-2">
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                aria-label="Anusha Rodrigo profile"
                aria-expanded={profileOpen}
                className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-1 py-1 text-left transition-colors hover:bg-canvas focus-visible:outline-brand"
              >
                <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-[#d0e0fa] bg-[#e3edff] font-extrabold text-[#1d5098] text-xs">
                  AR
                </span>
                <span className="hidden leading-tight @min-[600px]/portal:block">
                  <strong className="block whitespace-nowrap text-sm text-ink">Anusha Rodrigo</strong>
                  <span className="whitespace-nowrap text-sm text-muted">Senior Admin</span>
                </span>
                <ChevronDown size={14} className="hidden shrink-0 text-muted @min-[600px]/portal:block" />
              </button>

              {profileOpen && (
                <div className={`${card} absolute top-full right-0 z-50 mt-2 grid w-64 gap-1 p-2 shadow-xl border-blue-100`}>
                  <div className="px-3 py-2 border-b border-line mb-1 bg-gradient-to-r from-blue-50 via-slate-50 to-emerald-50/70 rounded-xl">
                    <strong className="block text-xs font-black text-[#073b70]">Anusha Rodrigo</strong>
                    <span className="text-[10px] text-muted font-bold block mt-0.5">Senior Admin · ER & IR Division</span>
                    <span className="inline-block rounded-md bg-blue-100 px-2 py-0.5 text-[9px] font-black text-[#0066b3] mt-1">
                      Service ID: SLT-ADM-008
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    className="justify-start! text-xs! font-extrabold text-[#073b70] hover:bg-blue-50"
                    onClick={() => {
                      setProfileOpen(false);
                      navigateTo("My Profile");
                    }}
                  >
                    <UserRound size={16} className="text-brand" /> My Profile
                  </Button>
                  <label className="grid gap-1 px-3 text-sm font-bold text-muted @min-[920px]/portal:hidden">
                    Active role
                    <select value={activeRole} onChange={(e) => setActiveRole(e.target.value)} className="min-h-11 w-full truncate rounded-lg border border-line px-2 text-sm text-ink focus-visible:outline-brand">
                      {roleOptions}
                    </select>
                  </label>
                  <Button variant="ghost" className="justify-start! @min-[460px]/portal:hidden!" onClick={() => { setProfileOpen(false); setHelpOpen(true); }}>
                    <CircleHelp size={16} /> Help & documentation
                  </Button>
                  <Button variant="ghost" className="justify-start! text-xs!" onClick={() => navigateTo("User Management")}>
                    <Users size={16} /> User Management
                  </Button>
                  <Button variant="ghost" className="justify-start! text-xs!" onClick={() => navigateTo("Permission Management")}>
                    <ShieldCheck size={16} /> Roles & Permissions
                  </Button>
                  <Button variant="ghost" className="justify-start! text-xs!" onClick={() => navigateTo("Audit Logs")}>
                    <FileText size={16} /> System Audit Log
                  </Button>
                  <div className="border-t border-line pt-1 mt-1">
                    <Button variant="ghost" className="justify-start! text-xs! text-red-600 hover:bg-red-50 hover:text-red-700 w-full font-bold" onClick={handleLogout}>
                      <LogOut size={16} /> Sign Out / Logout
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* MAIN PAGE WORKSPACE */}
        <main className="mx-auto min-w-0 max-w-[1600px] scroll-mt-32 px-4 py-6 pb-24 sm:px-7 md:pb-6 md:pr-20 space-y-5">
          {/* ROLE SWITCHING SAFETY WARNING BANNER */}
          <div className="rounded-xl border border-line border-l-4 border-l-amber-500 bg-white px-4 py-2.5 text-xs font-bold text-amber-900 flex flex-wrap items-center justify-between gap-2 shadow-xs">
            <span className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-amber-700 shrink-0" />
              <span><strong>Safety Context Notice:</strong> Active administrative role set to <strong className="underline text-[#073b70]">{activeRole}</strong>. Module permissions & approval boundaries are dynamically updated.</span>
            </span>
            <Badge tone="amber">Active Role Boundary</Badge>
          </div>

          {/* ACTION NOTIFICATION TOAST */}
          {message && (
            <div role="status" className="flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-bold text-brand shadow-sm">
              <span>{message}</span>
              <button onClick={() => setMessage("")} aria-label="Dismiss message">
                <X size={16} />
              </button>
            </div>
          )}

          {/* PAGE TITLE & QUICK ACTIONS */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold tracking-tight text-[#073b70] sm:text-3xl">{activePage}</h1>
              <p className="mt-1 text-sm font-bold text-muted">SLTMOBITEL Enterprise Quarters Management System · Active Role: {activeRole}</p>
            </div>

            {/* Page-Specific Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              {(activePage === "Dashboard" || activePage === "Overview") && (
                <>
                  <Button variant="secondary" className="text-xs!" onClick={() => navigateTo("Analytics & Reports")}>
                    <BarChart3 size={15} /> Reports & Analytics
                  </Button>
                  <Button variant="primary" className="text-xs!" onClick={() => navigateTo("Register Property")}>
                    <Plus size={15} /> Register Property
                  </Button>
                </>
              )}
              {(activePage === "Property Register" || activePage === "Quarters / Units") && (
                <Button variant="primary" className="text-xs!" onClick={() => navigateTo("Register Property")}>
                  <Plus size={15} /> Register New Property
                </Button>
              )}
              {activePage === "Register Property" && (
                <Button variant="secondary" className="text-xs!" onClick={() => navigateTo("Property Register")}>
                  <ArrowRight size={15} className="rotate-180" /> Back
                </Button>
              )}
              {activePage === "Approvals" && (
                <Button variant="secondary" className="text-xs!" onClick={() => navigateTo("Waiting List")}>
                  <Calendar size={15} /> View Waiting List
                </Button>
              )}
            </div>
          </div>

          {/* MAIN PAGE VIEWS */}
          {activePage === "Dashboard" || activePage === "Overview" ? (
            <div className="space-y-6">
              {/* ADMIN PROFILE DETAILS HERO CARD WITH AMBIENT GLOW ORBS */}
              <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-r from-[#062447] via-[#073b70] to-[#044230] text-white shadow-xl border border-white/10">
                {/* 🌌 AMBIENT BACKGROUND GLOW ORBS */}
                <div className="absolute -top-16 -left-16 size-60 rounded-full bg-[#0066b3]/35 blur-3xl pointer-events-none animate-pulse" />
                <div aria-hidden="true" className="blueprint absolute inset-0 pointer-events-none" />

                <div className="relative flex flex-col justify-center px-6 py-7 sm:px-10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-4">
                      {/* Admin Avatar Picture */}
                      <div className="relative size-16 shrink-0 overflow-hidden rounded-full border-2 border-white/60 bg-[#dbeafe] shadow-md grid place-items-center">
                        <img
                          src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80"
                          alt="Anusha Rodrigo"
                          className="size-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                        <span className="text-xl font-extrabold text-[#1b4380]">AR</span>
                        <span className="absolute bottom-0 right-0 size-4 rounded-full bg-[#00a94f] border-2 border-white" title="Active Admin Session" />
                      </div>

                      <div>
                        <span className="text-xs font-extrabold tracking-[.18em] text-[#5ce09b] uppercase block">
                          SLTMOBITEL Quarters Management System · Admin Operations
                        </span>
                        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Welcome back, Anusha Rodrigo.</h2>
                        <p className="text-xs font-bold text-blue-100 mt-0.5">
                          Anusha Rodrigo <span className="opacity-60">·</span> Service ID: SLT-ADM-008 <span className="opacity-60">·</span> {activeRole}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center gap-2 rounded-full border border-[#abedd0]/50 bg-[#00a94f]/20 backdrop-blur-xs px-4 py-1.5 text-xs font-extrabold text-[#c9fae2]">
                        <ShieldCheck size={16} /> All-Island Regional Scope
                      </div>
                      <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-950/60 px-4 py-1.5 text-xs font-extrabold text-amber-200">
                        <ClipboardCheck size={15} /> {pendingChiefApprovals} Chief Approvals Pending
                      </div>
                    </div>
                  </div>

                  {/* Admin Details Grid Summary */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pt-2 border-t border-white/15 text-xs">
                    <div className="bg-white/10 backdrop-blur-sm p-3 rounded-2xl border border-white/10 space-y-0.5">
                      <span className="text-xs font-bold text-blue-200 block uppercase tracking-wider">Department</span>
                      <strong className="text-white font-extrabold block truncate">Corporate HR & Facilities</strong>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm p-3 rounded-2xl border border-white/10 space-y-0.5">
                      <span className="text-xs font-bold text-blue-200 block uppercase tracking-wider">Jurisdiction</span>
                      <strong className="text-white font-extrabold block truncate">Colombo HQ / All Regions</strong>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm p-3 rounded-2xl border border-white/10 space-y-0.5">
                      <span className="text-xs font-bold text-blue-200 block uppercase tracking-wider">Active Session</span>
                      <strong className="text-white font-extrabold block truncate">192.168.1.104 (Asia/Colombo)</strong>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm p-3 rounded-2xl border border-white/10 space-y-0.5">
                      <span className="text-xs font-bold text-blue-200 block uppercase tracking-wider">Authorization</span>
                      <strong className="text-[#5ce09b] font-extrabold block truncate">Full Admin Access (L5)</strong>
                    </div>
                  </div>
                </div>
              </section>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 shadow-sm text-xs"><div className="flex items-center gap-2 font-extrabold text-emerald-800"><span className="size-2 rounded-full bg-emerald-500 animate-pulse"/> All-Island Quarters Network <strong>98.4% Operational</strong></div><div className="flex flex-wrap gap-4 font-bold text-slate-600"><span>24 Quarters Active</span><span>SMTP Gateway: <b className="text-emerald-700">200 OK (Demo)</b></span><span>Asia/Colombo</span></div></div>

              {/* SLA BREACH FLASH ALERT BANNER */}
              <div className="rounded-2xl border border-red-200 border-l-4 border-l-red-600 bg-white p-4 text-xs font-bold text-red-950 flex flex-wrap items-center justify-between gap-3 shadow-md animate-pulse">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-xl bg-red-100 text-red-700 font-extrabold text-sm">⚠️</span>
                  <div>
                    <strong className="block text-sm text-red-900 font-extrabold">SLA Breach Warning: 2 Applications Past SLA Threshold</strong>
                    <p className="text-red-800 text-xs mt-0.5">Application APP-245 & APP-241 have been pending past the 48h Supervisor SLA review limit.</p>
                  </div>
                </div>
                <Button variant="danger" className="text-xs!" onClick={() => navigateTo("Approvals")}>
                  Review SLA Escalations →
                </Button>
              </div>

              {/* KPI STATS CARDS WITH TREND SPARK LINES & PERCENTAGE BADGES */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className={`${card} p-5 space-y-2 border-l-4 border-l-brand hover:shadow-md transition-shadow`}>
                  <div className="flex items-center justify-between text-muted text-xs font-bold">
                    <span>Total SLT Properties</span>
                    <Building2 size={18} className="text-brand" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <p className="text-3xl font-extrabold text-[#073b70]">{properties.length}</p>
                    <span className="inline-flex items-center text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      ▲ +8% this month
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-blue-100 rounded-full overflow-hidden flex gap-0.5 pt-0.5">
                    <div className="bg-brand h-full w-full rounded-full" />
                  </div>
                  <p className="text-xs text-muted font-bold">SLT owned official staff quarters</p>
                </div>

                <div className={`${card} p-5 space-y-2 border-l-4 border-l-emerald-500 hover:shadow-md transition-shadow`}>
                  <div className="flex items-center justify-between text-muted text-xs font-bold">
                    <span>Available Allocatable Units</span>
                    <CheckCircle2 size={18} className="text-emerald-600" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <p className="text-3xl font-extrabold text-emerald-700">{totalAvailable}</p>
                    <span className="inline-flex items-center text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      ▲ Ready ({Math.round((totalAvailable / totalUnits) * 100)}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-emerald-100 rounded-full overflow-hidden flex gap-0.5 pt-0.5">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${Math.round((totalAvailable / totalUnits) * 100)}%` }} />
                  </div>
                  <p className="text-xs text-muted font-bold">Immediate staff allocation availability</p>
                </div>

                <div className={`${card} p-5 space-y-2 border-l-4 border-l-blue-600 hover:shadow-md transition-shadow`}>
                  <div className="flex items-center justify-between text-muted text-xs font-bold">
                    <span>Occupied Staff Units</span>
                    <House size={18} className="text-blue-600" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <p className="text-3xl font-extrabold text-[#073b70]">{totalOccupied}</p>
                    <span className="inline-flex items-center text-xs font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                      ▲ Active Occupancy ({Math.round((totalOccupied / totalUnits) * 100)}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-blue-100 rounded-full overflow-hidden flex gap-0.5 pt-0.5">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: `${Math.round((totalOccupied / totalUnits) * 100)}%` }} />
                  </div>
                  <p className="text-xs text-muted font-bold">Live staff occupancy register</p>
                </div>

                <div className={`${card} p-5 space-y-2 border-l-4 border-l-amber-500 hover:shadow-md transition-shadow`}>
                  <div className="flex items-center justify-between text-muted text-xs font-bold">
                    <span>Pending Chief Approvals</span>
                    <ClipboardCheck size={18} className="text-amber-600" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <p className="text-3xl font-extrabold text-amber-700">{pendingAppsCount}</p>
                    <span className="inline-flex items-center text-xs font-extrabold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      ▼ Action Required
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-amber-100 rounded-full overflow-hidden flex gap-0.5 pt-0.5">
                    <div className="bg-amber-500 h-full w-3/4 rounded-full" />
                  </div>
                  <p className="text-xs text-muted font-bold">Requires mandatory Chief Officer authorization</p>
                </div>
              </div>

              {/* CIRCULAR QUARTERS OCCUPANCY GAUGE & MAP SECTION */}
              <div className="grid grid-cols-1 gap-6">
                <div className={`${card} order-2 p-5 space-y-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5`}>
                  <div className="border-b border-line pb-2">
                    <h3 className="font-extrabold text-[#073b70] text-sm">Quarters Occupancy Gauge</h3>
                    <p className="text-xs text-muted font-bold">Live inventory utilization ratio</p>
                  </div>

                  {/* SLT Corporate Branded Donut Gauge */}
                  <div className="relative size-40 shrink-0 mx-auto lg:mx-8 grid place-items-center">
                    <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-slate-100"
                        strokeWidth="3.8"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-brand"
                        strokeWidth="3.8"
                        strokeDasharray={`${Math.round((totalOccupied / totalUnits) * 100)}, 100`}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-emerald-500"
                        strokeWidth="3.8"
                        strokeDasharray={`${Math.round((totalAvailable / totalUnits) * 100)}, 100`}
                        strokeDashoffset={`-${Math.round((totalOccupied / totalUnits) * 100)}`}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <strong className="text-2xl font-extrabold text-[#073b70] block leading-none">{Math.round((totalOccupied / totalUnits) * 100)}%</strong>
                      <span className="text-xs font-bold text-muted block uppercase mt-0.5">Occupied</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs font-bold pt-2 border-t border-line">
                    <div className="flex justify-between items-center text-blue-900">
                      <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-brand" /> Occupied Units</span>
                      <strong>{totalOccupied} ({Math.round((totalOccupied / totalUnits) * 100)}%)</strong>
                    </div>
                    <div className="flex justify-between items-center text-emerald-800">
                      <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-emerald-500" /> Available Units</span>
                      <strong>{totalAvailable} ({Math.round((totalAvailable / totalUnits) * 100)}%)</strong>
                    </div>
                    <div className="flex justify-between items-center text-amber-800">
                      <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-amber-500" /> Maintenance</span>
                      <strong>{totalUnits - totalOccupied - totalAvailable}</strong>
                    </div>
                  </div>

                  {/* 3-MONTH PREDICTIVE VACANCY FORECAST PANEL */}
                  <div className="border-t lg:border-t-0 lg:border-l border-line pt-3 lg:pt-0 lg:pl-5 space-y-2 min-w-[280px]">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-purple-700 block">AI Predictive Intelligence</span>
                    <h4 className="text-xs font-extrabold text-[#073b70]">3-Month Vacancy Forecast</h4>
                    <div className="space-y-1.5 text-xs font-bold">
                      <div className="p-2 rounded-lg bg-purple-50 border border-purple-200 text-purple-950 flex justify-between items-center">
                        <div>
                          <strong>Sunil Wickremesinghe (Retirement)</strong>
                          <span className="block text-xs text-purple-800">Unit: SLT-Q-001-U02 · Date: 15 Apr 2025</span>
                        </div>
                        <Badge tone="blue">Vacating Soon</Badge>
                      </div>
                      <div className="p-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-950 flex justify-between items-center">
                        <div>
                          <strong>Gamini Dissanayake (Transfer)</strong>
                          <span className="block text-xs text-blue-800">Unit: SLT-Q-004-U01 · Date: 20 May 2025</span>
                        </div>
                        <Badge tone="green">Forecasted Vacancy</Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="order-1 w-full min-w-0">
                  <SriLankaQuartersMap
                    compactMapFooter={activePage === "Dashboard"}
                    quarters={properties}
                    selectedQuarter={selectedQuarter}
                    onSelectQuarter={(q) => setSelectedQuarterId(q.id)}
                    onNavigatePage={navigateTo}
                  />
                </div>
              </div>

              {/* 🔄 3D INTERACTIVE QUARTERS INVENTORY CARDS SHOWCASE */}
              <div className="space-y-3 pt-2">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-widest text-brand block">Interactive Asset Showcase</span>
                    <h3 className="text-lg font-extrabold text-[#073b70]">🔄 Quarters Inventory Summary Cards</h3>
                    <p className="text-xs text-muted font-bold">Hover or click any card below to flip in 3D and reveal technical asset details & inspection metrics.</p>
                  </div>
                  <Button variant="ghost" className="text-xs!" onClick={() => navigateTo("Property Register")}>
                    View Master Property Register →
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {properties.slice(0, 4).map((q) => (
                    <InteractiveQuarterFlipCard
                      key={q.id}
                      quarter={q}
                      onViewDetails={(selected) => {
                        setSelectedQuarterId(selected.id);
                        navigateTo("Property Register");
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* DASHBOARD SUMMARIES */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Rental Category Distribution Summary */}
                <div className={`${card} p-5 space-y-4`}>
                  <h3 className="font-extrabold text-[#073b70] text-sm border-b border-line pb-2">Rental Category Rules Summary</h3>
                  <div className="space-y-3 text-xs font-bold">
                    <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 space-y-1">
                      <div className="flex justify-between text-blue-900 font-extrabold">
                        <span>Non-popular Area Residence</span>
                        <span>5% Rate</span>
                      </div>
                      <p className="text-xs text-muted font-medium">Designated non-popular regional workstations.</p>
                    </div>

                    <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 space-y-1">
                      <div className="flex justify-between text-emerald-900 font-extrabold">
                        <span>Normal Residence</span>
                        <span>10% Rate</span>
                      </div>
                      <p className="text-xs text-muted font-medium">Standard baseline rental deduction percentage.</p>
                    </div>

                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-1">
                      <div className="flex justify-between text-amber-900 font-extrabold">
                        <span>Husband & Wife Joint Rate</span>
                        <span>12% Rate</span>
                      </div>
                      <p className="text-xs text-muted font-medium">Joint accommodation category rule for spouse employees.</p>
                    </div>
                  </div>
                </div>

                {/* Regional Quarters Inventory */}
                <div className={`${card} p-5 space-y-4 lg:col-span-2`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                    <h3 className="font-extrabold text-[#073b70] text-sm">Regional Quarters Inventory Distribution</h3>
                    <Button variant="ghost" className="text-xs!" onClick={() => navigateTo("Regional Management")}>
                      View Regional Scope →
                    </Button>
                  </div>

                  <div className="space-y-3 text-xs font-bold">
                    {[...new Set(properties.map((q) => q.region))].map((reg) => {
                      const regQuarters = properties.filter((q) => q.region === reg);
                      const regUnits = regQuarters.reduce((s, q) => s + q.units, 0);
                      const regAvail = regQuarters.reduce((s, q) => s + q.available, 0);
                      return (
                        <div key={reg} className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-ink">{reg} Region ({regQuarters.length} Quarters)</span>
                            <span className="text-muted">{regAvail} Avail / {regUnits} Total Units</span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-canvas overflow-hidden border border-line">
                            <div
                              className="h-full rounded-full bg-brand"
                              style={{ width: `${regUnits ? ((regUnits - regAvail) / regUnits) * 100 : 0}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ) : activePage === "Sri Lanka Quarters Map" ? (
            <SriLankaQuartersMap
              quarters={properties}
              selectedQuarter={selectedQuarter}
              onSelectQuarter={(q) => setSelectedQuarterId(q.id)}
              onNavigatePage={navigateTo}
            />
          ) : activePage === "Register Property" ? (
            <RegisterProperty
              quarters={properties}
              workspace={workspace}
              onBack={() => navigateTo("Property Register")}
              onRegister={(newQ) => {
                setProperties((previous) => [newQ, ...previous]);
                setSelectedQuarterId(newQ.id);
                navigateTo("Property Register");
              }}
            />
          ) : (
            <WorkspacePage
              key={`${activePage}:${selectedUnit}`}
              page={activePage}
              quarters={properties}
              workspace={workspace}
              navigate={navigateTo}
              selectedUnit={selectedUnit}
            />
          )}
        </main>
      </div>

      {/* SEARCH MODAL (CTRL+K) */}
      {searchModalOpen && (
        <Dialog title="Search SLT Quarters Admin Portal" onClose={() => setSearchModalOpen(false)}>
          <div className="space-y-4">
            <div className="relative">
              <Search size={18} className="pointer-events-none absolute top-3.5 left-3.5 text-muted" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search modules, quarters, employees..."
                className="min-h-11 w-full rounded-xl border border-line bg-canvas pl-10 pr-4 text-xs font-semibold text-ink focus:outline-brand"
                autoFocus
              />
            </div>

            <div className="max-h-60 overflow-y-auto space-y-1 scrollbar-none">
              {adminNavGroups
                .flatMap((g) => g.pages)
                .filter(([p]) => !searchQuery || p.toLowerCase().includes(searchQuery.toLowerCase()))
                .map(([pTitle, Icon]) => (
                  <button
                    key={pTitle}
                    onClick={() => navigateTo(pTitle)}
                    className="flex w-full items-center justify-between rounded-xl p-2.5 text-left text-xs font-bold text-ink hover:bg-blue-50 hover:text-brand transition-colors whitespace-nowrap"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon size={16} className="text-brand shrink-0" />
                      <span className="truncate">{pTitle}</span>
                    </div>
                    <ArrowRight size={14} className="text-muted shrink-0" />
                  </button>
                ))}
            </div>
          </div>
        </Dialog>
      )}

      {/* HELP MODAL */}
      {helpOpen && (
        <Dialog title="SLTMOBITEL QMS Admin Guide" onClose={() => setHelpOpen(false)}>
          <div className="space-y-3 text-xs text-slate-700 leading-relaxed font-medium">
            <p>
              Welcome to the <strong>SLTMOBITEL Quarters Management System Admin Portal</strong>. This portal functions as the enterprise operational center for SLT accommodation inventory across Sri Lanka.
            </p>
            <div className="rounded-xl bg-canvas p-3 border border-line space-y-1">
              <strong className="block text-[#073b70]">Key Modules & Capabilities:</strong>
              <p>• <strong>Sri Lanka Map:</strong> Full-screen interactive geographic monitoring with Category A/B/C/D markers and operational status indicators.</p>
              <p>• <strong>RBAC Role Categories:</strong> Support for ER & IR Owners, RTOM Officers, DGMs, Finance, Payroll & Facility Management.</p>
              <p>• <strong>Mandatory Chief Approvals:</strong> Strict approval stage sequence where Chief approval cannot be bypassed.</p>
              <p>• <strong>Reports & Export:</strong> 10+ standard reports with instant Excel and PDF download.</p>
            </div>
          </div>
        </Dialog>
      )}

      {/* 🛸 FLOATING BOTTOM QUICK DOCK */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center md:left-auto md:right-3 md:translate-x-0 md:flex-col md:rounded-2xl [&>div]:md:h-px [&>div]:md:w-5 [&_span]:md:sr-only gap-1 sm:gap-2 p-1.5 rounded-full bg-white/90 backdrop-blur-xl border border-blue-200/80 shadow-[0_8px_32px_rgba(7,59,112,0.25)] transition-all hover:bg-white text-xs font-bold text-[#073b70]">
        <button
          onClick={() => setSearchModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-blue-50 transition-colors cursor-pointer"
          title="Search Portal (Ctrl+K)"
        >
          <Search size={15} className="text-brand shrink-0" />
          <span className="hidden sm:inline">Search</span>
        </button>
        <div className="h-4 w-px bg-line" />
        <button
          onClick={() => navigateTo("Register Property")}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-emerald-50 text-emerald-900 transition-colors cursor-pointer"
          title="Register Property"
        >
          <Plus size={15} className="text-emerald-600 shrink-0" />
          <span className="hidden sm:inline">Add Property</span>
        </button>
        <div className="h-4 w-px bg-line" />
        <button
          onClick={() => navigateTo("Approvals")}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-amber-50 text-amber-950 transition-colors cursor-pointer"
          title="Approvals Hub"
        >
          <ClipboardCheck size={15} className="text-amber-600 shrink-0" />
          <span>Approvals ({pendingAppsCount})</span><b className="hidden md:block" aria-hidden="true">{pendingAppsCount}</b>
        </button>
        <div className="h-4 w-px bg-line" />
        <button
          onClick={() => setQuickReportOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
          title="Quick Print Official Report"
        >
          <FileText size={15} className="text-slate-600 shrink-0" />
          <span className="hidden sm:inline">Quick Print</span>
        </button>
        <div className="h-4 w-px bg-line" />
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-red-50 text-red-700 transition-colors cursor-pointer"
          title="Sign Out / Logout"
        >
          <LogOut size={15} className="shrink-0" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>

      {/* OFFICIAL SLTMOBITEL ADMINISTRATIVE PRINT REPORT MODAL */}
      {quickReportOpen && (
        <OfficialSltReportModal
          quarters={properties}
          workspace={workspace}
          onClose={() => setQuickReportOpen(false)}
        />
      )}

      {/* ADMIN MY PROFILE MODAL */}
      {myProfileModalOpen && (
        <Dialog title="Administrator Profile & Credentials" onClose={() => setMyProfileModalOpen(false)}>
          <div className="p-6 space-y-6 font-sans text-ink">
            {/* Header Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#062447] via-[#073b70] to-[#044230] p-6 text-white shadow-lg border border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-full border-2 border-white/80 bg-[#dbeafe] shadow-md grid place-items-center">
                    <img
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80"
                      alt="Anusha Rodrigo"
                      className="size-full object-cover"
                      onError={(e) => { e.currentTarget.style.display = "none"; }}
                    />
                    <span className="text-xl font-extrabold text-[#1b4380]">AR</span>
                    <span className="absolute bottom-0 right-0 size-4 rounded-full bg-[#00a94f] border-2 border-white" title="Active Admin Session" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-black text-white">Anusha Rodrigo</h3>
                      <Badge tone="green">Active Session</Badge>
                    </div>
                    <p className="text-xs font-bold text-blue-100 mt-0.5">Senior Manager - ER & IR Division</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="text-[10px] font-black uppercase tracking-wider bg-white/15 px-2 py-0.5 rounded border border-white/20 text-blue-100">
                        Service ID: SLT-ADM-008
                      </span>
                      <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-400/30 text-[#6ee7a7]">
                        Role: {activeRole}
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  variant="secondary"
                  className="text-xs! bg-white/10! text-white! border-white/20! hover:bg-white/20!"
                  onClick={() => {
                    setMyProfileModalOpen(false);
                    navigateTo("Audit Logs");
                  }}
                >
                  <FileText size={15} /> View My Activity Logs
                </Button>
              </div>
            </div>

            {/* Information Grid */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-canvas/60 p-4 space-y-3">
                <h4 className="text-xs font-extrabold text-[#073b70] uppercase tracking-wider flex items-center gap-2 border-b border-line pb-2">
                  <UserRound size={16} className="text-brand" /> Personal & Employment Details
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between border-b border-line/60 pb-1.5"><span className="text-muted font-bold">Full Name:</span><strong className="text-ink font-black">Anusha Rodrigo</strong></div>
                  <div className="flex justify-between border-b border-line/60 pb-1.5"><span className="text-muted font-bold">NIC Number:</span><strong className="text-ink font-black">198574102930</strong></div>
                  <div className="flex justify-between border-b border-line/60 pb-1.5"><span className="text-muted font-bold">Date of Birth:</span><strong className="text-ink font-black">1985-08-22</strong></div>
                  <div className="flex justify-between border-b border-line/60 pb-1.5"><span className="text-muted font-bold">Date of Joining:</span><strong className="text-ink font-black">2010-03-15 (15 Yrs)</strong></div>
                  <div className="flex justify-between border-b border-line/60 pb-1.5"><span className="text-muted font-bold">Department:</span><strong className="text-ink font-black">Human Resources & ER/IR</strong></div>
                  <div className="flex justify-between"><span className="text-muted font-bold">Workplace:</span><strong className="text-ink font-black">Colombo Head Office (Lotus Road)</strong></div>
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-canvas/60 p-4 space-y-3">
                <h4 className="text-xs font-extrabold text-[#073b70] uppercase tracking-wider flex items-center gap-2 border-b border-line pb-2">
                  <ShieldCheck size={16} className="text-brand" /> Administrative Access & Privileges
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between border-b border-line/60 pb-1.5"><span className="text-muted font-bold">Assigned System Role:</span><strong className="text-brand font-black">{activeRole}</strong></div>
                  <div className="flex justify-between border-b border-line/60 pb-1.5"><span className="text-muted font-bold">Approval Level:</span><strong className="text-emerald-700 font-black">Level 4 & Level 5 (Chief Approver)</strong></div>
                  <div className="flex justify-between border-b border-line/60 pb-1.5"><span className="text-muted font-bold">Regional Jurisdiction:</span><strong className="text-ink font-black">All 25 Districts (Islandwide Scope)</strong></div>
                  <div className="flex justify-between border-b border-line/60 pb-1.5"><span className="text-muted font-bold">Corporate Email:</span><strong className="text-ink font-black">anusha.rodrigo@slt.lk</strong></div>
                  <div className="flex justify-between border-b border-line/60 pb-1.5"><span className="text-muted font-bold">Official Extension:</span><strong className="text-ink font-black">011 200 4820 (Ext: 4820)</strong></div>
                  <div className="flex justify-between"><span className="text-muted font-bold">Mobile Phone:</span><strong className="text-ink font-black">071 498 2010</strong></div>
                </div>
              </div>
            </div>

            {/* Quick Actions Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-line">
              <span className="text-xs text-muted font-bold">
                Sri Lanka Telecom PLC · Quarters Administration System
              </span>
              <div className="flex items-center gap-2">
                <Button variant="secondary" onClick={() => setMyProfileModalOpen(false)}>
                  Close
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    setMessage("Profile details verified for current session.");
                    setMyProfileModalOpen(false);
                  }}
                >
                  <CheckCircle2 size={16} /> Save & Verify Profile
                </Button>
              </div>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
