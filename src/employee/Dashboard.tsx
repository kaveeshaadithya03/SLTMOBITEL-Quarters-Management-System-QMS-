import { ArrowRight, ArrowUpRight, BarChart3, Bell, Building2, CalendarDays, CheckCircle2, ChevronRight, ClipboardList, Clock3, FilePlus2, FileSignature, FileText, House, LifeBuoy, MapPin, Navigation, Search, ShieldCheck, Sparkles, TrendingUp, Wallet, Wrench } from 'lucide-react'
import { allocated, current, date, deductionTotal, due, expiry, getQuarterCommuteInfo, getQuarterMatchScore, image, iso, money, payments, quarters, shift } from './portal-data'
import type { Go, Notice, Page, Profile, RecordItem } from './portal-data'
import { Badge, Button, card, Panel, TextLink } from './portal-ui'

export const iconTones = { blue:'bg-blue-100/80 text-[#0066b3] border border-blue-200/60', violet:'bg-violet-100/80 text-violet-700 border border-violet-200/60', teal:'bg-emerald-100/80 text-emerald-800 border border-emerald-200/60', amber:'bg-amber-100/80 text-amber-800 border border-amber-200/60', rose:'bg-rose-100/80 text-rose-700 border border-rose-200/60' }
export type Activity = { title:string; detail:string; when:Date; page:Page }
export const quick = [
  ['quarters','Find quarters',Search],['apply','Apply for quarters',FilePlus2],['applications','Track application',ClipboardList],
  ['allocation','My accommodation',House],['rental-info','Rental category rules',FileText],['reports','Export reports',BarChart3],
] as const

