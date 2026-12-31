import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, ArrowRight, Bell, Briefcase, CalendarDays, Camera, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Download, Edit3, Eye, FileSignature, FileText, House, Mail, MapPin, Megaphone, Phone, Plus, RefreshCw, ShieldCheck, Sparkles, TrendingUp, User, Users, Wallet, Wrench } from 'lucide-react'
import { agreementRef, allocated, current, date, deductionTotal, documentCategories, docSeed, employeeAppointments, due, expiry, handoversSeed, image, iso, makeRecord, money, noticeCategories, noticeSeed, payments, profileSeed, quarters, renovationsSeed, shift, time, unique } from './portal-data'
import type { DocumentItem, Go, Notice, Page, Profile, RecordItem } from './portal-data'
import { Area, Badge, Button, card, download, Empty, Facts, Field, Files, Heading, Modal, OfficialDocumentLetterhead, Panel, SearchBox, Select, Table } from './portal-ui'

const groups = [
  ['Personal information', ['Employee ID', 'Full Name', 'NIC Number', 'Date of Birth', 'Gender', 'Email Address', 'Contact Number', 'Residential Address']],
  ['Employment information', ['Department', 'Designation', 'Employee Grade', 'Employment Type', 'Date of Joining', 'Regional Office', 'Workplace Location', 'Employment Status']],
  ['Family information', ['Marital Status', 'Number of Family Members', 'Dependents', 'Emergency Contact Person', 'Emergency Contact Number']],
] as const

const editable = ['Email Address', 'Contact Number', 'Residential Address', 'Emergency Contact Person', 'Emergency Contact Number'] as const

function ProfileDetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas/70 px-3.5 py-2.5 transition-colors hover:border-blue-200 hover:bg-blue-50/40">
      <span className="text-xs font-bold text-slate-500 shrink-0 uppercase tracking-wider">{label}</span>
      <strong className="text-xs sm:text-sm font-black text-ink truncate text-right max-w-[65%]" title={value || 'Not provided'}>
        {value || 'Not provided'}
      </strong>
    </div>
  )
}

