import React, { useEffect, useId, useRef, useState } from "react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import brandLogo from "../imports/Gemini_Generated_Image_93f794cde5e3b5aa-1.png";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  FileText,
  Filter,
  FolderOpen,
  House,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Network,
  Plus,
  RefreshCw,
  Search,
  Settings as SettingsIcon,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserRound,
  Users,
  Wallet,
  Wrench,
  X,
} from "./icons";

export const card = "overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_3px_#073b700f] transition-shadow hover:shadow-[0_6px_18px_#073b7012]";
export const control = "min-h-11 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus-visible:outline-brand";
export const buttonStyle = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-3.5 text-sm font-extrabold text-ink transition-colors hover:bg-canvas focus-visible:outline-brand disabled:opacity-55";
export const primaryStyle = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#00508f] focus-visible:outline-brand disabled:opacity-55";
export const inputStyle = control;

export function Button({
  variant = "secondary",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  const styles = {
    primary: "bg-brand text-white hover:bg-[#00508f]",
    secondary: "border border-line bg-white text-ink hover:bg-canvas",
    ghost: "text-brand hover:bg-blue-50",
    danger: "bg-red-700 text-white hover:bg-red-800",
  };
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-extrabold focus-visible:outline-brand disabled:opacity-55 ${styles[variant]} ${className}`}
      {...props}
    />
  );
}

export function Badge({ children, tone }: { children: string; tone?: string }) {
  const color =
    tone ||
    (/Active|Available|Verified|Paid|Approved|Completed|Resolved|Current|Reconciled/.test(children)
      ? "green"
      : /Overdue|Rejected|Expired|Maintenance|Unfit|Urgent|Action Required/.test(children)
        ? "red"
        : /Pending|Assigned|Waiting|Under Review|Scheduled|Expiring/.test(children)
          ? "amber"
          : /Cancelled|Draft|Allocated|Closed|Inactive/.test(children)
            ? "gray"
            : "blue");
  const styles: Record<string, string> = {
    green: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    red: "bg-red-50 text-red-800 border border-red-200",
    amber: "bg-amber-50 text-amber-900 border border-amber-200",
    gray: "bg-slate-100 text-slate-700 border border-slate-200",
    blue: "bg-blue-50 text-blue-800 border border-blue-200",
    teal: "bg-teal-50 text-teal-800 border border-teal-200",
    purple: "bg-purple-50 text-purple-800 border border-purple-200",
  };
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold ${styles[color]}`}>
      <i className="size-1.5 shrink-0 rounded-full bg-current" />
      {children}
    </span>
  );
}

export function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="grid content-start gap-1.5 font-bold">
      {label}
      <input className={`${control} font-medium ${props.readOnly ? "bg-slate-50" : ""}`} {...props} />
    </label>
  );
}

