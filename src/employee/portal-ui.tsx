import { useEffect, useId, useRef, useState } from 'react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, Download, FolderOpen, MapPin, Search, ShieldCheck, Sparkles, X, XCircle } from 'lucide-react'
import { date, money } from './portal-data'
import type { RecordItem } from './portal-data'

export const card = 'rounded-2xl border border-line bg-white shadow-[0_4px_18px_rgba(15,45,75,0.045)] transition-all duration-200 hover:border-[#b9d3e8] hover:shadow-[0_8px_24px_rgba(15,45,75,0.075)]'
export const control = 'min-h-11 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus-visible:outline-none focus:border-[#0066b3] focus:ring-2 focus:ring-blue-100 transition-all duration-200'

export function Button({ variant = 'secondary', className = '', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' }) {
  const styles = {
    primary: 'bg-[#0066b3] text-white shadow-sm hover:bg-[#00508f] hover:shadow-md active:scale-[0.99]',
    secondary: 'border border-line bg-white text-ink hover:bg-blue-50/50 hover:border-blue-300 active:scale-[0.99]',
    ghost: 'text-[#0066b3] hover:bg-blue-50 active:scale-[0.99]',
    danger: 'bg-red-700 text-white hover:bg-red-800 shadow-sm hover:shadow-md active:scale-[0.99]'
  }
  return <button type={type} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-extrabold focus-visible:outline-brand transition-all duration-200 disabled:opacity-55 ${styles[variant]} ${className}`} {...props} />
}

export function Badge({ children, tone }: { children: string; tone?: string }) {
  const color = tone || (/Active|Available|Verified|Paid|Approved|Completed|Resolved|Posted/.test(children) ? 'green' : /Overdue|Rejected|Expired|Maintenance|Unfit/.test(children) ? 'red' : /Pending|Assigned|Waiting|Under Review|Regional Review/.test(children) ? 'amber' : /Cancelled|Draft|Allocated|Closed/.test(children) ? 'gray' : 'blue')
  const styles: Record<string, string> = {
    green: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
    red: 'bg-red-50 text-red-800 border border-red-200',
    amber: 'bg-amber-50 text-amber-900 border border-amber-200',
    gray: 'bg-slate-100 text-slate-700 border border-slate-200',
    blue: 'bg-blue-50 text-blue-800 border border-blue-200',
    teal: 'bg-teal-50 text-teal-800 border border-teal-200',
    purple: 'bg-purple-50 text-purple-800 border border-purple-200'
  }
  const isPulsing = /Pending|Under Review|In Progress|Assigned|Waiting/.test(children)

  return (
    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold backdrop-blur-xs transition-all ${styles[color]}`}>
      {isPulsing ? (
        <span className="relative flex size-1.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75" />
          <span className="relative inline-flex size-1.5 rounded-full bg-current" />
        </span>
      ) : (
        <i className="size-1.5 shrink-0 rounded-full bg-current" />
      )}
      {children}
    </span>
  )
}