export function ProfileView({ profile, setProfile, avatar, setAvatar, toast, go }: { profile: Profile; setProfile: (p: Profile) => void; avatar: string; setAvatar: (a: string) => void; toast: (m: string) => void; go: Go }) {
  const [draft, setDraft] = useState(profile)
  const [edit, setEdit] = useState(false)
  const [activeTab, setActiveTab] = useState<'personal' | 'employment' | 'family' | 'eligibility'>('personal')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const filledCount = Object.values(profile).filter(v => v && v !== 'Not provided').length
  const totalCount = Object.keys(profile).length
  const progress = Math.round((filledCount / totalCount) * 100)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const next = { ...profile }
    for (const key of editable) {
      next[key] = (draft[key] || '').trim()
    }
    if (!next['Contact Number'] || !next['Email Address']) {
      toast('Enter an email address and contact number.')
      return
    }
    setProfile(next)
    setEdit(false)
    toast('Profile contact details updated successfully.')
  }

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast('Please choose a photo under 5 MB.')
        return
      }
      setAvatar(URL.createObjectURL(file))
      toast('Profile photo updated successfully.')
    }
  }

  const tabButtons = [
    { id: 'personal', label: 'Personal Details', icon: User },
    { id: 'employment', label: 'Employment & Grade', icon: Briefcase },
    { id: 'family', label: 'Family & Emergency', icon: Users },
    { id: 'eligibility', label: 'Housing & Eligibility', icon: ShieldCheck },
  ] as const

  return (
    <>
      <Heading
        title="My Employee Profile"
        description="Official SLTMOBITEL HR Personnel File & Quarters Eligibility Record"
        action={
          <div className="flex flex-wrap gap-2">
            {!edit ? (
              <>
                <Button variant="secondary" onClick={() => go('eligibility')}>
                  <ShieldCheck size={16} /> Quarters Rules
                </Button>
                <Button variant="primary" onClick={() => { setDraft(profile); setEdit(true) }}>
                  <Edit3 size={16} /> Edit Contact Info
                </Button>
              </>
            ) : (
              <Button variant="secondary" onClick={() => setEdit(false)}>
                Cancel Editing
              </Button>
            )}
          </div>
        }
      />

      {/* Top Creative Profile Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#062447] via-[#073b70] to-[#044230] p-6 sm:p-8 text-white shadow-xl mb-6">
        <div className="absolute top-0 left-4 right-4 h-1.5 rounded-full bg-gradient-to-r from-[#0066b3] via-[#5ce09b] to-[#00a94f] pointer-events-none" />

        {/* Background Decorative Pattern */}
        <div className="absolute -right-12 -bottom-12 size-72 rounded-full bg-white/5 blur-2xl pointer-events-none" />
        <div className="absolute left-1/3 -top-12 size-48 rounded-full bg-emerald-500/10 blur-xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-center md:items-start gap-6 z-10">
          {/* Avatar Container with Upload Overlay */}
          <div className="relative shrink-0 text-center group">
            <span className="grid size-32 place-items-center overflow-hidden rounded-full border-4 border-white/90 bg-gradient-to-br from-blue-100 to-emerald-100 font-black text-4xl text-[#073b70] shadow-2xl ring-4 ring-blue-400/30">
              {avatar ? <img src={avatar} alt="Profile photo" className="size-full object-cover" /> : profile['Full Name'].split(' ').map(p => p[0]).slice(0, 2).join('')}
            </span>
            <input type="file" ref={fileInputRef} accept="image/png,image/jpeg" className="hidden" onChange={handlePhotoSelect} />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-xs text-white"
              title="Change Profile Photo"
            >
              <Camera size={24} />
              <span className="text-[10px] font-black mt-1">Change Photo</span>
            </button>
            <span className="absolute bottom-1 right-1 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white border-2 border-white shadow-md">
              <span className="size-1.5 rounded-full bg-white animate-pulse" /> Verified
            </span>
          </div>

          <div className="flex-1 min-w-0 text-center md:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="font-mono text-xs font-black bg-white/15 px-3 py-1 rounded-full border border-white/20 text-[#5ce09b] backdrop-blur-xs">
                🆔 {profile['Employee ID']}
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-[#abedd0] border border-emerald-400/30 backdrop-blur-xs">
                {profile['Employment Status']}
              </span>
              <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-extrabold text-blue-200 border border-blue-400/30 backdrop-blur-xs">
                Grade: {profile['Employee Grade']}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white truncate">{profile['Full Name']}</h2>
            <p className="text-sm font-semibold text-blue-100/90 truncate">
              {profile.Designation} <span className="opacity-40">·</span> {profile.Department}
            </p>

            {/* Profile Progress Meter */}
            <div className="pt-2 max-w-md">
              <div className="flex items-center justify-between text-xs font-extrabold text-blue-200 mb-1">
                <span>Profile Completion Score</span>
                <span className="text-[#5ce09b]">{progress}% Complete</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden p-0.5">
                <div className="h-full rounded-full bg-gradient-to-r from-[#5ce09b] to-[#00a94f] transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 border-t border-white/15 pt-4 text-xs">
              <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-xs border border-white/10">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-200 block">Workstation</span>
                <strong className="text-white font-extrabold truncate block mt-0.5">{profile['Workplace Location']}</strong>
              </div>
              <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-xs border border-white/10">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-200 block">Regional Office</span>
                <strong className="text-white font-extrabold truncate block mt-0.5">{profile['Regional Office']}</strong>
              </div>
              <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-xs border border-white/10">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-200 block">Rental Rate</span>
                <strong className="text-[#5ce09b] font-extrabold truncate block mt-0.5">{profile['Rental Percentage']}% Salary Deduction</strong>
              </div>
              <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-xs border border-white/10">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-200 block">Joining Date</span>
                <strong className="text-white font-extrabold truncate block mt-0.5">{profile['Date of Joining']}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs for Creative Profile View */}
      {!edit && (
        <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-line pb-3">
          {tabButtons.map(tab => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black transition-all cursor-pointer ${
                  active
                    ? 'bg-[#073b70] text-white shadow-md ring-2 ring-blue-300/40'
                    : 'bg-white border border-line text-slate-700 hover:bg-blue-50 hover:text-brand'
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            )
          })}
        </div>
      )}

      {/* Main Profile Details Section */}
      <form onSubmit={handleSave} className="space-y-5">
        {edit ? (
          <div className="space-y-5">
            {groups.map(([title, keys]) => (
              <Panel key={title} title={title}>
                <div className="grid gap-4 sm:grid-cols-2">
                  {keys.map(k => {
                    const isEditable = editable.some(key => key === k)
                    return isEditable ? (
                      <Field
                        label={k}
                        key={k}
                        value={draft[k] || ''}
                        required={k === 'Email Address' || k === 'Contact Number'}
                        type={k === 'Email Address' ? 'email' : k.endsWith('Number') ? 'tel' : 'text'}
                        onChange={e => setDraft({ ...draft, [k]: e.target.value })}
                      />
                    ) : (
                      <ProfileDetailRow key={k} label={k} value={profile[k]} />
                    )
                  })}
                </div>
              </Panel>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
                  <Camera size={16} /> Choose Photo
                </Button>
                <span className="text-xs text-muted font-semibold">Max 5 MB (JPG/PNG)</span>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setEdit(false)}>Cancel</Button>
                <Button variant="primary" type="submit">
                  <Check size={16} /> Save Changes
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            {activeTab === 'personal' && (
              <Panel title="Personal Information & Identification" subtitle="Official personnel identification record on SLTMOBITEL HR Database">
                <div className="grid gap-3 sm:grid-cols-2">
                  {groups[0][1].map(k => (
                    <ProfileDetailRow key={k} label={k} value={profile[k]} />
                  ))}
                </div>
              </Panel>
            )}

            {activeTab === 'employment' && (
              <Panel title="Employment Details & Service Grade" subtitle="Workstation appointment and regional office assignment">
                <div className="grid gap-3 sm:grid-cols-2">
                  {groups[1][1].map(k => (
                    <ProfileDetailRow key={k} label={k} value={profile[k]} />
                  ))}
                </div>
              </Panel>
            )}

            {activeTab === 'family' && (
              <Panel title="Family & Emergency Contact Records" subtitle="Next of kin details for official quarters occupancy registration">
                <div className="grid gap-3 sm:grid-cols-2">
                  {groups[2][1].map(k => (
                    <ProfileDetailRow key={k} label={k} value={profile[k]} />
                  ))}
                </div>
              </Panel>
            )}

            {activeTab === 'eligibility' && (
              <Panel title="Housing Eligibility & Scale Matrix" subtitle="Calculated quarters priority score based on SLT housing policy">
                <div className="grid gap-4 sm:grid-cols-2">
                  <ProfileDetailRow label="Applicable Rental Category" value={profile['Applicable Rental Category']} />
                  <ProfileDetailRow label="Monthly Payroll Deduction Rate" value={`${profile['Rental Percentage']}% Salary Deduction`} />
                  <ProfileDetailRow label="Current Quarter Allocation" value={current.name} />
                  <ProfileDetailRow label="Current Housing Building" value={current.building} />
                  <ProfileDetailRow label="Allocated Unit Number" value="SLT-Q-001-U01" />
                  <ProfileDetailRow label="Lease Expiry Date" value={date(new Date(`${iso(expiry)}T00:00:00Z`))} />
                </div>
              </Panel>
            )}
          </div>
        )}
      </form>
    </>
  )
}

export function Eligibility({ profile }: { profile: Profile }) {
  return (
    <>
      <Heading title="Eligibility & Rental Information" description="Official SLTMOBITEL accommodation rules and rental category breakdown" />
      <div className="grid gap-4 lg:grid-cols-3 mb-6">
        <Panel title="Non-Popular Area Residence" action={<Badge tone="blue">5% Rate</Badge>}>
          <div className="space-y-2">
            <strong className="text-2xl font-black text-[#073b70]">5% Deduction</strong>
            <p className="text-xs text-muted leading-relaxed font-medium">Applicable for official SLT staff quarters located in designated non-popular regional workstations (e.g. Jaffna, Batticaloa, Kurunegala).</p>
            <div className="rounded-xl bg-blue-50 p-3 text-xs font-bold text-blue-900 border border-blue-200 mt-2">
              Rule basis: Regional location category (not based on salary formula).
            </div>
          </div>
        </Panel>

        <Panel title="Normal Residence Category" action={<Badge tone="green">10% Rate</Badge>}>
          <div className="space-y-2">
            <strong className="text-2xl font-black text-emerald-800">10% Deduction</strong>
            <p className="text-xs text-muted leading-relaxed font-medium">Standard baseline rental deduction percentage for official executive and non-executive quarters in standard urban centers.</p>
            <div className="rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-900 border border-emerald-200 mt-2">
              Rule basis: Standard approved category rate.
            </div>
          </div>
        </Panel>

        <Panel title="Husband & Wife Category" action={<Badge tone="amber">12% Rate</Badge>}>
          <div className="space-y-2">
            <strong className="text-2xl font-black text-amber-900">12% Deduction</strong>
            <p className="text-xs text-muted leading-relaxed font-medium">Joint quarters category rule for employee couples subject to authorized SLT policy and Admin configuration.</p>
            <div className="rounded-xl bg-amber-50 p-3 text-xs font-bold text-amber-900 border border-amber-200 mt-2">
              Rule basis: Approved spouse accommodation category.
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="My Applicable Accommodation Eligibility Status" action={<Badge tone="green">Verified Active</Badge>}>
        <Facts items={[
          ['Employee Service ID', profile['Employee ID']],
          ['Full Employee Name', profile['Full Name']],
          ['Employee Grade', profile['Employee Grade']],
          ['Current Workstation', profile['Workplace Location']],
          ['Applicable Category Rate', `${profile['Rental Percentage']}% (${profile['Applicable Rental Category']})`],
          ['Eligible Quarters Categories', 'Category A Executive, Category B Senior Staff'],
          ['Permanent Residence Threshold', 'Eligible (> 50 km distance verified)'],
          ['Policy Reference', 'SLT Quarters Administrative Policy Manual 2025 Section 4.2'],
        ]} />
      </Panel>
    </>
  )
}

export function Allocation({ go, agreement, renewals, onDoc, onRenew, onRecord, onMaintenance }: { go: Go; agreement: boolean; renewals: RecordItem[]; onDoc: (id: string) => void; onRenew: (r: RecordItem) => void; onRecord: (r: RecordItem) => void; onMaintenance: () => void }) {
  const [request, setRequest] = useState(false), [reason, setReason] = useState(''), [details, setDetails] = useState(false)
  const days = Math.round((new Date(`${iso(expiry)}T00:00:00Z`).getTime() - new Date(`${iso(shift())}T00:00:00Z`).getTime()) / 86400000)
  const active = renewals.some(r => ['Submitted', 'Under Review', 'Approved'].includes(r.status))
  const info: [string, string][] = [
    ['Quarters Reference ID', current.id],
    ['Allocation Reference', 'ALC-SLT-Q001-024'],
    ['Building & Unit', `${current.building} · ${current.unit}`],
    ['Location & District', `${current.district} (${current.region})`],
    ['RTOM Jurisdiction', current.rtom || 'Colombo HQ'],
    ['Allocation Date', date(allocated)],
    ['Monthly Rental', money(current.rental)],
    ['Agreement Start Date', date(allocated)],
    ['Agreement Expiry Date', date(expiry)],
    ['Rental Rate Category', current.rentalCategory || 'Normal Category (10%)'],
  ]

  return <><Heading title={agreement ? 'Agreements & Renewals' : 'My Accommodation'} description="Manage current SLT staff quarters allocation, lease agreements, and occupancy details" />
    <div className="mb-4 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950"><CalendarDays className="shrink-0 text-amber-800" size={20} /><strong>{days > 0 ? `${days} days remaining on your active quarters agreement` : 'Agreement has ended'} · Expiry Date: {date(expiry)}</strong></div>

    <Panel title={agreement ? 'Current Rental Agreement' : current.name} subtitle={agreement ? agreementRef : `${current.id} · Quarters Allocation`} action={<Badge>Active & Verified</Badge>}>
      {!agreement && <div className="relative mb-4 grid h-40 place-items-center overflow-hidden rounded-xl bg-blue-50 text-brand"><House size={30} /><img src={image} alt="Staff residence" className="absolute inset-0 size-full object-cover object-[center_57%]" onError={e => e.currentTarget.hidden = true} /><span className="absolute right-2 bottom-2 rounded-md bg-[#142540] px-2.5 py-1 text-xs text-white font-bold">SLT Executive Accommodation</span></div>}
      <Facts items={agreement ? [['Agreement Reference', agreementRef], ['Quarters Name', current.name], ...info.slice(5), ['Renewal Status', renewals[0]?.status || 'Not requested']] : info} />
      <div className="mt-5 flex flex-wrap gap-2">{agreement ? <><Button onClick={() => onDoc('agreement')}><Eye size={15} /> View Agreement</Button><Button onClick={() => download('sample-rental-agreement.txt', `${agreementRef}\n${current.name}\n${date(allocated)} to ${date(expiry)}\n${money(current.rental)} per month.`)}><Download size={16} />Download Agreement PDF</Button><Button variant="primary" disabled={active} onClick={() => setRequest(true)}>Request Renewal</Button></> : <><Button onClick={() => setDetails(true)}><Eye size={15} /> View Allocation Details</Button><Button onClick={() => onDoc('letter')}><Eye size={15} /> View Allocation Letter</Button><Button onClick={() => onDoc('agreement')}><Eye size={15} /> View Agreement</Button><Button onClick={() => go('payments')}><Eye size={15} /> View Deduction Ledger</Button><Button variant="primary" onClick={onMaintenance}>Report Maintenance</Button></>}</div>
    </Panel>

    {!agreement && (
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Occupancy & Handover Status">
          <div className="space-y-3">
            <Facts items={[
              ['Vacation Notice Date', date(handoversSeed[0].fields['Notice Submission Date'])],
              ['Inspection Officer', handoversSeed[0].fields['Inspection Officer']],
              ['Fittings Checklist', handoversSeed[0].fields['Fittings Checklist']],
              ['Utility Bills Clearance', handoversSeed[0].fields['Utility Clearance']],
              ['Handover Status', handoversSeed[0].fields['Handover Acceptance']],
            ]} />
            <div className="flex flex-wrap gap-2 pt-2 border-t border-line">
              <Button onClick={() => go('handover')}>Manage Handover Request</Button>
              <Button onClick={() => go('transfers')}>Request Quarters Transfer</Button>
            </div>
          </div>
        </Panel>

        <Panel title="Accommodation History">
          <Facts items={[
            ['Current Quarters', current.name],
            ['Occupancy Period', `${date(allocated)} – Present`],
            ['Agreement Expiry', date(expiry)],
            ['Status', 'Current Active Tenant'],
          ]} />
        </Panel>
      </div>
    )}

    {agreement && <Panel title="Agreement Renewal History" className="mt-4">{renewals.length ? <Table headers={['Reference', 'Submitted', 'Status', 'Actions']} rows={renewals.map(r => [r.id, date(r.created), <Badge>{r.status}</Badge>, <Button aria-label="Track renewal" onClick={() => onRecord(r)}><Eye size={15} /></Button>])} /> : <Empty title="No renewal requests" description="If you submit a lease renewal request, it will appear here." />}</Panel>}
    {request && <Modal title="Request Lease Renewal" close={() => setRequest(false)}><form className="grid gap-3" onSubmit={e => { e.preventDefault(); if (reason.trim()) { onRenew(makeRecord('RNW', `Renewal for ${current.name}`, { 'Agreement reference': agreementRef, Reason: reason.trim() })); setRequest(false); setReason('') } }}><Area label="Reason for renewal" required value={reason} onChange={setReason} /><Button type="submit" variant="primary">Submit Renewal Request</Button></form></Modal>}
    {details && <Modal title="Allocation Details" close={() => setDetails(false)}><Facts items={info} /></Modal>}
  </>
}

export function Payments() {
  const [month, setMonth] = useState(''), [year, setYear] = useState(''), [status, setStatus] = useState('')
  const [record, setRecord] = useState<typeof payments[number] | null>(null)
  const months = Array.from({ length: 12 }, (_, i) => date(new Date(2020, i, 1), { month: 'long' }))
  const shown = payments.filter(p => (!month || date(p.month, { month: 'long' }) === month) && (!year || String(p.month.getFullYear()) === year) && (!status || p.status === status))

  return <><Heading title="Rental Deductions & Financial Ledger" description="Official SLTMOBITEL payroll rental deduction ledger and calculation breakdown" />

    {/* Payroll Mismatch Exception Alert */}
    <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50/80 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-900">
          <AlertTriangle size={20} />
        </span>
        <div>
          <strong className="block text-sm font-extrabold text-amber-950">Payroll Integration Notice: March 2025 Reconciliation</strong>
          <p className="text-xs text-amber-900 font-medium mt-0.5">Your monthly deduction of {money(current.rental)} was posted & reconciled under OB Reference OB-EXEC-202503-091.</p>
        </div>
      </div>
      <Badge tone="green">Reconciled</Badge>
    </div>

    <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[['Monthly Base Rental', money(current.rental)], ['Next Payroll Date', date(due)], ['Payroll Group', 'Executive Payroll'], ['Posting Status', 'Active & Reconciled']].map(([label, val]) => <div key={label} className={`${card} p-4`}><Wallet size={19} className="mb-3 text-brand" /><p className="text-muted text-xs font-bold uppercase">{label}</p><strong className="mt-1 block text-lg font-black text-ink">{val}</strong></div>)}
    </div>

    <Panel title="Payroll Deduction Transaction History">
      <div className="mb-4 grid gap-3 sm:grid-cols-3"><Select label="Month" value={month} onChange={setMonth} options={months} placeholder="All months" /><Select label="Year" value={year} onChange={setYear} options={unique(payments.map(p => String(p.month.getFullYear())))} placeholder="All years" /><Select label="Status" value={status} onChange={setStatus} options={unique(payments.map(p => p.status))} placeholder="All statuses" /></div>
      {shown.length ? <Table headers={['OB Reference', 'Payroll Month', 'Category Rate', 'Net Deduction', 'Payroll Posting Status', 'Actions']} rows={shown.map(p => [
        <strong key={p.id} className="text-brand font-black">{p.ref}</strong>,
        date(p.month, { month: 'long', year: 'numeric' }),
        '10% Normal Rate',
        <strong key={p.id} className="text-ink">{money(deductionTotal(p))}</strong>,
        <Badge key={p.id} tone="green">{p.status}</Badge>,
        <div key={p.id} className="flex flex-wrap gap-1 justify-end">
          <Button aria-label={`View calculation breakdown for ${p.id}`} title="View Calculation Breakdown" onClick={() => setRecord(p)}><Eye size={15} /></Button>
          <Button aria-label="Statement PDF" title="Download Statement PDF" onClick={() => download(`Statement-${p.ref}.txt`, `SLTMOBITEL Payroll Statement\nRef: ${p.ref}\nMonth: ${date(p.month, { month: 'long', year: 'numeric' })}\nAmount: ${money(deductionTotal(p))}`)}>
            <Download size={14} />
          </Button>
        </div>
      ])} /> : <Empty title="No records for these filters" description="Change the month, year or status." action={<Button onClick={() => { setMonth(''); setYear(''); setStatus('') }}>Clear filters</Button>} />}
    </Panel>

    {record && <Modal title={`Rental Calculation Breakdown — ${record.ref}`} close={() => setRecord(null)}>
      <Facts items={[
        ['OB Reference', record.ref],
        ['Payroll Month', date(record.month, { month: 'long', year: 'numeric' })],
        ['Base Monthly Rental', money(record.base)],
        ['Category Percentage', '10% (Normal Staff Category)'],
        ['Adjustments', money(record.adjustment)],
        ['Refunds', money(record.refund)],
        ['Net Deducted Amount', money(deductionTotal(record))],
        ['Payroll Posting Status', record.status],
        ['SLT Payroll Engine Sync', 'Automated Executive Payroll File Transmission']
      ]} />
    </Modal>}
  </>
}