export function Area({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <label className="grid gap-1.5 font-bold">
      {label}
      <textarea rows={4} required={required} className={`${control} font-medium`} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Heading({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[26px] leading-tight font-black tracking-[-.035em] text-[#073b70] sm:text-[32px]">{title}</h1>
        {description && <p className="mt-1 text-sm font-semibold text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Panel({ title, subtitle, action, children, className = "" }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`${card} min-w-0 p-5 relative overflow-hidden ${className}`}>
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#073b70] via-[#0066b3] to-[#00a94f]" />
      <div className="mb-[18px] flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <div>
          <h2 className="text-[17px] font-black tracking-[-.03em] text-[#073b70]">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs font-semibold text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {items.map(([key, value]) => (
        <div key={key} className="rounded-xl border border-line bg-canvas/80 p-3 shadow-2xs hover:border-blue-200 transition-colors">
          <span className="block text-[11px] font-extrabold uppercase tracking-wider text-muted">{key}</span>
          <span className="mt-1 block text-sm font-extrabold text-ink break-words">{value || "Not provided"}</span>
        </div>
      ))}
    </div>
  );
}

export const adminNavGroups: { label: string; icon: any; pages: [string, any][] }[] = [
  {
    label: "Overview",
    icon: LayoutDashboard,
    pages: [
      ["Dashboard", LayoutDashboard],
      ["Sri Lanka Quarters Map", MapPin],
      ["Analytics & Reports", BarChart3],
    ],
  },
  {
    label: "Property & Inventory",
    icon: Building2,
    pages: [
      ["Quarters / Units", Layers],
      ["Property Register", Building2],
      ["Building Management", House],
      ["Floor Management", Layers],
      ["Categories", Filter],
      ["Availability Management", Check],
      ["Inventory Verification", ShieldCheck],
      ["Regional Management", MapPin],
    ],
  },
  {
    label: "Approvals & Allocation",
    icon: Shield,
    pages: [
      ["Approvals", ClipboardCheck],
      ["Allocation Priority Configuration", BarChart3],
      ["Approval Level Configuration", RefreshCw],
      ["Chief Approval Monitoring", ShieldCheck],
      ["GM / Workflow Manager Config", Users],
      ["Waiting List", Calendar],
      ["Allocation Management", KeyRound],
    ],
  },
  {
    label: "Finance & Payroll",
    icon: Wallet,
    pages: [
      ["Rental Category Management", Wallet],
      ["Rental Percentage Configuration", Wallet],
      ["Rental Calculation Preview", Wallet],
      ["Deduction Ledger", FileText],
      ["Executive Payroll", Wallet],
      ["Non-Executive Payroll", Wallet],
      ["Payroll Reconciliation", RefreshCw],
    ],
  },
  {
    label: "Notifications & RTOM",
    icon: Bell,
    pages: [
      ["Notifications", Bell],
      ["Email Templates & History", Mail],
    ],
  },
  {
    label: "Governance & Control",
    icon: ShieldCheck,
    pages: [
      ["Audit Logs", ShieldCheck],
      ["Access Control", KeyRound],
      ["User Management", Users],
      ["System Configuration", SettingsIcon],
    ],
  },
];

export function Brand({ rail = false }: { rail?: boolean }) {
  const [headerLogoFailed, setHeaderLogoFailed] = useState(false);
  const headerLogo = `${import.meta.env.BASE_URL}sltmobitel-logo.webp`;
  const navLogo = `${import.meta.env.BASE_URL}admin-brand-logo.png`;
  const railFallbackLogo = `${import.meta.env.BASE_URL}slt-logo.png`;

  if (rail) {
    return (
      <span className="grid justify-items-center gap-1">
        <span className="relative h-9 w-8 overflow-hidden rounded-md">
          <img src={navLogo} alt="SLT QMS" className="absolute -top-9 -left-1 size-32 max-w-none" onError={(e) => { e.currentTarget.src = railFallbackLogo; }} />
        </span>
      </span>
    );
  }
  return (
    <span className="flex min-w-0 items-center gap-2 sm:gap-3">
      <span className="relative grid h-12 w-28 shrink-0 place-items-center sm:h-14 sm:w-32 lg:w-36">
        {headerLogoFailed ? (
          <span className="text-sm font-extrabold text-[#073b70]">SLT QMS</span>
        ) : (
          <img
            src={headerLogo}
            alt="SLT QMS"
            className="h-12 w-auto max-w-full object-contain sm:h-14"
            onError={() => setHeaderLogoFailed(true)}
          />
        )}
      </span>
      <span className="grid min-w-0 leading-tight">
        <strong className="truncate text-base sm:text-lg font-black tracking-tight text-[#073b70]">Admin Portal</strong>
        <span className="mt-0.5 hidden truncate text-xs font-extrabold text-muted sm:block">Quarters Management System</span>
      </span>
    </span>
  );
}

export function Sidebar({
  page,
  onNavigate,
  onLogout,
}: {
  page: string;
  onNavigate: (page: string) => void;
  onLogout?: () => void;
}) {
  const sectionPage = page === "Register Property" ? "Property Register" : page;
  const sectionGroup = adminNavGroups.find((group) => group.pages.some(([name]) => name === sectionPage)) ?? adminNavGroups[0];
  const labelStyle = "whitespace-nowrap text-sm font-bold min-[960px]:-translate-x-2 min-[960px]:opacity-0 min-[960px]:group-hover/rail:translate-x-0 min-[960px]:group-hover/rail:opacity-100 min-[960px]:group-has-[:focus-visible]/rail:translate-x-0 min-[960px]:group-has-[:focus-visible]/rail:opacity-100 transition-[opacity,translate] duration-300 ease-in-out";

  return (
    <div id="portal-navigation" className="sticky top-[var(--vercel-header-height,0px)] z-40 min-[960px]:fixed min-[960px]:top-[var(--vercel-header-height,0px)] min-[960px]:bottom-0 min-[960px]:left-0 min-[960px]:flex">
      <aside
        id="main-navigation"
        aria-label="Admin main navigation"
        className="group/rail relative min-w-0 bg-gradient-to-b from-[#072d55] via-[#07528e] to-[#075541] text-white min-[960px]:flex min-[960px]:h-full min-[960px]:w-(--rail-width) min-[960px]:flex-col min-[960px]:border-r min-[960px]:border-white/15 min-[960px]:transition-[width] min-[960px]:duration-300 min-[960px]:ease-in-out"
      >
        <button
          type="button"
          onClick={() => onNavigate("Dashboard")}
          aria-label="SLTMOBITEL Admin Portal dashboard"
          className="hidden h-[72px] w-full shrink-0 items-center gap-3 overflow-hidden border-b border-white/15 px-3 text-left focus-visible:outline-offset-[-4px] min-[960px]:flex"
        >
          <span className="grid h-[52px] w-[47px] shrink-0 place-items-center rounded-xl bg-white/10">
            <Brand rail />
          </span>
          <span aria-hidden="true" className={labelStyle}>Admin Portal</span>
        </button>
        <nav className="flex min-h-0 flex-1 gap-1.5 overflow-x-auto overscroll-contain px-2 py-1.5 min-[960px]:flex-col min-[960px]:overflow-x-hidden min-[960px]:overflow-y-auto min-[960px]:py-3" aria-label="Main navigation">
          {adminNavGroups.map((group) => {
            const GroupIcon = group.icon;
            const active = sectionGroup === group;
            return (
              <button
                key={group.label}
                type="button"
                aria-label={group.label}
                aria-controls="section-navigation"
                aria-expanded={active}
                onClick={() => {
                  if (!active) onNavigate(group.pages[0][0]);
                }}
                className={`relative flex min-h-11 shrink-0 items-center gap-2 overflow-hidden rounded-xl px-3 text-left transition-colors focus-visible:outline-offset-[-3px] min-[960px]:min-h-12 min-[960px]:w-full min-[960px]:gap-3 min-[960px]:px-0 ${
                  active
                    ? "bg-gradient-to-br from-[#067747] to-[#056758] text-white ring-1 ring-inset ring-white/70"
                    : "text-blue-50 hover:bg-white/15 hover:text-white"
                }`}
              >
                <span className="grid shrink-0 place-items-center min-[960px]:w-[55px]">
                  <GroupIcon size={21} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span aria-hidden="true" className={labelStyle}>{group.label}</span>
                {active && <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-[#6ee7a7]" />}
              </button>
            );
          })}
        </nav>
      </aside>

      <aside
        id="section-navigation"
        aria-label="Section navigation"
        className="min-w-0 border-b border-line bg-white min-[960px]:flex min-[960px]:h-full min-[960px]:w-(--section-width) min-[960px]:flex-col min-[960px]:border-r min-[960px]:border-b-0"
      >
        <div className="hidden h-[72px] shrink-0 items-center border-b border-line bg-gradient-to-br from-[#edf6ff] to-[#ebf8f1] px-4 min-[960px]:flex">
          <h2 className="text-sm font-extrabold text-[#073b70]">{sectionGroup.label}</h2>
        </div>
        <nav key={sectionGroup.label} aria-label={`${sectionGroup.label} subsections`} className="flex min-h-0 flex-1 gap-1 overflow-x-auto overscroll-contain px-2 py-1.5 min-[960px]:flex-col min-[960px]:overflow-x-hidden min-[960px]:overflow-y-auto min-[960px]:p-3">
          {sectionGroup.pages.map(([title, Icon]) => {
            const selected = sectionPage === title;
            return (
              <button
                key={title}
                type="button"
                aria-current={selected ? (page === title ? "page" : "location") : undefined}
                onClick={() => onNavigate(title)}
                className={`flex min-h-11 shrink-0 items-center gap-2.5 overflow-hidden rounded-xl px-3 py-2 text-left text-sm font-bold transition-colors focus-visible:outline-offset-[-3px] min-[960px]:w-full min-[960px]:min-w-0 ${
                  selected
                    ? "bg-[#e8f7ef] text-[#085f38] ring-1 ring-inset ring-[#b7e8cb]"
                    : "text-[#29445e] hover:bg-[#eef5fb] hover:text-[#07549a]"
                }`}
              >
                <Icon size={17} className="shrink-0" aria-hidden="true" />
                <span className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-xs sm:text-xs tracking-tight">{title}</span>
                {selected && <span className="size-2 shrink-0 rounded-full bg-[#05874c]" aria-hidden="true" />}
              </button>
            );
          })}
        </nav>
        {onLogout && (
          <div className="hidden min-[960px]:block mt-auto border-t border-line p-3 bg-canvas/60">
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-extrabold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
            >
              <LogOut size={16} className="shrink-0" />
              <span>Sign Out / Logout</span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder,
  allowClear = true,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
  allowClear?: boolean;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);

  const searchable = options.length >= 5;
  const rows = [...(allowClear && !query ? [""] : []), ...options.filter((option) => option.toLowerCase().includes(query.trim().toLowerCase()))];

  const place = () => {
    if (!trigger.current || !menu.current) return;
    const rect = trigger.current.getBoundingClientRect();
    const width = Math.min(window.innerWidth - 16, Math.max(rect.width, 210));
    const above = window.innerHeight - rect.bottom < 240 && rect.top > window.innerHeight - rect.bottom;
    Object.assign(menu.current.style, {
      width: `${width}px`,
      left: `${Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))}px`,
      top: above ? "auto" : `${rect.bottom + 5}px`,
      bottom: above ? `${window.innerHeight - rect.top + 5}px` : "auto",
      maxHeight: `${Math.max(90, Math.min(330, (above ? rect.top : window.innerHeight - rect.bottom) - 14))}px`,
    });
  };

  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  function show() {
    setQuery("");
    setIndex(Math.max(0, (allowClear ? ["", ...options] : options).indexOf(value)));
    place();
    menu.current?.showPopover();
    setOpen(true);
    if (searchable) search.current?.focus();
  }

  function hide() {
    menu.current?.hidePopover();
    setOpen(false);
    trigger.current?.focus();
  }

  function select(option: string) {
    onChange(option);
    hide();
  }

  return (
    <div className="min-w-0">
      <button
        ref={trigger}
        type="button"
        aria-label={`${placeholder}${value ? `: ${value}` : ""}`}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => (open ? hide() : show())}
        className={`${control} flex items-center justify-between gap-2 text-left font-semibold hover:border-brand`}
      >
        <span className={`truncate ${value ? "font-bold text-ink" : "text-muted font-normal"}`}>{value || placeholder}</span>
        <ChevronDown size={16} className={`shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <div
        ref={menu}
        popover="auto"
        onToggle={(e: any) => setOpen(e.newState === "open")}
        tabIndex={-1}
        className="fixed inset-auto m-0 overflow-auto rounded-xl border border-line bg-white p-1.5 text-ink shadow-xl z-50 scrollbar-none"
      >
        {searchable && (
          <div className="sticky top-0 z-10 bg-white pb-1.5">
            <input
              ref={search}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIndex(0);
              }}
              className={control}
              placeholder="Search options…"
            />
          </div>
        )}
        <div role="listbox" aria-label={placeholder}>
          {rows.map((option, i) => (
            <div
              key={option || "__clear__"}
              role="option"
              aria-selected={option === value}
              onMouseEnter={() => setIndex(i)}
              onClick={() => select(option)}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-sm ${
                i === index ? "bg-blue-50 text-brand font-bold" : "hover:bg-canvas"
              } ${option === value ? "font-extrabold text-brand" : ""}`}
            >
              <span className="truncate whitespace-nowrap">{option || placeholder}</span>
              {option === value && <Check size={16} className="text-brand shrink-0" />}
            </div>
          ))}
          {!rows.length && <p className="px-3 py-2 text-xs text-muted">No matching options.</p>}
        </div>
      </div>
    </div>
  );
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    ref.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className="m-auto max-h-[92dvh] w-[min(94vw,820px)] max-w-none overflow-auto rounded-3xl border border-line bg-white text-ink shadow-2xl backdrop:bg-slate-950/70 p-0 scrollbar-none"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line bg-gradient-to-r from-[#072d55] via-[#07528e] to-[#074b78] px-6 py-4 text-white">
        <div className="flex items-center gap-3">
          <Brand rail />
          <div>
            <h2 id={id} className="text-base font-extrabold text-white truncate">{title}</h2>
            <p className="text-xs text-blue-100 font-semibold truncate">Official SLTMOBITEL Quarters Management System</p>
          </div>
        </div>
        <Button variant="ghost" aria-label="Close dialog" className="size-9 px-0! rounded-full text-white/80 hover:text-white hover:bg-white/10" onClick={() => ref.current?.close()}>
          <X size={19} />
        </Button>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  );
}