export function AuditActionBadge({ actionType }: { actionType: string }) {
  const type = actionType.toUpperCase()
  const tone = (type === 'CREATE' || type === 'APPROVE') ? 'green' : (type === 'VERIFY' || type === 'INSPECT') ? 'amber' : (type === 'DELETE' || type === 'REJECT') ? 'red' : 'blue'
  const styles: Record<string, string> = {
    green: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    amber: 'bg-amber-100 text-amber-900 border-amber-300',
    red: 'bg-red-100 text-red-900 border-red-300',
    blue: 'bg-blue-100 text-blue-900 border-blue-300',
  }
  return <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${styles[tone]}`}>{type}</span>
}

export function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="grid content-start gap-1.5 font-bold">{label}<input className={`${control} font-medium ${props.readOnly ? 'bg-slate-50' : ''}`} {...props} /></label>
}

export function Area({ label, value, onChange, required, readOnly }: { label: string; value: string; onChange: (v: string) => void; required?: boolean; readOnly?: boolean }) {
  return <label className="grid gap-1.5 font-bold">{label}<textarea rows={4} required={required && !readOnly} readOnly={readOnly} className={`${control} font-medium ${readOnly ? 'bg-slate-50 opacity-70 cursor-not-allowed' : ''}`} value={value} onChange={e => onChange(e.target.value)} /></label>
}

export function Select({ label, options, value, onChange, placeholder = 'Select an option', required, allowEmpty = true }: { label: string; options: readonly string[]; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean; allowEmpty?: boolean }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null), id = useId()
  const items = allowEmpty ? ['', ...options] : options
  return <div ref={root} className={`relative grid content-start gap-1.5 ${open ? 'z-[120]' : 'z-10'}`} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }} onKeyDown={e => {
    if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); trigger.current?.focus() }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!open) { setOpen(true); requestAnimationFrame(() => root.current?.querySelector<HTMLButtonElement>('[role=option]')?.focus()); return } const buttons = [...(root.current?.querySelectorAll<HTMLButtonElement>('[role=option]') || [])]; const i = buttons.indexOf(document.activeElement as HTMLButtonElement); buttons[(i + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length]?.focus() }
  }}>
    {label && <span id={`${id}-label`} className="font-bold">{label}{required ? ' *' : ''}</span>}
    <button ref={trigger} type="button" aria-labelledby={label ? `${id}-label ${id}-value` : `${id}-value`} aria-haspopup="listbox" aria-controls={open ? id : undefined} aria-expanded={open} className={`${control} flex items-center justify-between gap-2 text-left font-semibold`} onClick={() => setOpen(!open)}><span id={`${id}-value`}>{value || placeholder}</span><ChevronDown size={16} className="shrink-0 text-muted" /></button>
    {open && <div id={id} role="listbox" aria-labelledby={label ? `${id}-label` : undefined} className="absolute top-full left-0 right-0 z-[120] mt-1 max-h-60 overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-2xl">{items.map(item => <button type="button" role="option" aria-selected={item === value} key={item} onClick={() => { onChange(item); setOpen(false); trigger.current?.focus() }} className="flex min-h-10 w-full items-center justify-between gap-1 rounded-lg px-3 text-left hover:bg-blue-50 focus-visible:outline-brand">{item || placeholder}{item === value && <Check size={16} />}</button>)}</div>}
  </div>
}

export function SearchBox({ value, onChange, placeholder = 'Search…' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <label className="relative block"><Search size={17} className="pointer-events-none absolute top-3.5 left-3.5 text-muted" /><input aria-label={placeholder} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={`${control} pl-10`} /></label>
}

export function Heading({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-[27px] leading-tight font-extrabold tracking-[-.035em] sm:text-[32px]">{title}</h1>{description && <p className="mt-1.5 text-muted">{description}</p>}</div>{action}</div>
}

export function Panel({ title, subtitle, action, children, className = '' }: { title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  const hasHeader = Boolean((title && title.trim()) || subtitle || action)
  return (
    <section className={`${card} min-w-0 p-5 relative overflow-hidden ${className}`}>
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#073b70]/20 via-[#0066b3]/30 to-[#00a94f]/20" />
      {hasHeader && (
        <div className="mb-[18px] flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <div>
            {title && title.trim() && <h2 className="text-[18px] font-black tracking-[-.035em] text-[#073b70]">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-sm font-medium text-muted">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function TextLink({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button className="inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-extrabold text-brand hover:underline" onClick={onClick}>{children}<ArrowUpRight size={15} /></button>
}

export function Empty({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="grid justify-items-center gap-2 rounded-xl border border-dashed border-line bg-canvas px-4 py-9 text-center"><FolderOpen className="mb-1 text-brand" /><strong>{title}</strong><p className="max-w-lg text-muted">{description}</p>{action}</div>
}

export function Table({ headers, rows, pageSize: initialPageSize = 8 }: { headers: string[]; rows: ReactNode[][]; pageSize?: number }) {
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialPageSize)

  useEffect(() => {
    setCurrentPage(1)
  }, [rows.length, pageSize])

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const pageIndex = Math.min(currentPage, totalPages)
  const paginatedRows = rows.slice((pageIndex - 1) * pageSize, pageIndex * pageSize)

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-2xs">
        <table className="w-full text-left text-xs sm:text-sm border-collapse">
          <thead className="bg-[#072d55] text-white">
            <tr className="border-0">
              {headers.map((h, i) => {
                const isActions = h.toLowerCase() === 'actions' || h.toLowerCase() === 'action'
                return (
                  <th
                    scope="col"
                    key={i}
                    className={`px-3.5 py-2.5 font-extrabold whitespace-nowrap border-0 ${
                      isActions
                        ? 'sticky right-0 bg-[#072d55] z-20 text-right'
                        : ''
                    }`}
                  >
                    {h}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {paginatedRows.map((r, i) => (
              <tr key={i} className="hover:bg-blue-50/40 group transition-colors">
                {r.map((cell, j) => {
                  const headerName = headers[j] || ''
                  const isActions = headerName.toLowerCase() === 'actions' || headerName.toLowerCase() === 'action'
                  const isLongCol = /description|title|quarters|reason|details|subject|category|officer|facilities|address|feature|location|notes|quarter|building/i.test(headerName)

                  return (
                    <td
                      key={j}
                      className={`px-3.5 py-2.5 align-middle whitespace-nowrap border-0 ${
                        isActions
                          ? 'sticky right-0 bg-white group-hover:bg-[#f2f7fc] z-10 text-right'
                          : ''
                      }`}
                    >
                      {typeof cell === 'string' ? (
                        <span
                          className={`block ${
                            isLongCol || cell.length > 18
                              ? 'max-w-[140px] sm:max-w-[220px] truncate align-middle'
                              : ''
                          }`}
                          title={cell}
                        >
                          {cell}
                        </span>
                      ) : (
                        cell
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rows.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/80 bg-canvas/60 px-3.5 py-2 text-xs font-bold text-slate-700">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-muted">
              Showing <strong className="text-ink">{(pageIndex - 1) * pageSize + 1}</strong> to <strong className="text-ink">{Math.min(pageIndex * pageSize, rows.length)}</strong> of <strong className="text-ink">{rows.length}</strong> entries
            </span>
            <div className="flex items-center gap-1.5 text-muted">
              <label htmlFor="table-page-size" className="text-[11px] font-bold">Per page:</label>
              <select
                id="table-page-size"
                value={pageSize}
                onChange={e => setPageSize(Number(e.target.value))}
                className="rounded-lg border border-line bg-white px-2 py-1 text-xs font-bold text-ink focus:border-[#0066b3] focus:outline-none"
              >
                <option value={5}>5</option>
                <option value={8}>8</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={pageIndex <= 1}
              onClick={() => setCurrentPage(1)}
              title="First page"
              className="grid size-7.5 place-items-center rounded-lg border border-line bg-white text-ink hover:bg-blue-50 hover:text-brand disabled:opacity-40 transition-all cursor-pointer"
            >
              «
            </button>
            <button
              type="button"
              disabled={pageIndex <= 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="inline-flex min-h-7.5 items-center gap-1 rounded-lg border border-line bg-white px-2 py-1 text-xs font-extrabold text-ink hover:bg-blue-50 hover:text-brand disabled:opacity-40 transition-all cursor-pointer"
            >
              <ChevronLeft size={14} /> Prev
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - pageIndex) <= 1)
              .map((pNum, idx, arr) => {
                const prevNum = arr[idx - 1]
                const showEllipsis = prevNum && pNum - prevNum > 1
                return (
                  <span key={pNum} className="flex items-center gap-1">
                    {showEllipsis && <span className="px-1 text-muted">…</span>}
                    <button
                      type="button"
                      onClick={() => setCurrentPage(pNum)}
                      className={`grid size-7.5 place-items-center rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                        pNum === pageIndex
                          ? 'bg-[#073b70] text-white shadow-xs'
                          : 'border border-line bg-white text-slate-700 hover:bg-blue-50 hover:text-brand'
                      }`}
                    >
                      {pNum}
                    </button>
                  </span>
                )
              })}

            <button
              type="button"
              disabled={pageIndex >= totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              className="inline-flex min-h-7.5 items-center gap-1 rounded-lg border border-line bg-white px-2 py-1 text-xs font-extrabold text-ink hover:bg-blue-50 hover:text-brand disabled:opacity-40 transition-all cursor-pointer"
            >
              Next <ChevronRight size={14} />
            </button>
            <button
              type="button"
              disabled={pageIndex >= totalPages}
              onClick={() => setCurrentPage(totalPages)}
              title="Last page"
              className="grid size-7.5 place-items-center rounded-lg border border-line bg-white text-ink hover:bg-blue-50 hover:text-brand disabled:opacity-40 transition-all cursor-pointer"
            >
              »
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {items.map(([key, value]) => (
        <div key={key} className="rounded-xl border border-line bg-canvas/80 p-3 shadow-2xs hover:border-blue-200 transition-colors">
          <span className="block text-[11px] font-extrabold uppercase tracking-wider text-muted">{key}</span>
          <span className="mt-1 block text-sm font-extrabold text-ink break-words">{value || 'Not provided'}</span>
        </div>
      ))}
    </div>
  )
}

export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const id = useId()
  useEffect(() => {
    const onEscape = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.addEventListener('keydown', onEscape)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onEscape)
      document.body.style.overflow = previous
    }
  }, [close])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 p-3 sm:p-4 backdrop-blur-md overflow-y-auto" onClick={e => { if (e.target === e.currentTarget) close() }}>
      <div className="relative my-auto max-h-[92dvh] w-[min(94vw,740px)] overflow-y-auto rounded-3xl border border-line/80 bg-white text-ink shadow-2xl overflow-hidden" role="dialog" aria-modal="true" aria-labelledby={id}>
        <div className="h-1.5 w-full bg-gradient-to-r from-[#073b70] via-[#086345] to-[#00a94f]" />
        <div className="flex items-center justify-between gap-3 border-b border-line bg-gradient-to-r from-[#edf6ff] via-[#eaf4fe] to-[#e8f7ef] px-5 py-4 sm:px-6">
          <h2 id={id} className="text-lg font-black text-[#073b70] flex items-center gap-2">{title}</h2>
          <Button variant="ghost" aria-label="Close dialog" className="size-8 px-0! rounded-full text-muted hover:text-ink hover:bg-white shadow-xs" onClick={close}><X size={18} /></Button>
        </div>
        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  )
}

export function Files({ label = 'Supporting documents', files, setFiles, images = false }: { label?: string; files: File[]; setFiles: (files: File[]) => void; images?: boolean }) {
  const [error, setError] = useState('')
  return <div className="grid gap-2"><label className="grid gap-1.5 font-bold">{label}<input multiple type="file" accept={images ? '.jpg,.jpeg,.png' : '.pdf,.jpg,.jpeg,.png'} className={control} onChange={e => { const entries = Array.from(e.target.files || []); const good = entries.filter(f => (images ? /\.(png|jpe?g)$/i : /\.(pdf|png|jpe?g)$/i).test(f.name) && f.size > 0 && f.size <= 5 * 1024 * 1024); setError(good.length !== entries.length ? 'Choose a non-empty supported file of 5 MB or less.' : ''); setFiles([...files, ...good]); e.target.value = '' }} /></label><p className="text-muted">{images ? 'JPG or PNG' : 'PDF, JPG or PNG'} · Up to 5 MB per file · retained in this session only.</p>{error && <p role="alert" className="text-red-800">{error}</p>}{files.map((f, i) => <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-canvas px-3" key={`${f.name}-${i}`}><span className="break-all">{f.name} · {f.type || f.name.split('.').at(-1)} · {Math.ceil(f.size / 1024)} KB · Ready</span><Button aria-label={`Remove ${f.name}`} variant="ghost" onClick={() => setFiles(files.filter((_, j) => i !== j))}><X size={16} /></Button></div>)}</div>
}

export function download(name: string, content: File | string) {
  const url = URL.createObjectURL(typeof content === 'string' ? new Blob([content], { type: 'text/plain' }) : content)
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function SalaryDeductionCalculator({ rental }: { rental: number }) {
  const [salary, setSalary] = useState('')
  const amount = Number(salary)
  const valid = salary !== '' && Number.isFinite(amount) && amount > 0
  return <Panel title="Salary deduction estimate" subtitle="Estimate the effect of the listed monthly rent on your salary. Other payroll deductions are not included.">
    <div className="grid gap-4">
      <Field label="Monthly salary before rental deduction (LKR)" type="number" min={0} step="0.01" inputMode="decimal" value={salary} onChange={e => setSalary(e.target.value)} />
      <div aria-live="polite">
        <Facts items={[['Monthly rent', money(rental)], ['Salary after rent', valid ? money(amount - rental) : 'Enter your salary'], ['Share of salary', valid ? `${(rental / amount * 100).toFixed(1)}%` : 'Enter your salary']]} />
      </div>
    </div>
  </Panel>
}

export function FloorPlanView({ quarterName }: { quarterName: string }) {
  return (
    <div className="rounded-2xl border border-line bg-gradient-to-br from-slate-900 via-slate-800 to-[#072d55] p-4 text-white shadow-md">
      <div className="mb-3 flex items-center justify-between text-xs font-bold text-blue-200">
        <span className="flex items-center gap-1.5"><Sparkles size={14} className="text-[#5ce09b]"/> Architectural Floor Plan Layout · {quarterName}</span>
        <span className="rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-blue-200 border border-blue-400/30">Scale 1:100</span>
      </div>
      <div className="relative mx-auto max-w-md rounded-xl border-2 border-blue-400/40 bg-slate-900/90 p-3.5 font-sans text-xs shadow-inner backdrop-blur-sm bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:16px_16px]">
        <div className="grid grid-cols-2 gap-2.5 text-center">
          <div className="rounded-lg border-2 border-dashed border-blue-400 bg-blue-950/60 p-3 backdrop-blur-xs">
            <strong className="block text-blue-300 font-extrabold">🛋️ Living & Dining Room</strong>
            <span className="text-blue-200/80 text-[11px] font-semibold">20' x 15'</span>
          </div>
          <div className="rounded-lg border-2 border-dashed border-emerald-400 bg-emerald-950/60 p-3 backdrop-blur-xs">
            <strong className="block text-emerald-300 font-extrabold">🛏️ Master Bedroom (Ensuite)</strong>
            <span className="text-emerald-200/80 text-[11px] font-semibold">15' x 12'</span>
          </div>
          <div className="rounded-lg border-2 border-dashed border-purple-400 bg-purple-950/60 p-3 backdrop-blur-xs">
            <strong className="block text-purple-300 font-extrabold">🛏️ Bedroom 2</strong>
            <span className="text-purple-200/80 text-[11px] font-semibold">12' x 11'</span>
          </div>
          <div className="rounded-lg border-2 border-dashed border-amber-400 bg-amber-950/60 p-3 backdrop-blur-xs">
            <strong className="block text-amber-300 font-extrabold">🍳 Kitchen & Pantry</strong>
            <span className="text-amber-200/80 text-[11px] font-semibold">12' x 10'</span>
          </div>
        </div>
        <div className="mt-2.5 flex justify-between rounded-lg border border-slate-700 bg-slate-800/90 p-2.5 text-center text-xs font-extrabold text-blue-100">
          <span>🚗 Attached Garage & Parking</span>
          <span>🌿 Private Verandah</span>
        </div>
      </div>
    </div>
  )
}

export function NeighborhoodAmenitiesView({ quarterName }: { quarterName: string }) {
  const amenities = [
    { name: 'SLT RTOM Regional Office', distance: '1.2 km', time: '4 mins drive', type: 'SLT Workstation', icon: '🏢' },
    { name: 'SLT Mobitel Fiber Exchange / POP', distance: '0.8 km', time: '2 mins drive', type: 'Telecom Node', icon: '⚡' },
    { name: 'Nearest Government Hospital', distance: '2.5 km', time: '8 mins drive', type: 'Healthcare', icon: '🏥' },
    { name: 'Main Railway Station', distance: '1.5 km', time: '5 mins drive', type: 'Public Transport', icon: '🚆' },
    { name: 'SLT Employee Shuttle Pickup', distance: '200 m', time: '3 mins walk', type: 'SLT Shuttle', icon: '🚌' },
    { name: 'Supermarket & Shopping Mall', distance: '1.0 km', time: '4 mins drive', type: 'Retail', icon: '🛒' },
    { name: 'National School & College', distance: '1.8 km', time: '6 mins drive', type: 'Education', icon: '🏫' },
  ]
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-[#00569c] via-[#007baf] to-[#00a94f] p-3.5 text-white shadow-xs">
        <div>
          <strong className="block text-sm font-extrabold">🏙️ Neighborhood & Infrastructure Matrix</strong>
          <span className="text-xs text-blue-100 font-medium">Nearby facilities for {quarterName}</span>
        </div>
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold backdrop-blur-xs">SLT Certified Location</span>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {amenities.map(a => (
          <div key={a.name} className="flex items-start gap-3 rounded-xl border border-line bg-canvas p-3 transition-all hover:border-blue-300 hover:bg-white">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-100 text-lg">{a.icon}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <strong className="text-xs font-extrabold text-ink truncate">{a.name}</strong>
                <span className="text-[10px] font-extrabold text-brand bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 shrink-0">{a.type}</span>
              </div>
              <p className="mt-0.5 text-xs text-muted font-bold">{a.distance} · <span className="text-emerald-700">{a.time}</span></p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function InspectionBookingView({ quarterName }: { quarterName: string }) {
  const [selectedDate, setSelectedDate] = useState('2025-04-10')
  const [selectedSlot, setSelectedSlot] = useState('10:00 AM - 11:00 AM')
  const [booked, setBooked] = useState(false)

  const slots = ['09:00 AM - 10:00 AM', '10:00 AM - 11:00 AM', '02:00 PM - 03:00 PM', '04:00 PM - 05:00 PM']

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-line bg-gradient-to-br from-white to-blue-50/40 p-4 shadow-2xs">
        <h3 className="text-sm font-black text-[#073b70] flex items-center gap-2">
          📅 Book Physical Walkthrough Inspection
        </h3>
        <p className="text-xs text-muted font-medium mt-0.5">
          Schedule an in-person physical inspection of {quarterName} accompanied by an SLT Estates Officer.
        </p>

        {booked ? (
          <div className="mt-4 rounded-2xl border border-emerald-300 bg-gradient-to-r from-emerald-50 via-[#f0fdf4] to-teal-50 p-4 text-emerald-950 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 font-black text-emerald-900 text-sm">
              <span className="grid size-6 place-items-center rounded-full bg-emerald-600 text-white"><Check size={14} /></span> Inspection Appointment Confirmed!
            </div>
            <p className="text-xs font-medium">
              Your walkthrough inspection for <strong>{quarterName}</strong> is scheduled for <strong className="font-extrabold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200">{selectedDate}</strong> at <strong className="font-extrabold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200">{selectedSlot}</strong>.
            </p>
            <p className="text-[11px] text-emerald-800 font-semibold">An SMS & email confirmation code has been dispatched to your SLT corporate contact.</p>
            <Button variant="secondary" className="text-xs! mt-2 bg-white! border-emerald-300! hover:bg-emerald-50!" onClick={() => setBooked(false)}>Reschedule Inspection</Button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 font-bold text-xs text-ink">
                Preferred Inspection Date
                <input
                  type="date"
                  value={selectedDate}
                  min="2025-04-01"
                  onChange={e => setSelectedDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-blue-200 focus:border-brand"
                />
              </label>

              <div className="grid gap-1 font-bold text-xs text-ink">
                <span>Select Time Slot</span>
                <div className="grid grid-cols-2 gap-1.5 mt-1">
                  {slots.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSlot(s)}
                      className={`rounded-xl px-2 py-2 text-[11px] font-black transition-all border shadow-2xs ${selectedSlot === s ? 'bg-gradient-to-r from-[#073b70] to-[#0066b3] text-white border-brand shadow-xs scale-[1.02]' : 'bg-white text-slate-700 border-line hover:border-blue-300 hover:bg-blue-50/50'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button variant="primary" className="w-full text-xs! mt-2 shadow-xs" onClick={() => setBooked(true)}>
              Confirm Inspection Appointment
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export function OfficialDocumentLetterhead({ title, refNo, dateStr, children }: { title: string; refNo: string; dateStr: string; children: ReactNode }) {
  const logo = `${import.meta.env.BASE_URL}sltmobitel-logo.webp`
  return (
    <div id="slt-letterhead-document" className="slt-letterhead rounded-2xl border border-line bg-white p-5 shadow-md text-ink font-sans space-y-4">
      <div className="relative flex flex-wrap items-center justify-between border-b-2 border-[#073b70] pb-4 gap-3 after:absolute after:bottom-[-4px] after:left-0 after:h-1 after:w-16 after:bg-[#00a94f]">
        <div className="flex items-center gap-4">
          <img src={logo} alt="SLTMOBITEL" className="h-auto w-40 max-w-full object-contain" />
          <div>
            <strong className="block text-sm font-extrabold tracking-wide text-[#073b70]">SRI LANKA TELECOM PLC</strong>
            <span className="text-[11px] text-muted font-bold block">Quarters Management System</span>
            <span className="text-[10px] text-muted block">Lotus Road, Colombo 01, Sri Lanka · www.slt.lk</span>
          </div>
        </div>
        <div className="text-right text-xs font-bold">
          <span className="inline-block border-l-2 border-[#00a94f] px-2.5 py-1 text-[#073b70]">Ref: {refNo}</span>
          <span className="block text-muted text-[11px] mt-1">Date: {dateStr}</span>
        </div>
      </div>

      <div className="border-b border-line py-2">
        <h3 className="text-base font-extrabold uppercase tracking-wider text-[#073b70]">{title}</h3>
        <span className="mt-1 inline-block text-[10px] font-bold uppercase tracking-wider text-muted">Employee Quarters Administration</span>
      </div>

      <div className="text-xs leading-relaxed space-y-3 font-medium text-slate-800">
        {children}
      </div>

      <div className="mt-5 border-t border-line pt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="text-[11px] text-muted">
            <strong className="block text-ink">Employee Quarters Administration</strong>
            <span>Sri Lanka Telecom PLC</span>
          </div>
        </div>
        <Button variant="primary" className="no-print text-xs! px-4!" onClick={() => window.print()}>
          Print / Export Letterhead PDF
        </Button>
      </div>
    </div>
  )
}

export function SixStageWorkflowTracker({ record }: { record: RecordItem }) {
  const currentStatus = record.status
  const isRejected = currentStatus === 'Rejected'

  const stages = [
    { id: 1, name: 'Stage 1: Application Submitted', role: 'Employee Self-Service', officer: 'Kasun Perera', sla: '0h', done: true, current: false },
    { id: 2, name: 'Stage 2: HR Verification', role: 'HR Operations Officer', officer: 'HR Service Verification', sla: '24h', done: true, current: false },
    { id: 3, name: 'Stage 3: Regional Review (RTOM)', role: 'RTOM / Regional Officer', officer: record.fields['Preferred district'] ? `RTOM ${record.fields['Preferred district']}` : 'RTOM Officer', sla: '48h', done: !['Draft', 'Submitted'].includes(currentStatus), current: currentStatus === 'Submitted' || currentStatus === 'Under Review' },
    { id: 4, name: 'Stage 4: DGM ER & IR Review', role: 'DGM - ER & IR', officer: 'Dilhan Wijesinghe', sla: '72h', done: ['Pending Chief Approval', 'Approved', 'Waiting List'].includes(currentStatus), current: currentStatus === 'Pending Approval' },
    { id: 5, name: 'Stage 5: Mandatory Chief Approval', role: 'Chief Officer / COO', officer: 'Chief Executive Officer', sla: '96h', done: ['Approved', 'Allocated'].includes(currentStatus), current: currentStatus === 'Pending Chief Approval' },
    { id: 6, name: 'Stage 6: Allocation & Agreement', role: 'ER & IR Business Owner', officer: 'Anusha Rodrigo', sla: '120h', done: ['Approved', 'Allocated'].includes(currentStatus), current: currentStatus === 'Approved' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <div>
          <h4 className="text-sm font-black text-[#073b70] flex items-center gap-2">
            <Clock3 size={18} className="text-brand" /> 6-Stage Mandatory Approval Workflow Tracker
          </h4>
          <p className="text-xs text-muted font-medium mt-0.5">
            Application Ref: <code className="font-bold text-brand bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">{record.id}</code> · Official SLT Governance Chain
          </p>
        </div>
        <Badge tone={isRejected ? 'red' : 'blue'}>{currentStatus}</Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {stages.map((st) => {
          const isPassed = st.done && !isRejected
          const isCurrent = st.current && !isRejected
          const isCurrentRejected = isRejected && st.id === 3
          return (
            <div
              key={st.id}
              className={`rounded-2xl border p-4 transition-all duration-200 relative overflow-hidden ${
                isPassed ? 'border-emerald-200/90 bg-gradient-to-br from-emerald-50/90 to-teal-50/50 text-emerald-950 shadow-2xs hover:shadow-xs' :
                isCurrent ? 'border-amber-300/90 bg-gradient-to-br from-amber-50 to-orange-50/60 text-amber-950 ring-2 ring-amber-400/80 shadow-md shadow-amber-200/50 scale-[1.01]' :
                isCurrentRejected ? 'border-red-200 bg-red-50 text-red-950 shadow-2xs' :
                'border-line/70 bg-canvas/70 text-slate-500 opacity-70'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span className={`grid size-7 place-items-center rounded-full text-xs font-black shadow-2xs ${isPassed ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white' : isCurrent ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white animate-pulse' : isCurrentRejected ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {isPassed ? <Check size={14} /> : isCurrentRejected ? <XCircle size={14} /> : st.id}
                </span>
                <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider border border-black/5 text-slate-600">SLA: {st.sla}</span>
              </div>
              <strong className="block text-xs font-black leading-tight mt-1">{st.name}</strong>
              <span className="block text-[11px] font-semibold mt-0.5 opacity-90">{st.role}</span>
              <span className="block text-[10px] font-medium mt-1 text-muted truncate">Assigned: {st.officer}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
