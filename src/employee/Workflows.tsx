import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ClipboardList, Clock3, Download, Eye, FilePlus2, FileText, House, RefreshCw, ShieldCheck, Sparkles, Wrench, XCircle } from 'lucide-react'
import { appStatuses, current, date, districts, handoversSeed, iso, makeRecord, quarters, rejectedAppsSeed, regions, renovationsSeed, shift, time, waitingListSeed } from './portal-data'
import type { Go, Profile, RecordItem } from './portal-data'
import { Area, Badge, Button, Empty, Facts, Field, Files, Heading, Modal, Panel, SearchBox, Select, SixStageWorkflowTracker, Table, download } from './portal-ui'

type Spec = { label: string; choices?: readonly string[]; type?: string; required?: boolean; area?: boolean; readOnly?: boolean }
const field = (label: string, extra: Omit<Spec, 'label'> = {}): Spec => ({ label, ...extra })

export function Inputs({ specs, values, change }: { specs: readonly Spec[]; values: Record<string, string>; change: (label: string, value: string) => void }) {
  return <div className="grid gap-4 sm:grid-cols-2">{specs.map(s => s.area ? <div className="sm:col-span-2" key={s.label}><Area label={s.label} required={s.required} value={values[s.label] || ''} onChange={v => change(s.label, v)} /></div> : s.choices ? <Select key={s.label} label={s.label} required={s.required} options={s.choices} value={values[s.label] || ''} onChange={v => change(s.label, v)} /> : <Field key={s.label} label={s.label} readOnly={s.readOnly} required={s.required && !s.readOnly} type={s.type || 'text'} min={s.type === 'number' ? 0 : s.type === 'date' && s.label === 'Preferred appointment date' ? iso(shift()) : undefined} value={values[s.label] || ''} onChange={e => change(s.label, e.target.value)} />)}</div>
}

const checkRequired = (specs: readonly Spec[], values: Record<string, string>) => specs.find(s => s.required && !String(values[s.label] || '').trim())
const steps = ['Employee details', 'Quarters preferences', 'Family information', 'Application details', 'Supporting documents', 'Review & submit']
const employee = ['Service Number', 'Full Name', 'Department', 'Designation', 'Workstation', 'Employee Category', 'Contact Number', 'Email Address'] as const