export function Dashboard({go,profile,avatar,applications,maintenance,notices,onApplication}:{go:Go;profile:Profile;avatar:string;applications:RecordItem[];maintenance:RecordItem[];notices:Notice[];activity:Activity[];onApplication:(r:RecordItem)=>void;onNotice:(n:Notice)=>void}) {
  const waiting=applications.filter(r=>r.status==='Waiting List')
  const activeApps=applications.filter(r=>!['Draft','Approved','Rejected','Cancelled'].includes(r.status))

  const daysUntilExpiry=Math.round((new Date(`${iso(expiry)}T00:00:00Z`).getTime()-new Date(`${iso(shift())}T00:00:00Z`).getTime())/86400000)

  const metrics = [
    ['quarters','Available Quarters',quarters.filter(q=>q.status==='Available').length,'SLT Verified Housing',Building2,'blue'],
    ['applications','My Applications',applications.length,`${activeApps.length} in progress`,ClipboardList,'violet'],
    ['allocation','Current Allocation','01',current.building,House,'teal'],
    ['rental-info','Rental Category',profile['Applicable Rental Category'],`${profile['Rental Percentage']}% Deduction Rate`,FileText,'amber'],
    ['maintenance','Maintenance Requests',maintenance.filter(m=>!['Completed','Rejected'].includes(m.status)).length,'Open requests',Wrench,'rose'],
    ['reports','My Reports','06 Available','PDF Export Ready',BarChart3,'blue'],
  ] as const

  const initials=profile['Full Name'].split(' ').slice(0,2).map(s=>s[0]).join('')
  const recentPayments=payments.slice(0,5).reverse()
  const maxPayment=Math.max(...recentPayments.map(p=>deductionTotal(p)),25000)

  return <>
    {/* Page Header */}
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="mb-1 text-xs font-black tracking-wider text-brand uppercase flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#00a94f] inline-block animate-pulse"/>
          SLTMOBITEL Accommodation Portal
        </div>
        <h1 className="text-[32px] leading-[1.13] font-black tracking-[-.045em] text-[#073b70]">Employee Dashboard</h1>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex min-h-10 items-center gap-2 rounded-2xl border border-line bg-white px-4 font-extrabold text-slate-700 shadow-xs">
          <CalendarDays size={16} className="text-brand"/>
          {date(new Date(),{weekday:'short',day:'numeric',month:'long',year:'numeric'})}
        </span>
      </div>
    </div>

    {/* Welcome Hero Banner */}
    <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-r from-[#062447] via-[#073b70] to-[#044230] text-white shadow-xl">
      <img src={image} alt="" className="absolute inset-y-0 right-0 h-full w-full object-cover object-[69%_53%] lg:w-[67%] opacity-35 mix-blend-overlay" onError={e=>e.currentTarget.hidden=true}/>
      <div className="absolute inset-0 bg-gradient-to-r from-[#041a34] via-[#073b70f0] to-[#04423030] max-sm:bg-[#073b70ef]"/>
      <div className="relative flex min-h-[220px] flex-col items-start justify-center px-6 py-7 sm:px-10">
        <div className="mb-3 flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white/60 bg-[#dbeafe] font-black text-[#1b4380] shadow-md">
            {avatar?<img src={avatar} alt="" className="size-full object-cover"/>:initials}
          </span>
          <div>
            <span className="text-[11px] font-black tracking-[.18em] text-[#5ce09b] uppercase block">SLT Quarters Management System</span>
            <span className="text-xs text-blue-100 font-bold">Internal Employee Self-Service</span>
          </div>
        </div>
        <h2 className="text-[28px] leading-tight font-black tracking-tight sm:text-[36px]">Welcome back, {profile['Full Name'].split(' ')[0]}.</h2>
        <p className="mt-2 font-bold text-blue-100">
          {profile['Full Name']} <span aria-hidden="true" className="px-1.5 opacity-60">·</span> {profile['Employee ID']} <span aria-hidden="true" className="px-1.5 opacity-60">·</span> {profile.Designation}
        </p>
        <p className="mt-1 text-xs font-semibold text-blue-200">{profile.Department} <span aria-hidden="true" className="px-1.5 opacity-60">·</span> {profile['Regional Office']}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#abedd0]/50 bg-[#00a94f]/20 backdrop-blur-xs px-4 py-1.5 text-xs font-extrabold text-[#c9fae2]">
            <ShieldCheck size={16}/> Active quarters allocation ({current.building})
          </div>
          {waiting.length>0&&<div className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-950/60 px-4 py-1.5 text-xs font-extrabold text-amber-200">
            <Clock3 size={15}/> Waiting List: Position #{waiting[0].waitingPosition||3}
          </div>}
        </div>
      </div>
    </section>

    {/* Quick Actions Bar */}
    <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
      {quick.map(([target,label,Icon])=><button key={target} onClick={()=>go(target)} className="flex min-h-12 items-center justify-between rounded-2xl border border-line bg-white px-3.5 py-2.5 text-left font-extrabold text-ink transition-all duration-200 hover:border-blue-300 hover:bg-blue-50/50 hover:text-brand hover:-translate-y-0.5 shadow-2xs group">
        <span className="flex items-center gap-2.5 min-w-0 text-xs sm:text-sm"><Icon size={18} className="shrink-0 text-brand group-hover:scale-110 transition-transform"/><span className="truncate">{label}</span></span>
        <ChevronRight size={15} className="shrink-0 text-muted group-hover:translate-x-0.5 transition-transform"/>
      </button>)}
    </div>

    {/* Metrics Overview Grid */}
    <div className="mt-6 flex flex-wrap items-baseline justify-between gap-1">
      <h2 className="text-xl font-black tracking-tight text-[#073b70]">Workspace Overview</h2>
    </div>
    <div className="mt-2.5 grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-6">
      {metrics.map(([page,title,value,sub,Icon,tone])=> (
        <button
          key={page}
          onClick={()=>go(page)}
          className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-white via-white to-canvas/80 p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#0066b3]/50 hover:shadow-lg group shadow-2xs"
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0066b3] to-[#00a94f] opacity-0 group-hover:opacity-100 transition-opacity" />
          <span className="mb-3 flex items-start justify-between gap-1">
            <span className={`grid size-10 place-items-center rounded-xl ${iconTones[tone]} shadow-2xs group-hover:scale-110 transition-transform`}>
              <Icon size={20}/>
            </span>
            <ArrowUpRight size={18} className="mt-0.5 text-muted group-hover:text-brand transition-colors"/>
          </span>
          <span className={`block leading-none font-black text-[#073b70] tracking-tight tabular-nums ${page==='rental-info'||page==='reports'?'text-xs sm:text-sm font-extrabold':'text-2xl sm:text-3xl'}`}>
            {typeof value==='number'?String(value).padStart(2,'0'):value}
          </span>
          <span className="mt-2 block text-xs sm:text-sm leading-tight font-extrabold text-ink">{title}</span>
          <span className="mt-1.5 flex items-center gap-1.5 text-[11px] leading-tight font-bold text-muted">
            <i className={`size-2 shrink-0 rounded-full ${tone==='teal'?'bg-emerald-500':tone==='amber'?'bg-amber-500':'bg-blue-500'} animate-pulse`}/>
            {sub}
          </span>
        </button>
      ))}
    </div>

    {/* Featured Status Banners (Waiting List & Application Tracking) */}
    {waiting.length>0&&(
      <div className="mt-5 rounded-2xl border border-amber-200 bg-linear-to-r from-amber-50 via-amber-50/70 to-orange-50 p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-800">
              <Clock3 size={22}/>
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="amber">Waiting List Status</Badge>
                <span className="text-xs font-extrabold text-amber-900">Application: {waiting[0].id}</span>
              </div>
              <h3 className="mt-1 text-lg font-extrabold text-amber-950">{quarters.find(q=>q.id===waiting[0].quarter)?.name || waiting[0].title}</h3>
              <p className="mt-0.5 text-sm font-medium text-amber-900">
                You are currently <strong className="font-extrabold text-amber-950">Position #{waiting[0].waitingPosition || 3}</strong> in line for this quarter allocation.
              </p>
            </div>
          </div>
          <Button variant="primary" onClick={()=>onApplication(waiting[0])} className="bg-amber-800 text-white hover:bg-amber-900 border-none">
            Track waiting position <ArrowRight size={16}/>
          </Button>
        </div>
      </div>
    )}

    {/* Smart Match Recommendations Panel */}
    <div className="mt-6">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-xl font-black tracking-tight text-[#073b70] flex items-center gap-2">
          <Sparkles size={20} className="text-emerald-600"/> Recommended Quarters for You
        </h2>
        <TextLink onClick={()=>go('quarters')}>Explore all quarters ({quarters.length})</TextLink>
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {quarters.filter(q=>q.status==='Available').slice(0, 3).map(q => {
          const score = getQuarterMatchScore(q, profile)
          const commute = getQuarterCommuteInfo(q)
          return (
            <div key={q.id} className="relative overflow-hidden rounded-2xl border border-line bg-white p-4 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg flex flex-col justify-between group">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0066b3] via-[#073b70] to-[#00a94f]" />
              <div>
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span className="text-xs font-black text-[#073b70] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">{q.id}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-black text-emerald-800 border border-emerald-200 shadow-2xs">
                    <Sparkles size={12} className="text-emerald-600"/> {score}% Match
                  </span>
                </div>
                <h3 className="font-extrabold text-base text-ink leading-snug group-hover:text-brand transition-colors">{q.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted font-bold"><MapPin size={13} className="text-brand shrink-0"/>{q.district} · {q.building}</p>
                <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold text-blue-900 bg-gradient-to-r from-blue-50/80 to-emerald-50/50 p-2 rounded-xl border border-blue-100/80">
                  <Navigation size={13} className="text-brand shrink-0"/>
                  <span>Commute: <strong>{commute.distance}</strong> ({commute.time})</span>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs">
                <div>
                  <span className="text-[10px] text-muted font-extrabold uppercase block">Monthly Rate</span>
                  <strong className="text-brand font-black text-sm">{money(q.rental)}/mo</strong>
                </div>
                <Button variant="primary" className="text-xs! px-3! py-1.5! shadow-xs" onClick={()=>go('apply')}>
                  Apply Now <ArrowRight size={14}/>
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    </div>

    {/* Main Dashboard Panels Grid */}
    <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
      {/* Current Quarters & Agreement Expiry Card (Left Column) */}
      <Panel title="Current quarters & agreement status" action={<Badge>Active</Badge>}>
        <div className="grid gap-4 md:grid-cols-[138px_1fr]">
          <div className="relative flex min-h-28 items-center justify-center overflow-hidden rounded-xl bg-blue-50 text-brand">
            <House size={32}/>
            <img src={image} alt="Illustrative quarters exterior" className="absolute inset-0 size-full object-cover object-[76%_50%]" onError={e=>e.currentTarget.hidden=true}/>
          </div>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
              <h3 className="text-base font-extrabold text-[#073b70]">{current.name}</h3>
              <Badge tone="green">Verified Inspection</Badge>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-muted font-bold"><MapPin size={14}/>{current.building} · {current.unit}</p>
            <span className="mt-1 block text-[11px] font-extrabold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 w-fit">
              Verified by Anusha Rodrigo (RTOM) on 2025-02-15
            </span>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3 sm:grid-cols-3">
              {[
                ['Monthly rental',money(current.rental)],
                ['Allocated on',date(allocated)],
                ['Agreement expiry',date(expiry)],
              ].map(([k,v])=><div key={k}><div className="text-muted text-[11px] font-extrabold uppercase">{k}</div><div className="mt-0.5 font-black text-xs sm:text-sm text-ink">{v}</div></div>)}
            </div>
          </div>
        </div>

        {/* Utility Metering & Water Leak Sensor Widget (Admin Portal Integration) */}
        <div className="mt-3.5 rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50/90 to-emerald-50/70 p-3 text-xs text-blue-950 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
          <div className="flex items-center gap-2 font-bold">
            <span className="text-base">🚰</span>
            <span>Monthly Utility Metering: <strong>18 m³ Water</strong> · <strong>340 kWh Electricity</strong></span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-900 border border-emerald-300">
            <CheckCircle2 size={12}/> Meter Status Normal
          </span>
        </div>

        {/* Renewal Reminder Banner */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-50/70 p-3 text-xs sm:text-sm font-bold text-blue-900 border border-blue-100">
          <span className="flex items-center gap-2">
            <FileSignature size={17} className="text-brand shrink-0"/>
            Agreement status: <strong>{daysUntilExpiry} days remaining</strong> ({date(expiry)})
          </span>
          <TextLink onClick={()=>go('agreements')}>Check renewal options</TextLink>
        </div>

        <div className="mt-4 flex flex-wrap justify-between items-center border-t border-line pt-3">
          <TextLink onClick={()=>go('allocation')}>View full allocation details</TextLink>
          <Button variant="ghost" onClick={()=>go('maintenance')}><Wrench size={15}/>Report maintenance</Button>
        </div>
      </Panel>

      {/* Right Column Panels Stacked */}
      <div className="grid gap-4">
        {/* Active Applications Tracker Panel */}
        <Panel title="Current application status & approval stage" action={<TextLink onClick={()=>go('applications')}>All applications ({applications.length})</TextLink>}>
          {activeApps.length ? (
            <div className="space-y-3">
              {activeApps.slice(0, 2).map(app => (
                <div key={app.id} className="rounded-2xl border border-line bg-canvas p-4 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-extrabold text-brand text-xs">{app.id}</span>
                    <Badge>{app.status}</Badge>
                  </div>
                  <h4 className="mt-1.5 text-sm font-black text-[#073b70]">{app.title}</h4>
                  <p className="mt-1 text-xs text-muted font-medium">Stage: <strong className="text-[#0066b3]">{app.approvalStage || 'Regional Review'}</strong> · Submitted on {date(app.submitted || app.created)}</p>
                  <div className="mt-3 flex items-center gap-1.5">
                    {['Submitted', 'RTOM Review', 'GM Review', 'Chief Signoff'].map((st, idx) => {
                      const currentIdx = app.status === 'Submitted' ? 0 : app.status === 'Under Review' ? 1 : app.status === 'Pending Approval' ? 2 : 1
                      const isPassed = idx <= currentIdx
                      return (
                        <div key={st} className="flex-1 flex flex-col gap-1">
                          <div className={`h-1.5 rounded-full ${isPassed ? 'bg-[#00a94f]' : 'bg-line'}`}/>
                          <span className="text-[10px] font-extrabold text-muted truncate">{st}</span>
                        </div>
                      )
                    })}
                  </div>
                  <div className="mt-3 flex justify-end">
                    <Button variant="ghost" className="px-2! text-xs!" onClick={() => onApplication(app)}>Track progress <ArrowRight size={14}/></Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-canvas p-6 text-center">
              <ClipboardList className="mx-auto mb-1 text-muted" size={26}/>
              <p className="text-xs font-bold text-muted">No applications currently under review.</p>
              <Button variant="ghost" className="mt-2 text-xs!" onClick={() => go('quarters')}>Browse available quarters</Button>
            </div>
          )}
        </Panel>
      </div>

      {/* Monthly Rental Deduction Summary & Visual Breakdown (Spans 2 columns cleanly) */}
      <Panel title="Monthly rental deduction summary & category rules" className="lg:col-span-2" action={<TextLink onClick={()=>go('payments')}>Payment history</TextLink>}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-4">
          <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50 via-white to-slate-50 p-4 relative overflow-hidden shadow-xs hover:border-blue-300 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted font-extrabold uppercase tracking-wider">Base Rent</span>
              <span className="grid size-8 place-items-center rounded-xl bg-blue-100 text-brand">
                <Wallet size={18}/>
              </span>
            </div>
            <div className="mt-3 text-2xl font-black text-[#073b70]">{money(current.rental)}</div>
            <div className="mt-1.5 text-xs font-extrabold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 size={13}/> {current.building}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 via-white to-slate-50 p-4 relative overflow-hidden shadow-xs hover:border-emerald-300 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted font-extrabold uppercase tracking-wider">Next Deduction</span>
              <span className="grid size-8 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
                <CalendarDays size={18}/>
              </span>
            </div>
            <div className="mt-3 text-2xl font-black text-emerald-950">{date(due)}</div>
            <div className="mt-1.5 text-xs font-extrabold text-emerald-700 flex items-center gap-1">
              <TrendingUp size={13}/> Scheduled in next payroll
            </div>
          </div>

          <div className="rounded-2xl border border-purple-200/80 bg-gradient-to-br from-purple-50 via-white to-slate-50 p-4 relative overflow-hidden shadow-xs hover:border-purple-300 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted font-extrabold uppercase tracking-wider">Category Rate</span>
              <span className="grid size-8 place-items-center rounded-xl bg-purple-100 text-purple-800">
                <FileText size={18}/>
              </span>
            </div>
            <div className="mt-3 text-lg font-black text-purple-950 truncate">{profile['Applicable Rental Category']}</div>
            <div className="mt-1.5 text-xs font-extrabold text-purple-700 flex items-center gap-1">
              <span>{profile['Rental Percentage']}% Deduction Rule</span>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 via-white to-slate-50 p-4 relative overflow-hidden shadow-xs hover:border-amber-300 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted font-extrabold uppercase tracking-wider">Payroll Link</span>
              <span className="grid size-8 place-items-center rounded-xl bg-amber-100 text-amber-800">
                <ShieldCheck size={18}/>
              </span>
            </div>
            <div className="mt-3 flex items-center gap-1.5">
              <Badge tone="blue">SLT Payroll Sync Active</Badge>
            </div>
            <div className="mt-1.5 text-xs font-extrabold text-slate-600">
              Auto-reconciled with HR & Finance
            </div>
          </div>
        </div>

        {/* Creative Rental Deduction Trend & Log Card */}
        <div className="rounded-2xl border border-line p-5 bg-gradient-to-br from-white via-[#f8fafc] to-[#f0f7ff] shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#073b70] flex items-center gap-2">
                <TrendingUp size={16} className="text-brand"/> Payroll Rental Deduction Trend
              </h4>
              <p className="text-xs text-muted font-medium mt-0.5">SLT Payroll automatic monthly deduction cycle</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="size-2.5 rounded-full bg-[#0066b3] inline-block shadow-xs"/> Processed
              </span>
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="size-2.5 rounded-full bg-[#00a94f] inline-block shadow-xs"/> Current Active
              </span>
            </div>
          </div>

          <div className="relative pt-2 pb-1">
            <div className="flex items-end justify-between gap-3 h-44 px-2">
              {recentPayments.map((p, idx) => {
                const amount = deductionTotal(p)
                const heightPct = Math.max(30, Math.min(95, (amount / maxPayment) * 90))
                const isCurrent = idx === recentPayments.length - 1
                return (
                  <div key={p.id} className="flex-1 flex flex-col items-center justify-end h-full group relative">
                    {/* Amount Tooltip Badge */}
                    <div className="mb-2 rounded-lg bg-[#073b70] px-2 py-1 text-[11px] font-extrabold text-white shadow-md transition-all group-hover:scale-110">
                      {money(amount)}
                    </div>
                    {/* Visual Pillar Container */}
                    <div className="w-full max-w-[56px] rounded-2xl bg-canvas p-1 border border-line shadow-inner flex flex-col justify-end h-full">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-xl transition-all duration-300 group-hover:brightness-110 shadow-sm ${
                          isCurrent
                            ? 'bg-gradient-to-t from-[#00a94f] via-[#05874c] to-[#34d399]'
                            : 'bg-gradient-to-t from-[#073b70] via-[#0066b3] to-[#38bdf8]'
                        }`}
                      />
                    </div>
                    {/* Month Label */}
                    <span className="mt-2 text-xs font-extrabold text-slate-700">
                      {date(p.month, { month: 'short' })}
                    </span>
                    <span className="text-[10px] font-semibold text-muted">
                      {date(p.month, { year: '2-digit' })}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between text-xs font-bold text-muted border-t border-line pt-3 gap-2">
            <span className="flex items-center gap-1 text-[#073b70]">
              <ShieldCheck size={14} className="text-brand"/> Official Sri Lanka Telecom Deduction Ledger
            </span>
            <TextLink onClick={()=>go('payments')}>View full statement breakdown →</TextLink>
          </div>
        </div>
      </Panel>
    </div>
  </>
}