export function DocumentView({ docs, save, open, toast }: { docs: DocumentItem[]; save: (d: DocumentItem) => void; open: (id: string) => void; toast: (m: string) => void }) {
  const [form, setForm] = useState(false), [category, setCategory] = useState(''), [filter, setFilter] = useState(''), [status, setStatus] = useState(''), [files, setFiles] = useState<File[]>([]), [replace, setReplace] = useState<DocumentItem | null>(null), [error, setError] = useState('')
  const [query, setQuery] = useState(''), [fileType, setFileType] = useState(''), [year, setYear] = useState('')
  const uploadOptions = ['Employee Documents', 'Application Documents', 'Approval Letters', 'Offer Letters', 'Quarters Agreements', 'Allocation Documents', 'Handover Documents', 'Rental Statements', 'Rejection Notices', 'Maintenance Documents', 'Renovation Documents', 'Other Supporting Documents']
  const typeOf = (d: DocumentItem) => d.file ? (/\.pdf$/i.test(d.file.name) ? 'PDF' : 'Image') : 'Official Letterhead'
  const list = docs.filter(d => (!filter || d.category === filter) && (!status || d.status === status) && (!fileType || typeOf(d) === fileType) && (!year || d.created.slice(0, 4) === year) && `${d.title} ${d.category}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => b.created.localeCompare(a.created))

  return <><Heading title="My Documents" description="Digital repository for application letters, official offer documents, agreements, and statements" action={<Button variant="primary" onClick={() => { setReplace(null); setCategory(''); setFiles([]); setError(''); setForm(true) }}><Plus size={17} />Upload Document</Button>} />
    <Panel title="Digital Document Repository"><div className="mb-4 grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-5"><SearchBox value={query} onChange={setQuery} placeholder="Search documents" /><Select label="Category" value={filter} onChange={setFilter} options={documentCategories} placeholder="All categories" /><Select label="Status" value={status} onChange={setStatus} options={unique(docs.map(d => d.status))} placeholder="All statuses" /><Select label="File Type" value={fileType} onChange={setFileType} options={['PDF', 'Image', 'Official Letterhead']} placeholder="All types" /><Select label="Year" value={year} onChange={setYear} options={unique(docs.map(d => d.created.slice(0, 4)))} placeholder="All years" /></div>
      {list.length ? <Table headers={['Document Title', 'Category', 'Issued/Uploaded Date', 'Status', 'Expiry', 'Actions']} rows={list.map(d => [
        <strong key={d.id} className="text-ink max-w-[200px] sm:max-w-[300px] truncate block" title={d.title}>{d.title}</strong>,
        <span key={`${d.id}-cat`} className="max-w-[160px] truncate block" title={d.category}>{d.category}</span>,
        date(d.created),
        <Badge key={d.id}>{d.status}</Badge>,
        d.expiry ? date(d.expiry) : '—',
        <div key={d.id} className="flex flex-wrap gap-1 justify-end">
          <Button aria-label={`View ${d.title}`} title="View document" onClick={() => open(d.id)}><Eye size={15} /></Button>
          <Button aria-label={`Download ${d.title}`} title="Download" onClick={() => download(d.file?.name || `${d.id}.txt`, d.file || d.text || '')}><Download size={16} /></Button>
          {['Pending', 'Rejected', 'Expired'].includes(d.status) && <Button onClick={() => { setReplace(d); setCategory(d.category); setFiles([]); setError(''); setForm(true) }}>Replace</Button>}
        </div>
      ])} /> : <Empty title="No matching documents" description="Change your filters to see more documents." />}
    </Panel>
    {form && <Modal title={replace ? 'Replace Document' : 'Upload Document'} close={() => setForm(false)}><form className="grid gap-4" onSubmit={e => { e.preventDefault(); if (!category || !files.length) { setError('Choose a document category and add a file.'); return } if (replace && files.length > 1) { setError('Select one replacement file.'); return } files.forEach(f => save({ id: replace?.id || crypto.randomUUID(), title: f.name, category, status: 'Pending Verification', created: iso(shift()), file: f })); setForm(false); toast('Document added.') }}><Select label="Document category" required value={category} onChange={setCategory} options={uploadOptions} /><Files files={files} setFiles={setFiles} />{error && <p role="alert" className="text-red-800 font-bold">{error}</p>}<Button type="submit" variant="primary">Save Document</Button></form></Modal>}
  </>
}

export function DocumentDetail({ doc, close }: { doc: DocumentItem; close: () => void }) {
  const [url, setUrl] = useState('')
  const [showLetterhead, setShowLetterhead] = useState(true)
  useEffect(() => { if (!doc.file) return; const object = URL.createObjectURL(doc.file); setUrl(object); return () => URL.revokeObjectURL(object) }, [doc.file])
  const isImage = doc.file && /\.(jpe?g|png)$/i.test(doc.file.name)

  return <Modal title={doc.title} close={close}>
    <div className="mb-4 flex flex-wrap justify-between items-center gap-2 border-b border-line pb-2">
      <Badge>{doc.status}</Badge>
      <Button variant="secondary" className="text-xs! px-2.5!" onClick={() => setShowLetterhead(!showLetterhead)}>
        {showLetterhead ? 'Show Plain Text' : 'Export Official SLTMOBITEL Letterhead'}
      </Button>
    </div>
    {showLetterhead ? (
      <OfficialDocumentLetterhead title={doc.title} refNo={doc.id} dateStr={date(doc.created)}>
        <p className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-800">{doc.text || `Official SLTMOBITEL Document: ${doc.title}`}</p>
      </OfficialDocumentLetterhead>
    ) : doc.text ? (
      <pre className="mb-4 whitespace-pre-wrap rounded-xl bg-canvas p-4 font-sans text-xs leading-relaxed">{doc.text}</pre>
    ) : url && isImage ? (
      <img className="mb-4 max-h-80 w-full rounded-xl bg-canvas object-contain" src={url} alt={doc.title} />
    ) : url && (
      <a className="mb-4 inline-flex min-h-11 items-center rounded-lg px-2 font-extrabold text-brand underline" href={url} target="_blank" rel="noreferrer">Open PDF in a new tab</a>
    )}
    {doc.remarks && <p className="mb-4 text-red-800 text-xs font-bold">{doc.remarks}</p>}
    <div className="mt-4 flex gap-2">
      <Button onClick={() => download(doc.file?.name || `${doc.id}.txt`, doc.file || doc.text || '')}><Download size={16} />Download Document File</Button>
    </div>
  </Modal>
}

export function Preferences({ prefs, setPrefs }: { prefs: string[]; setPrefs: (p: string[]) => void }) {
  const [open, setOpen] = useState(false)
  const categories: { name: string; items: string[] }[] = [
    { name: 'Applications & Accommodation', items: ['Application Updates', 'Waiting List Updates', 'Transfer Requests', 'Renewal Requests'] },
    { name: 'Maintenance & Property', items: ['Maintenance Updates', 'Renovation Updates', 'Handover Updates'] },
    { name: 'Finance & Payments', items: ['Payment Reminders', 'Payroll Updates'] },
    { name: 'General & Support', items: ['General Announcements', 'Agreement Expiry'] },
  ]
  const allCount = noticeCategories.length
  const selectedCount = prefs.length

  return (
    <div className="grid gap-2">
      <p className="text-xs text-muted">Choose notification categories to show in your inbox.</p>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex min-h-11 w-full items-center justify-between rounded-xl border border-line bg-white px-3.5 py-2.5 text-left text-sm font-bold text-ink hover:bg-canvas focus-visible:outline-brand"
        >
          <span>Notification Categories ({selectedCount}/{allCount} selected)</span>
          <ChevronDown size={16} className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <div className="mt-2 rounded-xl border border-line bg-white p-3 shadow-lg space-y-3 z-20">
            <div className="flex justify-between items-center border-b border-line pb-2">
              <span className="text-xs font-extrabold text-brand">Filter Categories</span>
              <div className="flex gap-2 text-xs">
                <button type="button" onClick={() => setPrefs([...noticeCategories])} className="font-extrabold text-brand hover:underline">Select All</button>
                <span className="text-muted">|</span>
                <button type="button" onClick={() => setPrefs([])} className="font-extrabold text-muted hover:underline">Clear</button>
              </div>
            </div>

            {categories.map(cat => (
              <div key={cat.name} className="space-y-1">
                <strong className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider">{cat.name}</strong>
                <div className="grid gap-1 pl-1">
                  {cat.items.map(c => (
                    <label key={c} className="flex min-h-9 items-center gap-2 rounded-lg px-2 hover:bg-canvas cursor-pointer text-xs font-bold text-ink">
                      <input
                        type="checkbox"
                        checked={prefs.includes(c)}
                        className="size-4 accent-brand rounded"
                        onChange={e => setPrefs(e.target.checked ? [...prefs, c] : prefs.filter(v => v !== c))}
                      />
                      {c}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function Notifications({ notices, mark, markAll, remove, go, prefs, setPrefs }: { notices: Notice[]; mark: (id: string) => void; markAll: () => void; remove: (id: string) => void; go: Go; prefs: string[]; setPrefs: (p: string[]) => void }) {
  const [search, setSearch] = useState(''), [filter, setFilter] = useState(''), [category, setCategory] = useState(''), [settings, setSettings] = useState(false)
  const list = notices.filter(n => `${n.title} ${n.text}`.toLowerCase().includes(search.toLowerCase()) && (!filter || (filter === 'Read') === n.read) && (!category || n.category === category))

  return <><Heading title="Notifications Centre" description="Real-time alerts for application status, waiting list updates, and payment reminders" action={<Button onClick={() => setSettings(true)}>Notification Preferences</Button>} />
    <Panel title="Inbox Notifications" subtitle={`${notices.filter(n => !n.read).length} unread`} action={<Button disabled={!notices.some(n => !n.read)} onClick={markAll}>Mark All as Read</Button>}>
      <div className="mb-4 grid items-end gap-3 sm:grid-cols-3"><SearchBox value={search} onChange={setSearch} placeholder="Search notifications" /><Select label="Read Status" value={filter} onChange={setFilter} options={['Unread', 'Read']} placeholder="All messages" /><Select label="Category" value={category} onChange={setCategory} options={noticeCategories} placeholder="All categories" /></div>
      {list.length ? <div className="space-y-3">{list.map(n => <article className={`rounded-xl p-4 transition-all ${n.read ? 'bg-white border border-line hover:border-blue-200' : 'bg-gradient-to-r from-blue-50/90 via-blue-50/40 to-white border-l-4 border-l-brand border-y border-r border-blue-200/90 shadow-2xs'}`} key={n.id}><div className="flex flex-wrap items-center gap-2"><Bell size={17} className="text-brand" /><strong className="text-xs sm:text-sm font-black text-[#073b70]">{n.title}</strong><Badge tone={n.read ? 'gray' : 'blue'}>{n.read ? 'Read' : 'Unread'}</Badge></div><p className="mt-1.5 text-xs font-medium text-slate-700">{n.text}</p><p className="mt-2 text-[11px] font-bold text-muted">{n.category} · {date(n.when)} · {n.when.toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit' })}</p><div className="mt-2 flex flex-wrap gap-1.5 border-t border-line/60 pt-2"><Button variant="ghost" className="text-xs! px-2.5!" onClick={() => { mark(n.id); go(n.page) }}><Eye size={15} /> Open Related Page</Button>{!n.read && <Button variant="ghost" className="text-xs! px-2.5!" onClick={() => mark(n.id)}>Mark as Read</Button>}<Button variant="ghost" className="text-xs! px-2.5! text-red-700 hover:bg-red-50" onClick={() => remove(n.id)}>Delete</Button></div></article>)}</div> : <Empty title="No matching notifications" description="Your inbox is empty for this selection." />}
    </Panel>{settings && <Modal title="Notification Preferences" close={() => setSettings(false)}><Preferences prefs={prefs} setPrefs={setPrefs} /></Modal>}</>
}

type CalEvent = { id: string; title: string; day: Date; category: string; page: Page; reference?: string; status?: string; timed?: boolean }

export function Calendar({ go, applications, maintenance }: { go: Go; applications: RecordItem[]; maintenance: RecordItem[] }) {
  const [cursor, setCursor] = useState(shift()), [mode, setMode] = useState<'Month' | 'Week'>('Month'), [filter, setFilter] = useState(''), [event, setEvent] = useState<CalEvent | null>(null)
  const events: CalEvent[] = [{ id: 'rent', title: 'Monthly Payroll Deduction Date', day: due, category: 'Payment', page: 'payments' }, { id: 'end', title: 'Current Agreement Expiry Date', day: expiry, category: 'Agreement', page: 'agreements' }, ...applications.filter(r => r.status !== 'Draft').map(r => ({ id: r.id, title: r.title, day: new Date(`${r.submitted || r.created}T12:00:00`), category: 'Application', page: 'applications' as const, reference: r.id, status: r.status })), ...employeeAppointments(maintenance).map(a => ({ ...a, category: 'Appointment' }))]
  const visible = events.filter(e => !filter || e.category === filter)
  const appointmentGroups = [
    { title: 'Upcoming Inspection & Handover Appointments', items: visible.filter(e => e.category === 'Appointment' && iso(e.day) >= iso(shift())).sort((a, b) => +a.day - +b.day) },
    { title: 'Completed Appointments History', items: visible.filter(e => e.category === 'Appointment' && iso(e.day) < iso(shift())).sort((a, b) => +b.day - +a.day) },
  ]
  const start = mode === 'Month' ? new Date(cursor.getFullYear(), cursor.getMonth(), 1) : new Date(cursor)
  start.setDate(start.getDate() - (start.getDay() + 6) % 7)
  const cells = Array.from({ length: mode === 'Week' ? 7 : 42 }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return d })
  const move = (n: number) => { const next = new Date(cursor); if (mode === 'Month') next.setMonth(next.getMonth() + n, 1); else next.setDate(next.getDate() + 7 * n); setCursor(next) }

  return <><Heading title="Appointments & Calendar" description="Schedule walkthrough inspections, handover appointments, and track lease milestones" action={<div className="flex gap-2">{(['Month', 'Week'] as const).map(m => <Button key={m} aria-pressed={mode === m} variant={mode === m ? 'primary' : 'secondary'} onClick={() => setMode(m)}>{m}</Button>)}</div>} />
    <div className="grid items-start gap-4 xl:grid-cols-[2fr_1fr]"><Panel title={mode === 'Month' ? date(cursor, { month: 'long', year: 'numeric' }) : `${date(cells[0])} – ${date(cells[6])}`} action={<div className="flex gap-1"><Button onClick={() => setCursor(shift())}>Today</Button><Button aria-label="Previous period" onClick={() => move(-1)}><ChevronLeft size={17} /></Button><Button aria-label="Next period" onClick={() => move(1)}><ChevronRight size={17} /></Button></div>}>
      <div className="mb-4 max-w-xs"><Select label="Event category" value={filter} onChange={setFilter} options={['Appointment', 'Payment', 'Agreement', 'Application']} placeholder="All categories" /></div>
      <div className="grid grid-cols-7 rounded-xl border border-line">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <strong key={d} className="bg-canvas py-2 text-center text-xs font-bold">{d}</strong>)}{cells.map(d => { const day = visible.filter(e => iso(e.day) === iso(d)); return <div key={iso(d)} className={`min-h-16 min-w-0 border-t border-line p-0.5 text-center sm:min-h-20 sm:p-1 ${mode === 'Month' && d.getMonth() !== cursor.getMonth() ? 'bg-canvas text-muted' : ''}`}><span className={`inline-grid size-7 place-items-center rounded-full text-xs font-black transition-all ${iso(d) === iso(shift()) ? 'bg-brand text-white font-black ring-4 ring-blue-100 shadow-xs' : 'text-slate-700 hover:bg-slate-100'}`} aria-label={date(d)}>{d.getDate()}</span>{day.map(e => <button key={e.id} onClick={() => setEvent(e)} aria-label={e.title} className="grid min-h-11 w-full place-items-center rounded-lg bg-blue-50 px-0.5 text-center font-bold text-brand hover:bg-blue-100 sm:block sm:truncate"><span className="hidden sm:inline text-xs">{e.title}</span><span className="size-2 rounded-full bg-brand sm:hidden" /></button>)}</div> })}</div>
    </Panel><div className="grid min-w-0 gap-4">{appointmentGroups.map(group => <Panel key={group.title} title={group.title}>{group.items.length ? group.items.map(e => <Button key={e.id} variant="ghost" onClick={() => setEvent(e)} className="w-full justify-start! text-left"><CalendarDays size={17} className="shrink-0 text-brand" /><span className="min-w-0"><strong className="block text-xs font-extrabold text-ink">{e.title}</strong><span className="block break-words font-medium text-muted text-[11px]">{date(e.day)} · {e.timed ? time(e.day) : 'Time assigned by RTOM'} · {e.reference}</span><Badge>{e.status || 'Active Appointment'}</Badge></span></Button>) : <Empty title="No appointments scheduled" description="No walkthrough or inspection appointments match this filter." />}</Panel>)}</div></div>
    {event && <Modal title={event.title} close={() => setEvent(null)}><Facts items={[['Scheduled Date', date(event.day)], ['Scheduled Time', event.timed ? time(event.day) : 'Assigned by RTOM Officer'], ['Reference ID', event.reference || 'N/A'], ['Event Category', event.category], ['Appointment Status', event.status || 'Active Scheduled'], ['Jurisdiction', 'SLT Quarters Administration']]} /><Button className="mt-4" onClick={() => { setEvent(null); go(event.page) }}><Eye size={15} /> Open Related Page</Button></Modal>}
  </>
}

export function Announcements() {
  const [query, setQuery] = useState(''), [category, setCategory] = useState('')
  const announcementsList = [
    { id: '1', title: 'Annual Quarters Physical Inspection Cycle 2025', date: '2025-02-01', category: 'Maintenance Notices', text: 'All RTOM regional officers will conduct 90-day physical walkthroughs across Category A & B quarters.' },
    { id: '2', title: 'SLT Fiber High-Speed Upgrade in Western Quarters', date: '2025-01-20', category: 'Policy Updates', text: 'High-speed 1Gbps Fiber lines have been provisioned for all quarters in Colombo & Negombo.' },
  ]
  return <><Heading title="Announcements & Noticeboard" description="Official SLTMOBITEL accommodation announcements and policy guidelines" /><Panel title="Employee Accommodation Noticeboard" action={<Megaphone className="text-brand" size={22} />}><div className="mb-4 grid items-end gap-3 sm:max-w-xl sm:grid-cols-2"><SearchBox value={query} onChange={setQuery} placeholder="Search announcements" /><Select label="Category" value={category} onChange={setCategory} options={['General', 'Quarters Availability', 'Policy Updates', 'Maintenance Notices', 'Payment Information']} placeholder="All categories" /></div>
    <div className="space-y-3">{announcementsList.map(a => <div key={a.id} className="rounded-2xl border border-line/90 bg-white p-4.5 space-y-2 shadow-2xs hover:border-blue-300 transition-all border-l-4 border-l-[#0066b3]"><div className="flex flex-wrap justify-between items-center gap-2"><strong className="text-sm font-black text-[#073b70]">{a.title}</strong><Badge>{a.category}</Badge></div><p className="text-xs text-slate-700 font-medium leading-relaxed">{a.text}</p><div className="pt-2 border-t border-line/50 flex justify-between items-center text-[11px] text-muted font-bold"><span>Published: {a.date}</span><span className="text-brand bg-blue-50 px-2 py-0.5 rounded border border-blue-100">SLT Corporate Official</span></div></div>)}</div>
  </Panel></>
}

export function Settings({ go, prefs, setPrefs, language, setLanguage, session, activity }: { go: Go; prefs: string[]; setPrefs: (p: string[]) => void; language: string; setLanguage: (v: string) => void; session: Date; activity: { title: string; when: Date }[] }) {
  const [security, setSecurity] = useState(false)
  return <><Heading title="Account Settings" description="Manage security credentials, notification preferences, and display settings" /><div className="grid items-start gap-4 lg:grid-cols-2"><Panel title="Account & Security Credentials" action={<ShieldCheck size={20} className="text-brand" />}><Facts items={[['User Access Role', 'SLT Employee User'], ['Session Authenticated', `${date(session)} · ${session.toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit' })}`], ['Authentication Protocol', 'SLT Enterprise Single Sign-On (SSO)']]} /><div className="mt-4 flex flex-wrap gap-2"><Button onClick={() => go('profile')}>Edit Contact Info</Button><Button onClick={() => setSecurity(true)}>Change Password</Button></div></Panel><Panel title="Language & Display Preferences"><Select label="Interface Language" value={language} onChange={setLanguage} options={['English', 'සිංහල', 'தமிழ்']} allowEmpty={false} /><p className="mt-2 text-xs text-muted">Primary interface language currently configured to English.</p></Panel><Panel title="Notification Categories"><Preferences prefs={prefs} setPrefs={setPrefs} /></Panel><Panel title="Session Activity Log">{activity.slice(0, 6).map((a, i) => <p key={i} className="flex justify-between gap-2 border-b border-line py-3 text-xs font-bold text-ink"><span>{a.title}</span><span className="text-muted">{date(a.when)}</span></p>)}</Panel></div>
    {security && <Modal title="Change Password" close={() => setSecurity(false)}><p className="text-muted text-xs">Password reset or credential modifications are managed via SLT Corporate IT Service Desk.</p><Button className="mt-4" onClick={() => setSecurity(false)}>Close</Button></Modal>}</>
}

export function RentalInfoView({ profile }: { profile: Profile }) {
  return (
    <>
      <Heading title="Rental Information & Category Rules" description="Official SLTMOBITEL Accommodation Rental Deduction Framework" />
      <div className="grid gap-4 lg:grid-cols-3 mb-6">
        <Panel title="Non-Popular Area Residence" action={<Badge tone="blue">5% Rate</Badge>}>
          <div className="space-y-2">
            <strong className="text-2xl font-black text-[#073b70]">5% Deduction</strong>
            <p className="text-xs text-muted leading-relaxed font-medium">Applicable for official SLT staff quarters located in designated non-popular regional workstations.</p>
            <div className="rounded-xl bg-blue-50 p-3 text-xs font-bold text-blue-900 border border-blue-200 mt-2">
              Rule status: Configured & Approved for Regional Quarters
            </div>
          </div>
        </Panel>

        <Panel title="Normal Residence Rate" action={<Badge tone="green">10% Rate</Badge>}>
          <div className="space-y-2">
            <strong className="text-2xl font-black text-emerald-800">10% Deduction</strong>
            <p className="text-xs text-muted leading-relaxed font-medium">Standard baseline rental deduction percentage for executive and non-executive official quarters.</p>
            <div className="rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-900 border border-emerald-200 mt-2">
              Rule status: Active Standard Category
            </div>
          </div>
        </Panel>

        <Panel title="Husband & Wife Joint Rate" action={<Badge tone="amber">12% Rate</Badge>}>
          <div className="space-y-2">
            <strong className="text-2xl font-black text-amber-900">12% Deduction</strong>
            <p className="text-xs text-muted leading-relaxed font-medium">Joint accommodation category rule for spouse employees subject to approved business definition.</p>
            <div className="rounded-xl bg-amber-50 p-3 text-xs font-bold text-amber-900 border border-amber-200 mt-2">
              Rule status: Subject to Configured Business Definition
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="My Applicable Rental Category Breakdown">
        <Facts items={[
          ['Employee Service ID', profile['Employee ID']],
          ['Employee Full Name', profile['Full Name']],
          ['Current Workplace', profile['Workplace Location']],
          ['Applicable Category', profile['Applicable Rental Category']],
          ['Configured Percentage Rate', `${profile['Rental Percentage']}%`],
          ['Assigned Quarters ID', current.id],
          ['Assigned Quarters Name', current.name],
          ['Base Monthly Rental', money(current.rental)],
          ['Payroll Deduction Status', 'Active SLT Payroll Synchronization'],
        ]} />
      </Panel>
    </>
  )
}

export function ReportsView({ profile, applications }: { profile: Profile; applications: RecordItem[] }) {
  const [reportType, setReportType] = useState('Application Summary')

  const reportOptions = [
    'Application Summary',
    'Application Status Report',
    'Approval History',
    'Quarter Allocation Details',
    'Rental Deduction Summary',
    'Agreement Details'
  ]

  return (
    <>
      <Heading
        title="Reports & Document Export"
        description="Generate and export official SLTMOBITEL quarters reports with authorized employee data"
      />

      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <Panel title="Report Types">
          <div className="space-y-1">
            {reportOptions.map(r => (
              <button
                key={r}
                onClick={() => setReportType(r)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-extrabold transition-all ${reportType === r ? 'bg-[#073b70] text-white shadow-xs' : 'text-slate-700 hover:bg-canvas'}`}
              >
                <span>{r}</span>
                <ChevronRight size={14} className={reportType === r ? 'text-white' : 'text-muted'} />
              </button>
            ))}
          </div>
        </Panel>

        <Panel title={reportType} subtitle="Official Sri Lanka Telecom PLC Generated Report">
          <OfficialDocumentLetterhead
            title={`OFFICIAL REPORT: ${reportType.toUpperCase()}`}
            refNo={`REP-${crypto.randomUUID().slice(0, 6).toUpperCase()}`}
            dateStr={date(new Date())}
          >
            {reportType === 'Application Summary' && (
              <div className="space-y-4">
                <Facts items={[
                  ['Total Applications Submitted', String(applications.length)],
                  ['Active Applications Under Review', String(applications.filter(a => a.status !== 'Draft' && a.status !== 'Approved').length)],
                  ['Approved Allocations', String(applications.filter(a => a.status === 'Approved' || a.status === 'Allocated').length)],
                  ['Employee ID & Name', `${profile['Employee ID']} · ${profile['Full Name']}`],
                ]} />
                <Table
                  headers={['App Reference', 'Preferred Quarters', 'Submitted Date', 'Current Status', 'Current Stage']}
                  rows={applications.map(a => [a.id, a.title, date(a.created), <Badge key={a.id}>{a.status}</Badge>, a.approvalStage || 'In Workflow'])}
                />
              </div>
            )}

            {reportType === 'Application Status Report' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-700 font-medium">Detailed status log for all accommodation applications lodged by {profile['Full Name']}.</p>
                <Table
                  headers={['Reference ID', 'Quarters Requested', 'RTOM Region', 'RTOM Email Dispatched', 'Current Status']}
                  rows={applications.map(a => [a.id, a.title, a.fields['Preferred District'] || 'Colombo', a.rtomNotified ? 'Dispatched' : 'Pending', <Badge key={a.id}>{a.status}</Badge>])}
                />
              </div>
            )}

            {reportType === 'Approval History' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-700 font-medium">Full workflow audit log for mandatory approval stages (Submission, HR Verification, RTOM Review, GM Endorsement, Chief Approval).</p>
                {applications.map(a => (
                  <div key={a.id} className="rounded-xl border border-line p-3 bg-canvas/60 space-y-2">
                    <div className="flex justify-between items-center font-extrabold text-xs text-[#073b70]">
                      <span>{a.id} — {a.title}</span>
                      <Badge>{a.status}</Badge>
                    </div>
                    <div className="text-[11px] text-muted space-y-1">
                      {a.history?.map((h, i) => (
                        <div key={i} className="flex justify-between border-b border-line/40 py-1">
                          <span>{i + 1}. {h.status} — {h.note || 'Stage logged'}</span>
                          <span className="font-bold">{date(h.day)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {reportType === 'Quarter Allocation Details' && (
              <div className="space-y-4">
                <Facts items={[
                  ['Allocated Quarters Name', current.name],
                  ['Quarters ID', current.id],
                  ['Building Name', current.building],
                  ['Floor & Unit', `${current.floor} · ${current.unit}`],
                  ['District & Region', `${current.district} (${current.region})`],
                  ['RTOM Jurisdiction', current.rtom || 'Colombo HQ'],
                  ['Monthly Rent', money(current.rental)],
                  ['Allocation Date', date(allocated)],
                  ['Agreement Expiry Date', date(expiry)],
                ]} />
              </div>
            )}

            {reportType === 'Rental Deduction Summary' && (
              <div className="space-y-4">
                <Facts items={[
                  ['Applicable Category', profile['Applicable Rental Category']],
                  ['Configured Category Percentage', `${profile['Rental Percentage']}%`],
                  ['Current Base Monthly Rental', money(current.rental)],
                  ['Payroll Synchronization', 'Active SLT Direct Auto-Deduction'],
                ]} />
                <Table
                  headers={['Payroll Month', 'Net Deduction Amount', 'Deduction Status']}
                  rows={payments.map(p => [date(p.month, { month: 'long', year: 'numeric' }), money(deductionTotal(p)), <Badge key={p.id} tone={p.status === 'Failed' ? 'red' : 'green'}>{p.status}</Badge>])}
                />
              </div>
            )}

            {reportType === 'Agreement Details' && (
              <div className="space-y-4">
                <Facts items={[
                  ['Agreement Reference', agreementRef],
                  ['Assigned Employee', `${profile['Employee ID']} · ${profile['Full Name']}`],
                  ['Accommodation Name', current.name],
                  ['Agreement Start Date', date(allocated)],
                  ['Agreement Expiry Date', date(expiry)],
                  ['Agreement Status', 'Active & Verified'],
                ]} />
              </div>
            )}
          </OfficialDocumentLetterhead>
        </Panel>
      </div>
    </>
  )
}