export function ApplicationForm({ profile, selected, draft, records, go, save }: { profile: Profile; selected: string; draft?: RecordItem; records: RecordItem[]; go: Go; save: (r: RecordItem) => void }) {
  const [step, setStep] = useState(0), [error, setError] = useState(''), [files, setFiles] = useState<File[]>(draft?.files || []), [complete, setComplete] = useState<RecordItem | null>(null)

  const userCategory = profile['Applicable Rental Category'] || 'Normal Category (10%)'
  const userRatePct = profile['Rental Percentage'] || 10

  // Filter available quarters matching employee's eligible rental category rate (Admin configures rental category)
  const eligibleQuarters = quarters.filter(q => q.status === 'Available' && (q.rentalCategory === userCategory || q.rentalPercentage === userRatePct))
  const availableQuartersList = eligibleQuarters.length ? eligibleQuarters : quarters.filter(q => q.status === 'Available')
  const availableChoices = availableQuartersList.map(q => q.name)

  const defaultQuarter = quarters.find(row => row.id === selected && row.status === 'Available') || availableQuartersList[0] || quarters[0]

  const [values, setValues] = useState<Record<string, string>>({
    'Preferred quarters': defaultQuarter?.name || availableChoices[0] || '',
    'Preferred region': defaultQuarter?.region || '',
    'Preferred district': defaultQuarter?.district || '',
    'Marital status': profile['Marital Status'] || 'Married',
    'Family members': profile['Marital Status'] === 'Married' ? (profile['Number of Family Members'] || '3') : '1',
    Dependents: profile['Marital Status'] === 'Married' ? (profile.Dependents || '1') : '0',
    'Workplace location': profile['Workplace Location'],
    ...draft?.fields,
    ...Object.fromEntries(employee.map(key => [key, profile[key === 'Workstation' ? 'Workplace Location' : key]]))
  })

  const isMarried = values['Marital status'] === 'Married'

  const specs: Spec[][] = [
    employee.map(k => field(k, { readOnly: true })),
    [
      field('Preferred quarters', { required: true, choices: availableChoices }),
      field('Preferred region', { readOnly: true }),
      field('Marital status', { required: true, choices: ['Single', 'Married'] }),
      field('Preferred number of rooms', { type: 'number' })
    ],
    isMarried ? [
      field('Family members', { type: 'number', required: true }),
      field('Dependents', { type: 'number' }),
      field('Spouse / Family Contact Details', { area: true }),
      field('Additional family information', { area: true })
    ] : [
      field('Family members', { type: 'number', readOnly: true }),
      field('Dependents', { type: 'number', readOnly: true }),
    ],
    [field('Reason for request', { area: true, required: true }), field('Current accommodation details', { area: true, required: true }), field('Workplace location', { required: true }), field('Additional remarks', { area: true })], [], [],
  ]

  function submit() {
    const missing = checkRequired(specs[step], values)
    if (missing) { setError(`Complete ${missing.label.toLowerCase()} before continuing.`); return }
    if (step === 2 && isMarried && Number(values.Dependents) > Number(values['Family members'])) { setError('Dependents cannot exceed the number of family members.'); return }
    if (step < 5) { setStep(step + 1); setError(''); return }
    const chosen = quarters.find(q => q.name === values['Preferred quarters'] && q.status === 'Available')
    if (!chosen) { setError('Choose an available quarters record matching your category.'); setStep(1); return }
    if (records.some(r => r.id !== draft?.id && r.quarter === chosen.id && !['Draft', 'Rejected', 'Cancelled'].includes(r.status))) { setError('An active demo application already exists for these quarters. Track it in My Applications.'); return }
    const fresh = makeRecord('APP', chosen.name, values, 'Submitted', files)
    const r = { ...fresh, quarter: chosen.id, ...(draft ? { id: draft.id, created: draft.created, history: [...draft.history || [], ...fresh.history || []] } : {}) }
    save(r); setComplete(r)
  }

  const saveDraft = () => {
    const chosen = quarters.find(row => row.name === values['Preferred quarters'])
    const fresh = makeRecord('APP', chosen?.name || 'Untitled quarters application', values, 'Draft', files)
    save({ ...fresh, quarter: chosen?.id, ...(draft ? { id: draft.id, created: draft.created, status: draft.status, submitted: draft.submitted, history: draft.history, officerNote: draft.officerNote } : {}) })
    go('applications')
  }

  return <><Heading title="Apply for quarters" description="Guided 5-step accommodation application form" />
    <div className="grid items-start gap-4 lg:grid-cols-[260px_1fr]"><Panel title="Application progress"><ol className="space-y-2">{steps.map((name, i) => {
      const isDone = i < step
      const isCurrent = i === step
      return (
        <li key={name}>
          <button
            type="button"
            onClick={() => { setError(''); setStep(i) }}
            disabled={i > step}
            aria-current={isCurrent ? 'step' : undefined}
            className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-2.5 py-1.5 text-left font-extrabold text-xs transition-all ${
              isCurrent ? 'bg-gradient-to-r from-blue-50 via-blue-50/70 to-white text-[#073b70] ring-1 ring-blue-300 shadow-2xs' :
              isDone ? 'text-emerald-800 hover:bg-emerald-50/60' :
              'text-slate-400 opacity-60'
            }`}
          >
            <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-black shadow-2xs transition-all ${
              isDone ? 'bg-emerald-600 text-white' :
              isCurrent ? 'bg-gradient-to-r from-[#073b70] to-[#0066b3] text-white ring-2 ring-blue-200 animate-pulse' :
              'bg-slate-200 text-slate-600'
            }`}>
              {isDone ? <Check size={14} /> : i + 1}
            </span>
            <span className="truncate">{name}</span>
          </button>
        </li>
      )
    })}</ol></Panel>
      <Panel
        title={`${step + 1}. ${steps[step]}`}
        subtitle={
          step === 1 ? 'Select preferred quarters, region, and marital status.' :
          step === 2 ? (isMarried ? 'Enter family members & spouse details.' : 'Single applicant status selected. No additional family details required.') :
          step === 4 ? 'Official document requirements are not configured. You can practise with non-sensitive sample files.' :
          step === 5 ? 'Check your information before submitting.' : undefined
        }
      >
        <form onSubmit={e => { e.preventDefault(); submit() }} className="grid gap-5">
          {step === 2 && !isMarried && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/80 p-3.5 text-xs text-blue-900 font-semibold flex items-center gap-2">
              <span className="text-base">👤</span>
              <div>
                <strong className="block text-[#073b70]">Single Applicant Status Selected</strong>
                <span>Family members and dependents details are not required for single applicants.</span>
              </div>
            </div>
          )}
          {step < 4 ? <Inputs specs={specs[step]} values={values} change={(k, v) => {
            setError('')
            if (k === 'Preferred quarters') {
              const picked = quarters.find(q => q.name === v)
              setValues({ ...values, [k]: v, 'Preferred district': picked?.district || '', 'Preferred region': picked?.region || '' })
            } else if (k === 'Marital status') {
              const married = v === 'Married'
              setValues({
                ...values,
                [k]: v,
                'Family members': married ? (profile['Number of Family Members'] || '3') : '1',
                Dependents: married ? (profile.Dependents || '1') : '0'
              })
            } else setValues({ ...values, [k]: v })
          }} /> :
            step === 4 ? <Files files={files} setFiles={setFiles} /> : <><Facts items={Object.entries(values)} /><div className="rounded-xl bg-canvas p-3"><strong>Supporting documents</strong><p className="mt-1 text-muted">{files.length ? files.map(f => f.name).join(', ') : 'No supporting documents added.'}</p></div></>}
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800 font-bold">{error}</p>}
          <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-4"><Button disabled={step === 0} onClick={() => { setStep(step - 1); setError('') }}><ArrowLeft size={16} />Back</Button><div className="flex flex-wrap gap-2"><Button onClick={saveDraft}>Save for later</Button><Button variant="primary" type="submit">{step === 5 ? 'Submit application' : 'Continue'}<ArrowRight size={16} /></Button></div></div>
        </form>
      </Panel></div>
    {complete && <Modal title="Application submitted successfully" close={() => go('applications')}>
      <div className="space-y-4">
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950 font-medium">
          <strong className="block text-base font-extrabold text-emerald-900 mb-1">🎉 Application Lodged in SLT Governance Chain</strong>
          Application <strong>{complete.id}</strong> has been created and dispatched for <strong>Stage 3 RTOM Review</strong> ({complete.rtomEmail}).
        </div>
        <Facts items={[['Application Reference', complete.id], ['Submission Date', date(complete.created)], ['RTOM Contact', complete.rtomEmail || 'rtom.colombo@slt.lk']]} />
        <Button variant="primary" className="w-full mt-2" onClick={() => go('applications')}>Track in My Applications</Button>
      </div>
    </Modal>}
  </>
}

const flow = {
  maintenance: { title: 'Maintenance requests', action: 'Submit maintenance request', prefix: 'MNT', description: 'Report an issue with your current quarters and track its progress.', statuses: ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Waiting for Parts', 'Completed', 'Rejected'], files: 'Supporting images', specs: [field('Quarters', { readOnly: true }), field('Maintenance category', { choices: ['Electrical', 'Plumbing', 'Structural', 'Painting', 'Water Supply', 'Sanitation', 'Other'], required: true }), field('Issue title', { required: true }), field('Priority', { choices: ['Low', 'Normal', 'High', 'Urgent'], required: true }), field('Issue description', { area: true, required: true }), field('Preferred appointment date', { type: 'date' }), field('Contact information', { required: true })] },
  transfers: { title: 'Transfer requests', action: 'Request a transfer', prefix: 'TRF', description: 'Request a change of quarters. Transfer decisions remain with administrators.', statuses: ['Submitted', 'Under Review', 'Approved', 'Rejected', 'Cancelled'], files: 'Supporting documents', specs: [field('Current quarters', { readOnly: true }), field('Requested district', { choices: districts, required: true }), field('Requested region', { choices: regions, required: true }), field('Preferred quarters', { choices: quarters.filter(q => q.id !== current.id && q.status === 'Available').map(q => q.name) }), field('Reason for transfer', { area: true, required: true }), field('Additional remarks', { area: true })] },
  support: { title: 'Help & support', action: 'Create support ticket', prefix: 'TKT', description: 'Ask about quarters services and follow your requests in one place.', statuses: ['Open', 'In Progress', 'Waiting for Employee', 'Resolved', 'Closed'], files: 'Attachments', specs: [field('Ticket category', { choices: ['Account Issues', 'Quarters Applications', 'Allocation Issues', 'Rental Payments', 'Maintenance', 'Agreements', 'Other'], required: true }), field('Subject', { required: true }), field('Priority', { choices: ['Low', 'Normal', 'High', 'Urgent'], required: true }), field('Description', { area: true, required: true })] },
  renovations: { title: 'Renovation & modification', action: 'New renovation request', prefix: 'REN', description: 'Describe a proposed change to your accommodation.', statuses: ['Submitted', 'Under Review', 'Returned for Correction', 'Pending Approval', 'Approved', 'Rejected', 'In Progress', 'Completed'], files: 'Supporting documents or BOQ', specs: [field('Current quarters', { readOnly: true }), field('Subject', { required: true }), field('Scope of work', { area: true, required: true }), field('Work affected', { area: true })] },
  handover: { title: 'Quarter handover', action: 'New handover request', prefix: 'HND', description: 'Request a preferred vacation date and track handover progress. This does not end your allocation.', statuses: ['Submitted', 'Under Review', 'Scheduled', 'Completed', 'Rejected', 'Cancelled'], files: 'Supporting handover documents', specs: [field('Current quarters', { readOnly: true }), field('Preferred vacation date', { type: 'date', required: true }), field('Reason for handover', { required: true, area: true }), field('Contact information', { required: true })] },
  corrections: { title: 'HR correction requests', action: 'New correction request', prefix: 'HRC', description: 'Request a correction without changing protected employment records. Nothing is sent to HR in this demo.', statuses: ['Submitted', 'Under Review', 'Returned for Correction', 'Resolved', 'Rejected'], files: 'Sample supporting documents', specs: [field('Official field', { choices: ['Service number', 'Name', 'Designation', 'Department', 'Workstation', 'Employment information', 'Other'], required: true }), field('Requested correction', { area: true, required: true }), field('Reason', { area: true, required: true })] },
} as const

export type Flow = keyof typeof flow

export function RecordList({ kind, records, profile, go, save, show, resume, openCreate = false }: { kind: Flow | 'applications'; records: RecordItem[]; profile: Profile; go: Go; save: (r: RecordItem) => void; show: (r: RecordItem) => void; resume: (r: RecordItem) => void; openCreate?: boolean }) {
  const [query, setQuery] = useState(''), [filter, setFilter] = useState(''), [form, setForm] = useState(openCreate), [error, setError] = useState(''), [files, setFiles] = useState<File[]>([])
  const [values, setValues] = useState<Record<string, string>>({ 'Quarters': current.name, 'Current quarters': current.name, 'Contact information': profile['Contact Number'], Priority: 'Normal' })
  const [photos, setPhotos] = useState<File[]>([])
  const settings = kind === 'applications' ? null : flow[kind], statuses = settings?.statuses || appStatuses
  const shown = records.filter(r => `${r.id} ${r.title}`.toLowerCase().includes(query.toLowerCase()) && (!filter || r.status === filter))

  function submit() {
    if (!settings) return
    const missing = checkRequired(settings.specs, values)
    if (missing) { setError(`Complete ${missing.label.toLowerCase()}.`); return }
    if (kind === 'transfers' && values['Preferred quarters']) { const q = quarters.find(q => q.name === values['Preferred quarters']); if (q && (q.district !== values['Requested district'] || q.region !== values['Requested region'])) { setError('Select the district and region of your preferred quarters.'); return } }
    if (settings.specs.some(s => s.type === 'date' && values[s.label] && values[s.label] < iso(shift()))) { setError('Choose a date today or later.'); return }
    const data = Object.fromEntries(settings.specs.map(s => [s.label, (values[s.label] || '').trim()]))
    const title = values['Issue title'] || values.Subject || (kind === 'transfers' ? `Transfer to ${values['Requested district']}` : kind === 'corrections' ? `Correction: ${values['Official field']}` : `Handover: ${current.name}`)
    const r = makeRecord(settings.prefix, title, data, kind === 'support' ? 'Open' : 'Submitted', [...photos, ...files])
    save(r); setForm(false); setError(''); setFiles([]); setPhotos([]); setValues({ 'Quarters': current.name, 'Current quarters': current.name, 'Contact information': profile['Contact Number'], Priority: 'Normal' })
  }

  const action = <Button variant="primary" onClick={() => settings ? setForm(true) : go('apply')}>{kind === 'maintenance' ? <Wrench size={17} /> : <FilePlus2 size={17} />} {settings?.action || 'New application'}</Button>

  return <>
    <Heading title={settings?.title || 'My applications'} action={action} />
    <Panel title="">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 max-w-xl">
          <div className="flex-1 min-w-[200px]">
            <SearchBox value={query} onChange={setQuery} placeholder="Search title or reference…" />
          </div>
          <div className="w-44">
            <Select label="" value={filter} onChange={setFilter} options={statuses} placeholder="All statuses" allowEmpty />
          </div>
        </div>
        {(query || filter) && (
          <Button variant="ghost" className="text-xs! px-2.5!" onClick={() => { setQuery(''); setFilter('') }}>
            Clear filters
          </Button>
        )}
      </div>
      {shown.length ? <Table headers={['Reference', kind === 'applications' ? 'Preferred quarters' : 'Title', 'Submitted', ...(kind === 'maintenance' ? ['Category', 'Priority', 'Assigned officer', 'Est. completion'] : []), 'Status', 'Last updated', 'Actions']} rows={shown.map(r => [
        <strong key={r.id} className="text-brand">{r.id}</strong>,
        <span key={r.id} className="max-w-[200px] sm:max-w-[280px] truncate block font-semibold text-ink" title={r.title}>{r.title}</span>,
        r.status === 'Draft' ? 'Not submitted' : date(r.submitted || r.created),
        ...(kind === 'maintenance' ? [r.fields['Maintenance category'] || r.fields['Maintenance Category'] || '—', r.fields.Priority || '—', <span key={`${r.id}-off`} className="max-w-[140px] truncate block" title={r.fields['Assigned officer'] || 'Not provided'}>{r.fields['Assigned officer'] || 'Not provided'}</span>, r.fields['Estimated completion'] || 'Not provided'] : []),
        <Badge key={r.id}>{r.status}</Badge>,
        date(r.updated),
        <div key={r.id} className="flex flex-wrap gap-1 justify-end">
          <Button aria-label="View details" title="View details" onClick={() => show(r)}><Eye size={15} /></Button>
          {kind === 'applications' && ['Draft', 'Returned for Correction'].includes(r.status) && <Button onClick={() => resume(r)}>Continue</Button>}
        </div>
      ])} /> : <Empty title={records.length ? 'No matching records' : 'No requests yet'} description={records.length ? 'Try another search or status.' : 'New demo requests will be listed here for this session.'} action={records.length ? <Button onClick={() => { setQuery(''); setFilter('') }}>Clear filters</Button> : action} />}
    </Panel>
    {form && settings && <Modal title={settings.action} close={() => setForm(false)}><form className="grid gap-4" onSubmit={e => { e.preventDefault(); submit() }}><p className="text-muted">Use non-sensitive sample information.</p><Inputs specs={settings.specs} values={values} change={(k, v) => { setError(''); setValues({ ...values, [k]: v }) }} />{kind === 'renovations' && <Files label="Supporting photos" files={photos} setFiles={setPhotos} images />}<Files label={settings.files} files={files} setFiles={setFiles} images={kind === 'maintenance'} />{error && <p role="alert" className="text-red-800 font-bold">{error}</p>}<div className="flex flex-wrap justify-end gap-2"><Button onClick={() => setForm(false)}>Cancel</Button><Button type="submit" variant="primary">Submit request</Button></div></form></Modal>}
  </>
}

export function ApprovalTrackingView({ applications, onShow }: { applications: RecordItem[]; onShow: (r: RecordItem) => void }) {
  return (
    <>
      <Heading title="Approval Tracking" description="Mandatory 6-stage workflow tracking for all lodged accommodation applications" />
      <div className="space-y-4">
        {applications.filter(r => r.status !== 'Draft').map(app => (
          <Panel key={app.id} title={`${app.id} — ${app.title}`} subtitle={`Submitted on ${date(app.submitted || app.created)} · Current Status: ${app.status}`} action={<Button onClick={() => onShow(app)}><Eye size={15}/> Full Details</Button>}>
            <SixStageWorkflowTracker record={app} />
          </Panel>
        ))}
      </div>
    </>
  )
}

export function WaitingListView({ go }: { go: Go }) {
  return (
    <>
      <Heading title="Waiting List Dashboard" description="Live position tracking and matching quarters availability alerts" />

      {/* Matching Available Unit Alert */}
      <div className="mb-5 rounded-2xl border border-emerald-300 bg-gradient-to-r from-emerald-50 via-[#f0fdf4] to-teal-50 p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
              <Sparkles size={22} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <Badge tone="green">Matching Quarters Verified</Badge>
                <span className="text-xs font-extrabold text-emerald-900">Jaffna Regional Complex</span>
              </div>
              <h3 className="mt-1 text-base font-black text-emerald-950">A matching Category B unit (SLT-Q-005-U01) is currently available!</h3>
              <p className="mt-0.5 text-xs font-medium text-emerald-800">
                You are <strong>Position #1</strong> in the waiting queue for Jaffna District. Final allocation subject to authorized officer signoff.
              </p>
            </div>
          </div>
          <Button variant="primary" className="bg-emerald-800 text-white hover:bg-emerald-900 border-none" onClick={() => go('quarters')}>
            View Matching Quarters <ArrowRight size={16} />
          </Button>
        </div>
      </div>

      <Panel title="Waiting List Queue Status">
        <Table
          headers={['Waiting Ref', 'Application ID', 'Quarters', 'District', 'Priority Points', 'Queue Position', 'Days Waiting', 'Status Badge']}
          rows={waitingListSeed.map(wl => [
            <strong key={wl.id} className="text-brand font-black">{wl.id}</strong>,
            wl.fields['Application Reference'],
            <span key={wl.id} className="max-w-[200px] sm:max-w-[280px] truncate block font-semibold text-ink" title={wl.title}>{wl.title}</span>,
            wl.fields['Requested District'],
            <span key={wl.id} className="font-extrabold text-emerald-700">✨ {wl.fields['Priority Points']}</span>,
            <span key={wl.id} className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-0.5 text-xs font-extrabold text-brand">
              Position #{wl.fields['Current Position']}
            </span>,
            wl.fields['Days Waiting'],
            <Badge key={wl.id} tone="amber">{wl.fields['Priority Status']}</Badge>
          ])}
        />
      </Panel>
    </>
  )
}

export function RejectedApplicationsView({ go }: { go: Go }) {
  return (
    <>
      <Heading title="Rejected Applications History" description="Transparent rejection tracking with notices and re-apply options" />
      <Panel title="">
        <Table
          headers={['Application Ref', 'Quarters', 'Rejection Date', 'Rejected Level', 'Reason', 'Actions']}
          rows={rejectedAppsSeed.map(app => [
            <strong key={app.id} className="text-brand">{app.id}</strong>,
            <span key={app.id} className="max-w-[200px] truncate block font-semibold text-ink" title={app.title}>{app.title}</span>,
            date(app.fields['Rejection Date']),
            <Badge key={app.id} tone="red">{app.fields['Rejection Level']}</Badge>,
            <span key={app.id} className="text-xs font-medium text-slate-700 max-w-[220px] sm:max-w-[300px] truncate block" title={app.rejectionReason}>{app.rejectionReason}</span>,
            <div key={app.id} className="flex flex-wrap gap-1 justify-end">
              <Button aria-label="Download Rejection Notice" title="Download Rejection Notice" onClick={() => download(app.rejectionNoticeDoc || 'rejection-notice.txt', `SLTMOBITEL Application Rejection Notice\nRef: ${app.id}\nReason: ${app.rejectionReason}`)}>
                <Download size={14}/>
              </Button>
              <Button variant="primary" className="text-xs!" onClick={() => go('quarters')}>
                Re-Apply <ArrowRight size={14}/>
              </Button>
            </div>
          ])}
        />
      </Panel>
    </>
  )
}

export function RecordDetails({ record, kind, close, update }: { record: RecordItem; kind: Flow | 'applications' | 'agreements'; close: () => void; update: (r: RecordItem) => void }) {
  const [confirm, setConfirm] = useState(false)
  const events = record.history || [{ status: record.status, day: record.updated, note: 'Initial record created.' }]
  const set = (changes: Partial<RecordItem>) => {
    const day = iso(shift())
    update({ ...record, ...changes, updated: day, history: changes.status && changes.status !== record.status ? [...events, { status: changes.status, day, note: 'Status updated' }] : events })
  }

  return <Modal title={record.title} close={close}>
    <div className="mb-5 rounded-2xl border border-line bg-gradient-to-r from-blue-50/80 via-[#f0f7ff] to-emerald-50/60 p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/60 pb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-black text-brand bg-blue-50/90 px-2.5 py-1 rounded-lg border border-blue-200 shadow-2xs">{record.id}</span>
          <Badge>{record.status}</Badge>
        </div>
        <span className="text-xs font-bold text-muted">Last Updated: {date(record.updated)}</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
        <div>
          <span className="text-[11px] font-extrabold text-muted uppercase">Submitted On</span>
          <strong className="block text-ink">{record.status === 'Draft' ? 'Not submitted' : date(record.submitted || record.created)}</strong>
        </div>
        <div>
          <span className="text-[11px] font-extrabold text-muted uppercase">Approval Stage</span>
          <strong className="block text-[#073b70]">{record.approvalStage || 'In Workflow'}</strong>
        </div>
        <div>
          <span className="text-[11px] font-extrabold text-muted uppercase">RTOM Email Status</span>
          <strong className="block text-emerald-700 font-extrabold">{record.rtomNotified ? 'Dispatched' : 'Pending'}</strong>
        </div>
        <div>
          <span className="text-[11px] font-extrabold text-muted uppercase">RTOM Contact</span>
          <strong className="block text-slate-700 truncate">{record.rtomEmail || 'rtom.colombo@slt.lk'}</strong>
        </div>
      </div>
    </div>

    <div className="space-y-4">
      <div>
        <h4 className="text-xs font-black uppercase tracking-wider text-[#073b70] mb-2">Record Specifications</h4>
        <Facts items={[
          ['Submitted Date', record.status === 'Draft' ? 'Not submitted' : date(record.submitted || record.created)],
          ['Last Updated', date(record.updated)],
          ...(record.status === 'Waiting List' ? [['Waiting List Position', `Position #${record.waitingPosition || 1}`] as [string, string]] : []),
          ...Object.entries(record.fields)
        ]} />
      </div>

      {kind === 'applications' && (
        <SixStageWorkflowTracker record={record} />
      )}

      <div className="rounded-2xl border border-line bg-canvas p-4">
        <strong className="block text-xs font-black text-[#073b70] uppercase tracking-wider mb-1">
          {kind === 'support' ? 'Officer responses' : 'Authorized Officer Comments'}
        </strong>
        <p className="text-xs font-medium text-slate-700 leading-relaxed">
          {record.officerNote || 'No official administrative comments have been added to this record yet.'}
        </p>
      </div>

      {!!record.files?.length && <div className="rounded-2xl border border-line p-4 bg-white">
        <strong className="block text-xs font-black text-[#073b70] uppercase tracking-wider mb-2">Attached Documents</strong>
        <div className="space-y-2">
          {record.files.map((f, i) => {
            const isPdf = /\.pdf$/i.test(f.name)
            return (
              <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-2.5 bg-canvas hover:border-blue-200 transition-colors">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${isPdf ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-blue-100 text-blue-800 border border-blue-200'}`}>
                    {isPdf ? 'PDF' : f.name.split('.').pop()?.toUpperCase() || 'FILE'}
                  </span>
                  <span className="text-xs font-bold text-ink truncate max-w-xs">{f.name}</span>
                </div>
                <Button variant="ghost" className="text-xs! px-2.5!" onClick={() => download(f.name, f)}>Download</Button>
              </div>
            )
          })}
        </div>
      </div>}

      <div className="rounded-2xl border border-line p-4 bg-white space-y-3">
        <h4 className="text-xs font-black uppercase tracking-wider text-[#073b70] flex items-center gap-2">
          <Clock3 size={16} className="text-brand" /> Audit History & Timeline Log
        </h4>
        <div className="relative pl-6 border-l-2 border-blue-200 space-y-4 my-2">
          {events.map((event, i) => {
            const isLatest = i === events.length - 1
            return (
              <div key={`${event.status}-${i}`} className="relative group">
                <span className={`absolute -left-[31px] top-0.5 grid size-5 place-items-center rounded-full border-2 bg-white text-[10px] font-black transition-all ${isLatest ? 'border-brand text-brand ring-4 ring-blue-100' : 'border-slate-300 text-slate-500'}`}>
                  {i + 1}
                </span>
                <div className={`rounded-xl p-3 border text-xs transition-all ${isLatest ? 'border-blue-300 bg-blue-50/80 text-blue-950 shadow-2xs' : 'border-line bg-canvas/70 text-slate-700'}`}>
                  <div className="flex justify-between items-start gap-2">
                    <strong className="font-extrabold text-xs text-[#073b70]">{event.status}</strong>
                    <span className="text-[11px] font-bold text-muted bg-white/80 px-2 py-0.5 rounded border border-line">{date(event.day)}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted font-medium leading-relaxed">{event.note || 'Workflow stage transition logged'}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>

    {((kind === 'applications' || kind === 'transfers') && record.status === 'Submitted') && (confirm ? <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs"><p className="mb-2 font-bold text-red-900">Cancel this application request?</p><div className="flex gap-2"><Button variant="secondary" onClick={() => setConfirm(false)}>Keep Request</Button><Button variant="danger" onClick={() => { set({ status: 'Cancelled' }); setConfirm(false) }}>Confirm Cancellation</Button></div></div> : <Button className="mt-4 text-xs!" variant="ghost" onClick={() => setConfirm(true)}>Cancel Request</Button>)}
  </Modal>
}
