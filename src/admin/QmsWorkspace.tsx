import React, { useState, useEffect } from "react";
import {
  Megaphone,
  Send,
  Trash2,
  Check,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Mail,
  FolderOpen,
  Layers,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Plus,
  FileText,
  Download,
  RefreshCw,
  Filter,
  ShieldAlert,
  BarChart3,
  Wrench,
  Search,
  ArrowRight,
  UserCheck,
  KeyRound,
  RoomInventory,
  MaintenanceWorkOrder,
  House,
  Calendar,
  LayoutDashboard,
  CircleHelp,
  Bell,
  Pencil,
  Users,
  UserRound,
  Building2,
  Wallet,
  ChevronLeft,
  ChevronsLeft,
  ChevronRight,
  ChevronsRight,
} from "./icons";
import { Badge, Button, card, control, CustomSelect, Dialog, Field, Area, Facts, Heading, Panel } from "./QmsUI";
import { dateLabel, localDate, money, seed } from "./qmsData";
import type { Data, Dataset, Quarter, QuarterCategory, QuarterStatus, Row } from "./qmsData";
import { districtCoordinates } from "./SriLankaQuartersMap";

export type Settings = Record<string, string>;

export const initialSettings: Settings = {
  organisation: "Sri Lanka Telecom PLC",
  currency: "LKR",
  cycle: "90",
  timezone: "Asia/Colombo",
  applications: "Enabled",
  maintenance: "Enabled",
  agreements: "Enabled",
  reminder: "14",
  execRatePct: "10",
  nonExecRatePct: "12",
  nonPopularRatePct: "5",
  husbandWifeRatePct: "12",
};

export type Column = [string, string];

export function getRolePermissions(roleName: string) {
  const isAudit = roleName.includes("Audit");
  const isSupervisor = roleName.includes("Supervisor");
  const isRTOM = roleName.includes("RTOM");
  const isFinance = roleName.includes("Finance") || roleName.includes("Payroll");
  const isFM = roleName.includes("Facility");
  const isDGM = roleName.includes("DGM") || roleName.includes("GM");
  const isAdmin = roleName.includes("Admin") || roleName.includes("ER & IR");

  return {
    isReadOnly: isAudit,
    canCreateProperty: !isAudit && (isAdmin || isRTOM),
    canEditInventory: !isAudit && (isAdmin || isRTOM || isFM),
    canApproveApplication: !isAudit && (isAdmin || isDGM || isSupervisor),
    canAcceptHandover: !isAudit && (isAdmin || isRTOM || isFM),
    canManageRoles: !isAudit && (isAdmin || roleName.includes("System Administrator")),
    canManageFinance: !isAudit && (isAdmin || isFinance),
    canCreateBroadcast: !isAudit && (isAdmin || isRTOM),
    canManageMaintenance: !isAudit && (isAdmin || isFM || isRTOM),
  };
}

function detectBrowser(): string {
  if (typeof navigator === "undefined" || !navigator.userAgent) return "";
  const ua = navigator.userAgent;
  if (/Edg\//i.test(ua)) return "Edge 131";
  if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) return "Chrome 131";
  if (/Firefox\//i.test(ua)) return "Firefox 132";
  if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return "Safari 18";
  return "Chrome 131";
}

function deriveAuditActionType(row: Row): string {
  if (row.actionType) return row.actionType.toUpperCase();
  const text = (row.action || "").toLowerCase();
  if (/\b(delet|remov)\w*\b/.test(text)) return "DELETE";
  if (/\b(reject|return)\w*\b/.test(text)) return "REJECT";
  if (/\b(approv|accept)\w*\b/.test(text)) return "APPROVE";
  if (/\b(submit)\w*\b/.test(text)) return "SUBMIT";
  if (/\b(verif|inspect)\w*\b/.test(text)) return "VERIFY";
  if (/\b(creat|register|add)\w*\b/.test(text)) return "CREATE";
  if (/\b(updat|modif|edit)\w*\b/.test(text)) return "UPDATE";
  return "UPDATE";
}

function auditActionTone(actionType: string): string {
  switch (actionType.toUpperCase()) {
    case "CREATE":
    case "APPROVE":
      return "green";
    case "UPDATE":
      return "blue";
    case "DELETE":
    case "REJECT":
      return "red";
    case "VERIFY":
      return "amber";
    default:
      return "blue";
  }
}

export function useWorkspace(initialQuarters: Quarter[]) {
  const [data, setData] = useState<Data>(() => seed(initialQuarters));
  const [settings, setSettings] = useState<Settings>(initialSettings);
  const [activeRole, setActiveRole] = useState<string>("ER & IR - Business Owner");
  const [activeRegion, setActiveRegion] = useState<string>("All Regions");
  const [message, setMessage] = useState<string>("");

  function changeRecord(source: Dataset, row: Row, actionLabel: string) {
    const category = ["users", "roles", "regions", "categories"].includes(source)
      ? "System Changes"
      : source === "allocations"
        ? "Allocation Activity"
        : "Data Update History";

    const inferredFromLabel = deriveAuditActionType({ id: "", action: actionLabel });
    const browser = detectBrowser();
    const date = localDate();
    const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

    setData((prev) => {
      const exists = prev[source]?.some((item) => item.id === row.id);
      const actionType = inferredFromLabel !== "ACTION" ? inferredFromLabel : exists ? "UPDATE" : "CREATE";

      const auditRow: Row = {
        id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
        user: `Current Admin (${activeRole})`,
        role: activeRole,
        actionType,
        action: actionLabel,
        module: source.toUpperCase(),
        category,
        date,
        time,
        ip: "192.168.1.104",
        browser,
        location: "Colombo HQ / Western",
        details: `${row.id || "Record"} ${exists ? "updated" : "created"} in ${source}`,
      };

      return {
        ...prev,
        [source]: exists
          ? prev[source].map((item) => (item.id === row.id ? row : item))
          : [row, ...(prev[source] || [])],
        audit: [auditRow, ...prev.audit],
      };
    });

    setMessage(`${actionLabel}. Applied to system database under role: ${activeRole}.`);
  }

  function addUnitsForProperty(quarter: Quarter, inventorySummary: string) {
    const newUnits: Row[] = Array.from({ length: quarter.units }, (_, k) => {
      const uNo = String(k + 1).padStart(2, "0");
      return {
        id: `${quarter.reference}-U${uNo}`,
        property: quarter.name,
        propertyId: quarter.reference,
        region: quarter.region,
        rtom: quarter.rtom,
        district: quarter.district,
        category: quarter.category,
        floor: k < 3 ? "Ground Floor" : k < 7 ? "First Floor" : `Floor ${Math.ceil((k - 2) / 4)}`,
        type: quarter.category === "Category A" ? "Three-bedroom Suite" : quarter.category === "Category B" ? "Two-bedroom Apartment" : "Single Room Unit",
        status: "Available",
        condition: quarter.condition,
        floorAreaSqFt: String(quarter.floorAreaSqFt || 1000),
        beds: quarter.category === "Category A" ? "3" : "2",
        chairs: "4",
        tables: "2",
        cupboards: "2",
        fans: "3",
        equipment: inventorySummary || "AC, LED Lights, Water Heater, Refrigerator",
        lastVerified: quarter.verified,
      };
    });

    setData((prev) => ({
      ...prev,
      units: [...newUnits, ...prev.units],
    }));
  }

  return {
    data,
    setData,
    settings,
    setSettings,
    activeRole,
    setActiveRole,
    activeRegion,
    setActiveRegion,
    message,
    setMessage,
    changeRecord,
    addUnitsForProperty,
  };
}

export type Workspace = ReturnType<typeof useWorkspace>;

export function Table({
  columns,
  rows,
  actions,
  group,
}: {
  columns: Column[];
  rows: Row[];
  actions?: (row: Row) => React.ReactNode;
  group?: (row: Row) => string;
}) {
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [rows.length, pageSize]);

  if (!rows.length) {
    return (
      <div className={`${card} p-8 text-center text-muted font-bold`}>
        <FolderOpen size={28} className="mx-auto mb-2 text-brand opacity-60" />
        <p>No records match the current filters.</p>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const startIndex = (page - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, rows.length);
  const visibleRows = rows.slice(startIndex, endIndex);

  const sections = Array.from(new Set(visibleRows.map((row) => group?.(row) || "")));

  return (
    <div className={`${card} overflow-hidden space-y-0 shadow-md border-blue-200/60`}>
      <div className="flex flex-wrap justify-between items-center px-4 py-2.5 border-b border-line bg-slate-50/90 text-xs gap-2">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-extrabold text-[#073b70]">{rows.length} Total Records</span>
        </div>
        <button
          type="button"
          onClick={() => setIsCompact(!isCompact)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-white font-extrabold text-[#073b70] hover:bg-blue-50 transition-colors shadow-2xs cursor-pointer"
        >
          <span>{isCompact ? "Standard View" : "Compact Table View"}</span>
        </button>
      </div>

      <div tabIndex={0} role="region" aria-label="Records table" className="overflow-x-auto relative focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand">
        <table className={`w-full whitespace-nowrap text-left border-collapse ${isCompact ? "text-xs" : "text-sm"}`}>
          <thead className="bg-[#072d55] text-white text-xs font-bold border-b border-[#073b70]">
            <tr>
              {columns.map(([key, label]) => (
                <th key={key} scope="col" className={`${isCompact ? "px-3 py-2.5" : "px-4 py-3.5"} font-extrabold uppercase tracking-wider text-xs text-blue-100 whitespace-nowrap`}>
                  {label}
                </th>
              ))}
              {actions && (
                <th scope="col" className={`sticky right-0 bg-[#072d55] z-20 text-right font-extrabold uppercase tracking-wider text-xs text-blue-100 whitespace-nowrap border-l border-blue-900/60 shadow-[-6px_0_12px_rgba(0,0,0,0.15)] ${isCompact ? "px-3 py-2.5" : "px-4 py-3.5"}`}>
                  Actions
                </th>
              )}
            </tr>
          </thead>
          {sections.map((sec) => (
            <tbody key={sec || "__default__"} className="divide-y divide-line">
              {sec && (
                <tr className="bg-blue-100/70 text-[#073b70] border-y border-blue-200">
                  <th colSpan={columns.length + (actions ? 1 : 0)} className="px-4 py-2 font-extrabold text-xs uppercase tracking-wider whitespace-nowrap">
                    📂 {sec}
                  </th>
                </tr>
              )}
              {visibleRows
                .filter((row) => (group?.(row) || "") === sec)
                .map((row, idx) => {
                  const hasVariance = (row.variance && Number(row.variance) !== 0) || (row.varianceLKR && Number(row.varianceLKR) !== 0) || (row.expectedDeduction && row.postedDeduction && row.expectedDeduction !== row.postedDeduction);
                  const isHighRiskAudit = row.actionType === "DELETE" || row.actionType === "REJECT" || (row.action && /permission|role|delete|reject/i.test(row.action));

                  const rowBgClass = hasVariance
                    ? "bg-red-50/90 text-red-950 font-bold border-l-4 border-red-500"
                    : isHighRiskAudit
                    ? "bg-amber-50/70 hover:bg-amber-100/80"
                    : idx % 2 === 0
                    ? "bg-white hover:bg-blue-50/50"
                    : "bg-slate-50/60 hover:bg-blue-50/50";

                  const stickyTdBgClass = hasVariance
                    ? "bg-red-50 group-hover:bg-red-100"
                    : isHighRiskAudit
                    ? "bg-amber-50 group-hover:bg-amber-100"
                    : idx % 2 === 0
                    ? "bg-white group-hover:bg-[#f0f6fb]"
                    : "bg-[#f8fafc] group-hover:bg-[#f0f6fb]";

                  return (
                    <tr key={row.id || `row-${idx}`} className={`group transition-colors ${rowBgClass}`}>
                      {columns.map(([key], index) => {
                        const val = row[key];
                        const isStatusCol = key === "status" || key === "priority" || key === "verificationStatus" || key === "postingStatus" || key === "deliveryStatus";
                        const isAuditActionCol = key === "actionType";
                        const isStringVal = typeof val === "string";
                        const isLongCol = /address|description|notes|details|terms|rtomList|office|action|scope|unitRegister|comment|subject|rejectionReason|equipment|body|deliveryLog|property|quarter|employee|applicant|requestedLocation|location|approvedBy|lastActionBy/i.test(key);
                        const shouldTruncate = isStringVal && (val.length > 18 || isLongCol);

                        return (
                          <td key={key} className={`${isCompact ? "px-3 py-2" : "px-4 py-3"} align-middle whitespace-nowrap ${index === 0 ? "font-extrabold text-[#073b70]" : "font-medium text-slate-800"}`}>
                            {isAuditActionCol && val ? (
                              <div className="flex items-center gap-1.5">
                                <Badge tone={auditActionTone(val)}>{val}</Badge>
                                {isHighRiskAudit && <Badge tone="red">HIGH RISK</Badge>}
                              </div>
                            ) : isStatusCol && val ? (
                              <Badge tone={val.includes("Reject") || val.includes("Fail") ? "red" : val.includes("Approv") || val.includes("Posted") ? "green" : "blue"}>{val}</Badge>
                            ) : shouldTruncate ? (
                              <span className="max-w-[150px] sm:max-w-[220px] truncate block text-xs font-medium" title={val}>
                                {val}
                              </span>
                            ) : (
                              val || "—"
                            )}
                          </td>
                        );
                      })}
                      {actions && (
                        <td className={`sticky right-0 ${stickyTdBgClass} z-10 shadow-[-6px_0_12px_rgba(0,0,0,0.08)] border-l border-line text-right align-middle whitespace-nowrap ${isCompact ? "px-3 py-1.5" : "px-4 py-2"}`}>
                          <div className="flex justify-end items-center gap-1.5">{actions(row)}</div>
                        </td>
                      )}
                    </tr>
                  );
                })}
            </tbody>
          ))}
        </table>
      </div>

      {/* Table Pagination Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-line bg-slate-50 text-xs font-semibold text-slate-700">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-slate-600 font-bold">
            Showing <strong className="text-[#073b70] font-black">{rows.length > 0 ? startIndex + 1 : 0}</strong> to{" "}
            <strong className="text-[#073b70] font-black">{endIndex}</strong> of{" "}
            <strong className="text-[#073b70] font-black">{rows.length}</strong> records
          </span>
          <div className="flex items-center gap-1.5 border-l border-line pl-3">
            <span className="text-slate-500 font-bold text-[11px] hidden sm:inline">Rows per page:</span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-lg border border-line bg-white px-2 py-1 text-xs font-extrabold text-[#073b70] shadow-2xs focus:border-brand focus:outline-none cursor-pointer"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>

        {totalPages > 1 && (
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              aria-label="First Page"
              disabled={page <= 1}
              onClick={() => setCurrentPage(1)}
              className="grid size-8 place-items-center rounded-lg border border-line bg-white text-slate-700 transition-colors hover:bg-blue-50 hover:text-[#073b70] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronsLeft size={16} />
            </button>
            <button
              type="button"
              aria-label="Previous Page"
              disabled={page <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="flex h-8 items-center gap-1 px-2.5 rounded-lg border border-line bg-white text-xs font-extrabold text-slate-700 transition-colors hover:bg-blue-50 hover:text-[#073b70] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronLeft size={15} />
              <span className="hidden sm:inline">Prev</span>
            </button>

            <div className="flex items-center gap-1 px-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .reduce<(number | string)[]>((acc, p, idx, arr) => {
                  if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) {
                    acc.push(`dots-${p}`);
                  }
                  acc.push(p);
                  return acc;
                }, [])
                .map((item) => {
                  if (typeof item === "string") {
                    return (
                      <span key={item} className="px-1 text-slate-400 select-none">
                        …
                      </span>
                    );
                  }
                  const isCurrent = item === page;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={() => setCurrentPage(item)}
                      className={`grid size-8 place-items-center rounded-lg text-xs font-black transition-all cursor-pointer ${
                        isCurrent
                          ? "bg-[#073b70] text-white shadow-xs ring-1 ring-[#073b70]"
                          : "border border-line bg-white text-slate-700 hover:bg-blue-50 hover:text-[#073b70]"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
            </div>

            <button
              type="button"
              aria-label="Next Page"
              disabled={page >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="flex h-8 items-center gap-1 px-2.5 rounded-lg border border-line bg-white text-xs font-extrabold text-slate-700 transition-colors hover:bg-blue-50 hover:text-[#073b70] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight size={15} />
            </button>
            <button
              type="button"
              aria-label="Last Page"
              disabled={page >= totalPages}
              onClick={() => setCurrentPage(totalPages)}
              className="grid size-8 place-items-center rounded-lg border border-line bg-white text-slate-700 transition-colors hover:bg-blue-50 hover:text-[#073b70] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronsRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// FORMAL PRINT/EXPORT PDF TEMPLATE GENERATOR (Requirement 23)
export function ExportControls({ title, columns, rows, children }: { title: string; columns: Column[]; rows: Row[]; children?: React.ReactNode }) {
  const formatValue = (val: any): string => {
    if (val === undefined || val === null) return "—";
    if (typeof val === "object") {
      return String(val.name || val.title || val.id || JSON.stringify(val));
    }
    return String(val);
  };

  const escapeHtml = (str: string): string => {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  };

  const printOfficialPDF = () => {
    const tableHeadersHtml = columns
      .map(([, label]) => `<th style="border: 1px solid #dce7ee; padding: 10px 12px; background-color: #072d55; color: white; text-align: left; font-size: 11px; text-transform: uppercase;">${escapeHtml(label)}</th>`)
      .join("");

    const tableRowsHtml = rows
      .map(
        (r, idx) =>
          `<tr style="background-color: ${idx % 2 === 0 ? "#ffffff" : "#f4f7fb"}; border-bottom: 1px solid #dce7ee;">${columns
            .map(([k]) => {
              const formatted = formatValue(r[k]);
              return `<td style="border: 1px solid #dce7ee; padding: 8px 12px; font-size: 11px; color: #12304a;">${escapeHtml(formatted)}</td>`;
            })
            .join("")}</tr>`
      )
      .join("");

    const documentHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>SLTMOBITEL Official Administrative Report - ${escapeHtml(title)}</title>
          <style>
            @page { size: A4 landscape; margin: 15mm; }
            body { font-family: 'Manrope', 'Inter', Arial, sans-serif; color: #12304a; margin: 20px; }
            .header-banner { border-bottom: 3px solid #0066b3; padding-bottom: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
            .header-title { color: #073b70; font-size: 20px; font-weight: 800; margin: 0; }
            .header-subtitle { color: #526779; font-size: 12px; margin-top: 4px; }
            .meta-info { font-size: 11px; color: #526779; margin-bottom: 15px; line-height: 1.6; background-color: #f0f7fc; padding: 12px; border-radius: 8px; border: 1px solid #cce0ee; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 11px; }
            .footer-sign { margin-top: 40px; display: flex; justify-content: space-between; font-size: 11px; font-weight: bold; border-top: 1px solid #dce7ee; padding-top: 20px; page-break-inside: avoid; }
          </style>
        </head>
        <body>
          <div class="header-banner">
            <div>
              <h1 class="header-title">Sri Lanka Telecom PLC (SLTMOBITEL)</h1>
              <div class="header-subtitle">Quarters Management System — Official Administrative Report</div>
            </div>
            <div style="text-align: right; font-size: 12px; font-weight: bold; color: #0066b3;">
              CONFIDENTIAL / OFFICIAL USE ONLY
            </div>
          </div>

          <div class="meta-info">
            <strong>Report Title:</strong> ${escapeHtml(title)} <br/>
            <strong>Generated Date & Time:</strong> ${localDate()} ${new Date().toLocaleTimeString("en-GB")} (SLST) <br/>
            <strong>Total Records:</strong> ${rows.length} Records Verified <br/>
            <strong>Issuing Authority:</strong> ER & IR Central Quarters Administration
          </div>

          <table>
            <thead>
              <tr>${tableHeadersHtml}</tr>
            </thead>
            <tbody>
              ${tableRowsHtml}
            </tbody>
          </table>

          <div class="footer-sign">
            <div>Verified By: ___________________________<br/>ER & IR Business Owner</div>
            <div>Approved By: ___________________________<br/>Chief Officer / COO</div>
          </div>
        </body>
      </html>
    `;

    let printWin = window.open("", "_blank", "width=1050,height=850");
    if (!printWin) {
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      document.body.appendChild(iframe);
      printWin = iframe.contentWindow;
    }

    if (printWin) {
      printWin.document.open();
      printWin.document.write(documentHtml);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => {
        printWin?.print();
      }, 350);
    }
  };

  const exportExcel = () => {
    const formatCsvCell = (val: any): string => {
      if (val === undefined || val === null) return '""';
      const str = typeof val === "object" ? String(val.name || val.title || val.id || "") : String(val);
      return `"${str.replace(/"/g, '""')}"`;
    };

    const headerCsv = columns.map(([, label]) => formatCsvCell(label)).join(",");
    const dataCsv = rows
      .map((r) => columns.map(([k]) => formatCsvCell(r[k])).join(","))
      .join("\r\n");

    const csvContent = "\uFEFF" + headerCsv + "\r\n" + dataCsv;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const safeTitle = title.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    a.download = `slt_qms_${safeTitle}_${localDate()}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="secondary" className="text-xs!" onClick={printOfficialPDF}>
        <FileText size={15} /> Print / Export PDF
      </Button>
      <Button variant="primary" className="text-xs!" onClick={exportExcel}>
        <Download size={15} /> Export Excel
      </Button>
      {children}
    </div>
  );
}

// 1. BUILDING & FLOOR MANAGEMENT SECTION
export function BuildingManagementSection({ quarters, workspace }: { quarters: Quarter[]; workspace: Workspace }) {
  const { data, changeRecord } = workspace;
  const [showModal, setShowModal] = useState(false);
  const [editingRow, setEditingRow] = useState<Row | null>(null);

  const [buildingName, setBuildingName] = useState("");
  const [parentQuarter, setParentQuarter] = useState(quarters[0]?.name || "");
  const [floorsCount, setFloorsCount] = useState("4");
  const [unitsCount, setUnitsCount] = useState("12");
  const [condition, setCondition] = useState("Good");
  const [status, setStatus] = useState("Active");

  const [buildings, setBuildings] = useState<Row[]>([
    { id: "BLD-01", name: "Lotus Wing A", property: "Colombo Executive Staff Quarters", floors: "4", totalUnits: "12", condition: "Good", status: "Active" },
    { id: "BLD-02", name: "Lotus Wing B", property: "Colombo Executive Staff Quarters", floors: "4", totalUnits: "12", condition: "Good", status: "Active" },
    { id: "BLD-03", name: "Negombo Main Block", property: "Negombo Regional Quarters", floors: "2", totalUnits: "12", condition: "Good", status: "Active" },
    { id: "BLD-04", name: "Kandy Twin Bungalow North", property: "Kandy Hillside Staff Quarters", floors: "2", totalUnits: "9", condition: "Good", status: "Active" },
    { id: "BLD-05", name: "Kandy Twin Bungalow South", property: "Kandy Hillside Staff Quarters", floors: "2", totalUnits: "9", condition: "Good", status: "Active" },
  ]);

  const handleOpenAdd = () => {
    setEditingRow(null);
    setBuildingName("");
    setFloorsCount("4");
    setUnitsCount("12");
    setCondition("Good");
    setStatus("Active");
    setShowModal(true);
  };

  const handleOpenEdit = (row: Row) => {
    setEditingRow(row);
    setBuildingName(row.name);
    setParentQuarter(row.property);
    setFloorsCount(row.floors);
    setUnitsCount(row.totalUnits);
    setCondition(row.condition);
    setStatus(row.status);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buildingName.trim()) return;

    if (editingRow) {
      const updated = {
        ...editingRow,
        name: buildingName,
        property: parentQuarter,
        floors: floorsCount,
        totalUnits: unitsCount,
        condition,
        status,
      };
      setBuildings(buildings.map((b) => (b.id === editingRow.id ? updated : b)));
      changeRecord("audit", updated, `Updated Building ${updated.id}: ${updated.name}`);
    } else {
      const newBuilding: Row = {
        id: `BLD-0${buildings.length + 1}`,
        name: buildingName,
        property: parentQuarter,
        floors: floorsCount,
        totalUnits: unitsCount,
        condition,
        status,
      };
      setBuildings([newBuilding, ...buildings]);
      changeRecord("audit", newBuilding, `Registered Building: ${buildingName}`);
    }
    setShowModal(false);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
        </div>
        <ExportControls
          title="Building & Wing Management"
          columns={[
            ["id", "Building ID"],
            ["name", "Building / Wing Name"],
            ["property", "Parent Property"],
            ["floors", "Floor Count"],
            ["totalUnits", "Total Units"],
            ["condition", "Condition"],
            ["status", "Status"],
          ]}
          rows={buildings}
        >
          <Button variant="primary" className="text-xs!" onClick={handleOpenAdd}>
            <Plus size={15} /> Add Building / Wing
          </Button>
        </ExportControls>
      </div>

      <Table
        columns={[
          ["id", "Building ID"],
          ["name", "Building / Wing Name"],
          ["property", "Parent Property"],
          ["floors", "Floor Count"],
          ["totalUnits", "Total Units"],
          ["condition", "Condition"],
          ["status", "Status"],
        ]}
        rows={buildings}
        actions={(row) => (
          <Button variant="secondary" className="min-h-8! px-2! py-1! rounded-lg!" title="Edit Row" onClick={() => handleOpenEdit(row)}>
            <Pencil size={15} />
          </Button>
        )}
      />

      {showModal && (
        <Dialog title={editingRow ? `Edit Building: ${editingRow.id}` : "Register Building / Wing"} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <Field label="Building / Wing Name" value={buildingName} onChange={(e) => setBuildingName(e.target.value)} required />
            <div>
              <label className="font-bold block mb-1">Parent Quarters Property</label>
              <CustomSelect value={parentQuarter} onChange={setParentQuarter} options={quarters.map((q) => q.name)} placeholder="Property" allowClear={false} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Floor Count" type="number" min="1" value={floorsCount} onChange={(e) => setFloorsCount(e.target.value)} required />
              <Field label="Total Units" type="number" min="1" value={unitsCount} onChange={(e) => setUnitsCount(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold block mb-1">Building Condition</label>
                <CustomSelect value={condition} onChange={setCondition} options={["Good", "Needs Maintenance", "Under Renovation", "Unfit for Occupation"]} placeholder="Condition" allowClear={false} />
              </div>
              <div>
                <label className="font-bold block mb-1">Status</label>
                <CustomSelect value={status} onChange={setStatus} options={["Active", "Under Renovation", "Inactive"]} placeholder="Status" allowClear={false} />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-line">
              <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button type="submit" variant="primary"><Check size={16} /> Save Building</Button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}

// 2. FLOOR MANAGEMENT WITH PARENT PROPERTY SELECTION & EDITING
export function FloorManagementSection({ quarters, workspace }: { quarters: Quarter[]; workspace: Workspace }) {
  const { changeRecord } = workspace;
  const [selectedProperty, setSelectedProperty] = useState(quarters[0]?.name || "");
  const [showModal, setShowModal] = useState(false);
  const [editingRow, setEditingRow] = useState<Row | null>(null);

  const [buildingWing, setBuildingWing] = useState("Lotus Wing A");
  const [floorLevel, setFloorLevel] = useState("Ground Floor");
  const [floorName, setFloorName] = useState("Ground Floor Executive Wing");
  const [unitsOnFloor, setUnitsOnFloor] = useState("4");
  const [condition, setCondition] = useState("Good");

  const [floors, setFloors] = useState<Row[]>([
    { id: "FLR-01", property: "Colombo Executive Staff Quarters", building: "Lotus Wing A", floorNumber: "Ground Floor", floorName: "Ground Floor Executive Suite", unitCount: "3", condition: "Good" },
    { id: "FLR-02", property: "Colombo Executive Staff Quarters", building: "Lotus Wing A", floorNumber: "First Floor", floorName: "First Floor Staff Apartments", unitCount: "4", condition: "Good" },
    { id: "FLR-03", property: "Colombo Executive Staff Quarters", building: "Lotus Wing A", floorNumber: "Second Floor", floorName: "Second Floor Staff Apartments", unitCount: "4", condition: "Good" },
    { id: "FLR-04", property: "Kandy Hillside Staff Quarters", building: "Kandy Twin Bungalow North", floorNumber: "Ground Floor", floorName: "Ground Floor Senior Wing", unitCount: "4", condition: "Good" },
  ]);

  const filteredFloors = floors.filter((f) => !selectedProperty || f.property === selectedProperty);

  const handleOpenAdd = () => {
    setEditingRow(null);
    setFloorLevel("Ground Floor");
    setFloorName("");
    setUnitsOnFloor("4");
    setCondition("Good");
    setShowModal(true);
  };

  const handleOpenEdit = (row: Row) => {
    setEditingRow(row);
    setSelectedProperty(row.property);
    setBuildingWing(row.building);
    setFloorLevel(row.floorNumber);
    setFloorName(row.floorName);
    setUnitsOnFloor(row.unitCount);
    setCondition(row.condition);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!floorName.trim()) return;

    if (editingRow) {
      const updated = {
        ...editingRow,
        property: selectedProperty,
        building: buildingWing,
        floorNumber: floorLevel,
        floorName,
        unitCount: unitsOnFloor,
        condition,
      };
      setFloors(floors.map((f) => (f.id === editingRow.id ? updated : f)));
      changeRecord("audit", updated, `Updated Floor ${updated.id}: ${updated.floorName}`);
    } else {
      const newFloor: Row = {
        id: `FLR-0${floors.length + 1}`,
        property: selectedProperty,
        building: buildingWing,
        floorNumber: floorLevel,
        floorName,
        unitCount: unitsOnFloor,
        condition,
      };
      setFloors([newFloor, ...floors]);
      changeRecord("audit", newFloor, `Added Floor: ${floorName}`);
    }
    setShowModal(false);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
        </div>
        <ExportControls
          title="Floor Management"
          columns={[
            ["id", "Floor ID"],
            ["property", "Parent Property"],
            ["building", "Building Wing"],
            ["floorNumber", "Floor Level"],
            ["floorName", "Assigned Floor Name"],
            ["unitCount", "Units on Floor"],
            ["condition", "Condition"],
          ]}
          rows={filteredFloors}
        >
          <Button variant="primary" className="text-xs!" onClick={handleOpenAdd}>
            <Plus size={15} /> Add New Floor
          </Button>
        </ExportControls>
      </div>

      <div className={`${card} p-4 flex items-center justify-between gap-3 bg-white`}>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-ink">Select Parent Property:</span>
          <div className="min-w-[280px]">
            <CustomSelect value={selectedProperty} onChange={setSelectedProperty} options={quarters.map((q) => q.name)} placeholder="All Properties" allowClear={true} />
          </div>
        </div>
        <span className="text-xs font-bold text-muted">{filteredFloors.length} floor records</span>
      </div>

      <Table
        columns={[
          ["id", "Floor ID"],
          ["property", "Parent Property"],
          ["building", "Building Wing"],
          ["floorNumber", "Floor Level"],
          ["floorName", "Assigned Floor Name"],
          ["unitCount", "Units on Floor"],
          ["condition", "Condition"],
        ]}
        rows={filteredFloors}
        actions={(row) => (
          <Button variant="secondary" className="min-h-8! px-2! py-1! rounded-lg!" title="Edit Row" onClick={() => handleOpenEdit(row)}>
            <Pencil size={15} />
          </Button>
        )}
      />

      {showModal && (
        <Dialog title={editingRow ? `Edit Floor: ${editingRow.id}` : "Add New Floor Record"} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div>
              <label className="font-bold block mb-1">Select Parent Property</label>
              <CustomSelect value={selectedProperty} onChange={setSelectedProperty} options={quarters.map((q) => q.name)} placeholder="Parent Property" allowClear={false} />
            </div>
            <Field label="Building Wing / Block" value={buildingWing} onChange={(e) => setBuildingWing(e.target.value)} required />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Floor Level" value={floorLevel} onChange={(e) => setFloorLevel(e.target.value)} required placeholder="e.g. First Floor" />
              <Field label="Assigned Floor Name" value={floorName} onChange={(e) => setFloorName(e.target.value)} required placeholder="e.g. Ground Floor Executive Wing" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Units on Floor" type="number" min="1" value={unitsOnFloor} onChange={(e) => setUnitsOnFloor(e.target.value)} required />
              <div>
                <label className="font-bold block mb-1">Condition</label>
                <CustomSelect value={condition} onChange={setCondition} options={["Good", "Needs Maintenance", "Under Renovation"]} placeholder="Condition" allowClear={false} />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-line">
              <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button type="submit" variant="primary"><Check size={16} /> Save Floor</Button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}

// 3. UNIFIED APPROVALS HUB & DETAILED WORKFLOW MODAL
export function ApprovalsHubSection({ workspace }: { workspace: Workspace }) {
  const { data, changeRecord, activeRole } = workspace;
  const [filter, setFilter] = useState("All");
  const [selectedApp, setSelectedApp] = useState<Row | null>(null);
  const [serviceSearch, setServiceSearch] = useState("");
  const applications = data.applications || [];
  const stageList = [
    { title: "Application Submission", role: "Applicant Employee" },
    { title: "Supervisor Recommendation", role: "Immediate Supervisor" },
    { title: "RTOM Inventory Review", role: "RTOM / Regional Officer" },
    { title: "GM / Workflow Manager", role: "GM / Workflow Manager" },
    { title: "Mandatory Chief Approval", role: "Chief Officer / COO" },
    { title: "Final Decision & Offer", role: "ER & IR Owner" },
  ];
  const filteredApps = applications.filter((app) => {
    const statusMatch = filter === "All" || (filter === "Pending" ? app.status === "Under Review" || app.status === "Pending Approval" : filter === "Approved" ? app.status === "Approved" : app.status === "Rejected" || app.status === "Returned for Correction");
    const searchMatch = !serviceSearch.trim() || `${app.employeeId || ""} ${app.employee || ""} ${app.id || ""}`.toLowerCase().includes(serviceSearch.toLowerCase());
    return statusMatch && searchMatch;
  });
  const findStage = (app: Row) => {
    if (app.status === "Rejected") return app.rejectionLevel || app.currentStage || "Review stage";
    return app.currentStage || "Supervisor Recommendation";
  };
  const inquiryApp = serviceSearch.trim() ? applications.find((a) => `${a.employeeId || ""} ${a.employee || ""} ${a.id || ""}`.toLowerCase().includes(serviceSearch.toLowerCase())) : null;
  if (selectedApp) return <ApprovalWorkflowModal app={selectedApp} activeRole={activeRole} onClose={() => setSelectedApp(null)} onAction={(updatedApp, actionMsg) => { changeRecord("applications", updatedApp, actionMsg); setSelectedApp(null); }} />;
  return <div className="space-y-5 font-sans">
    <div className="rounded-2xl bg-gradient-to-r from-[#062b50] via-[#07528e] to-[#075541] p-5 text-white flex flex-wrap items-center justify-between gap-3 shadow-lg"><div><span className="text-xs font-extrabold uppercase tracking-widest text-emerald-200">Approval command centre</span><h3 className="text-xl font-extrabold">Approvals Hub & Chief Approval Tracker</h3><p className="text-xs text-blue-100 mt-1">Review submitted applications, identify the current hold stage and inspect all prior decisions.</p></div><div className="grid grid-cols-3 gap-2 text-center"><div className="rounded-xl bg-white/10 p-2"><b className="block text-lg">{applications.length}</b><span className="text-xs">Total</span></div><div className="rounded-xl bg-amber-400/20 p-2"><b className="block text-lg">{applications.filter(a => a.status === "Under Review" || a.status === "Pending Approval").length}</b><span className="text-xs">Pending</span></div><div className="rounded-xl bg-red-400/20 p-2"><b className="block text-lg">{applications.filter(a => a.status === "Rejected").length}</b><span className="text-xs">Rejected</span></div></div></div>
    <div className={`${card} p-4 space-y-3`}><div><strong className="text-sm text-[#073b70]">Customer Inquiry Quick Helper</strong><p className="text-xs text-muted">Enter an Employee Service ID or application reference to identify the current hold point.</p></div><input value={serviceSearch} onChange={(e) => setServiceSearch(e.target.value)} placeholder="Search Service ID / Applicant / Application Ref…" className={`${control} w-full`}/>{inquiryApp && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs"><strong className="text-amber-950">Current Hold: {findStage(inquiryApp)}</strong><p className="mt-1">{inquiryApp.employee} · {inquiryApp.employeeId} · {inquiryApp.status} · Approver: {inquiryApp.currentApprover || "Awaiting assignment"}</p>{inquiryApp.status === "Rejected" && <p className="mt-1 text-red-700">Rejected at {inquiryApp.rejectionLevel || inquiryApp.currentStage}: {inquiryApp.rejectionReason || inquiryApp.notes}</p>}<Button className="mt-2 text-xs!" variant="secondary" onClick={() => setSelectedApp(inquiryApp)}><Eye size={14}/> View Full Application</Button></div>}</div>
    <div className={`${card} p-4 space-y-3`}><div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-sm text-[#073b70]">Application Register</strong><div className="flex gap-1">{["All","Pending","Approved","Rejected"].map((f) => <button key={f} onClick={() => setFilter(f)} className={`rounded-lg px-3 py-2 text-xs font-bold ${filter === f ? "bg-[#07528e] text-white" : "bg-slate-100 text-slate-600"}`}>{f}</button>)}</div></div>
      <Table columns={[["id","Application Ref"],["employee","Applicant"],["employeeId","Service ID"],["region","Region"],["rtom","RTOM"],["requestedCategory","Requested Category"],["currentStage","Current Stage / Hold"],["currentApprover","Assigned Approver"],["rejectionLevel","Rejected Level"],["rejectionReason","Rejection Reason"],["status","Status"]]} rows={filteredApps} actions={(row) => <Button variant="secondary" className="min-h-8! px-2! py-1! rounded-lg!" title="View Application" onClick={() => setSelectedApp(row)}><Eye size={15}/></Button>}/>
    </div>
  </div>;
}

export function ApprovalWorkflowModal({
  app,
  activeRole,
  onClose,
  onAction,
}: {
  app: Row;
  activeRole: string;
  onClose: () => void;
  onAction: (updatedApp: Row, actionMsg: string) => void;
}) {
  const [notes, setNotes] = useState(app.notes || "");
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [inspectionRating, setInspectionRating] = useState("Good / Occupiable");
  const [utilityCleared, setUtilityCleared] = useState("Yes");
  const [allocationUnit, setAllocationUnit] = useState("SLT-Q-001-U04");

  const stageList = [
    { title: "Application Submission", role: "Applicant Employee" },
    { title: "Supervisor Recommendation", role: "Immediate Supervisor" },
    { title: "RTOM Inventory Review", role: "RTOM / Regional Officer" },
    { title: "GM / Workflow Manager", role: "GM / Workflow Manager" },
    { title: "Mandatory Chief Approval", role: "Chief Officer / COO" },
    { title: "Final Decision & Offer", role: "ER & IR Owner" },
  ];

  const permissions = getRolePermissions(activeRole);
  const resolveStageIndex = (stageName: string) => {
    const value = (stageName || "Supervisor Recommendation").toLowerCase();
    if (value.includes("chief")) return 4;
    if (value.includes("gm") || value.includes("dgm") || value.includes("workflow manager")) return 3;
    if (value.includes("rtom") || value.includes("regional")) return 2;
    if (value.includes("supervisor") || value.includes("returned for information")) return 1;
    if (value.includes("allocat") || value.includes("approved") || value.includes("final decision")) return 5;
    return 0;
  };
  const currentStageIndex = resolveStageIndex(app.currentStage || "Supervisor Recommendation");
  const currentStageRole = stageList[currentStageIndex]?.role || "";
  const isSystemAdmin = activeRole.toLowerCase().includes("admin");
  const roleMatchesStage =
    (currentStageRole.includes("Supervisor") && activeRole.includes("Supervisor")) ||
    (currentStageRole.includes("RTOM") && activeRole.includes("RTOM")) ||
    (currentStageRole.includes("GM") && (activeRole.includes("GM") || activeRole.includes("DGM") || activeRole.includes("Workflow Manager"))) ||
    (currentStageRole.includes("Chief") && (activeRole.includes("Chief") || activeRole.includes("COO"))) ||
    (currentStageRole.includes("ER & IR") && (activeRole.includes("Owner") || activeRole.includes("ER & IR")));
  const canApproveCurrent = roleMatchesStage || (permissions.canApproveApplication && currentStageRole.includes("GM") && activeRole.includes("GM"));

  const handleApproveStage = () => {
    const stageIndex = resolveStageIndex(app.currentStage || "Supervisor Recommendation");
    const nextStage = stageList[Math.min(stageIndex + 1, stageList.length - 1)];
    const finalStage = stageIndex >= stageList.length - 1;
    const historyEntry = `${localDate()} | ${stageList[stageIndex].title} | ${activeRole} | APPROVED | ${notes || "Approved with standard terms"} | Inspection: ${inspectionRating} | Utilities cleared: ${utilityCleared} | Unit: ${allocationUnit}`;
    const updated = {
      ...app,
      status: finalStage ? "Approved" : "Under Review",
      currentStage: finalStage ? "Allocated" : nextStage.title,
      notes: notes || "Approved with standard accommodation terms.",
      approvedBy: activeRole,
      approvedDate: localDate(),
      approvalHistory: [app.approvalHistory, historyEntry].filter(Boolean).join("\n"),
      lastActionBy: activeRole,
      currentApprover: finalStage ? "Completed" : nextStage.role,
      approvalDocumentRef: `AUTH-${app.id}-${stageIndex + 1}`,
    };
    onAction(updated, `Approved ${app.id} at ${stageList[stageIndex].title}; ${finalStage ? "workflow completed" : `advanced to ${nextStage.title}`}`);
  };

  const handleRejectStage = () => {
    if (!rejectionReason.trim()) return;
    const rejectionNotice = `Your quarters application ${app.id} was not approved at ${app.currentStage || "Review stage"}. Reason: ${rejectionReason}. You may submit a new application with updated information.`;
    const historyEntry = `${localDate()} | ${app.currentStage || "Review stage"} | ${activeRole} | REJECTED | ${rejectionReason} | Customer notice prepared`;
    const updated = {
      ...app,
      status: "Rejected",
      notes: `Rejected at ${app.currentStage || "Review stage"}. Reason: ${rejectionReason}. Customer notice: ${rejectionNotice}`,
      rejectionReason,
      rejectionLevel: app.currentStage || "Review stage",
      customerNotice: rejectionNotice,
      rejectedBy: activeRole,
      rejectedDate: localDate(),
      approvalHistory: [app.approvalHistory, historyEntry].filter(Boolean).join("\n"),
    };
    onAction(updated, `Rejected Application ${app.id} at ${app.currentStage || "Review"} stage`);
  };

  const printOfficialApprovalPDF = () => {
    const printWin = window.open("", "_blank", "width=900,height=800");
    if (!printWin) return;

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>SLTMOBITEL Official Quarters Allocation Letter - ${app.id}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; color: #12304a; }
            .letterhead { border-bottom: 3px solid #0066b3; padding-bottom: 15px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center; }
            .title { color: #073b70; font-size: 22px; font-weight: 900; margin: 0; }
            .subtitle { color: #0066b3; font-size: 13px; font-weight: 700; margin-top: 4px; }
            .box { border: 1px solid #cce0ee; background-color: #f4f8fc; padding: 15px; border-radius: 10px; margin-bottom: 20px; font-size: 12px; line-height: 1.8; }
            .sign-grid { margin-top: 50px; display: flex; justify-content: space-between; font-size: 12px; font-weight: bold; }
            .watermark { position: fixed; top: 40%; left: 20%; font-size: 70px; color: rgba(7, 59, 112, 0.05); transform: rotate(-30deg); font-weight: 900; pointer-events: none; }
          </style>
        </head>
        <body>
          <div class="watermark">SLTMOBITEL OFFICIAL</div>
          <div class="letterhead">
            <div>
              <h1 class="title">SRI LANKA TELECOM PLC</h1>
              <div class="subtitle">Quarters Management System — Official Accommodation Order</div>
            </div>
            <div style="text-align: right; font-size: 11px; font-weight: bold; color: #0066b3;">
              Ref: ${app.id} <br/> Date: ${localDate()}
            </div>
          </div>

          <div class="box">
            <strong>EMPLOYEE ACCOMMODATION ALLOCATION DECISION</strong> <br/>
            <strong>Applicant Name:</strong> ${app.employee} (Service ID: ${app.employeeId}) <br/>
            <strong>Requested Category:</strong> ${app.requestedCategory} (${app.requestedLocation}) <br/>
            <strong>Assigned Quarters Unit:</strong> ${allocationUnit} <br/>
            <strong>Priority Score Ranking:</strong> ${app.priorityScore || "85/100"} <br/>
            <strong>Status:</strong> ${app.status.toUpperCase()}
          </div>

          <div style="font-size: 12px; line-height: 1.8;">
            <p>Dear ${app.employee},</p>
            <p>We are pleased to inform you that your application for SLTMOBITEL Staff Quarters accommodation has been officially processed and approved through the mandatory multi-level administrative workflow.</p>
            <p>Monthly salary deductions will commence in accordance with the SLTMOBITEL Quarters Policy based on your assigned staff grade and category rate.</p>
          </div>

          <div class="box" style="border: 2px solid #0066b3; background-color: #f4f8fc; padding: 15px; border-radius: 10px; margin-bottom: 20px; font-size: 12px; line-height: 1.8; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <strong>SLTMOBITEL OFFICIAL DIGITAL AUTHORIZATION STAMP</strong><br/>
              <strong>Authorization Level:</strong> ${app.currentStage || "Final Approval"}<br/>
              <strong>Authorized Role:</strong> ${activeRole}<br/>
              <strong>Timestamp:</strong> ${new Date().toLocaleString("en-GB")}<br/>
              <strong>Classification:</strong> STRICTLY CONFIDENTIAL - SLT INTERNAL USE ONLY
            </div>
            <div style="text-align: center; border: 1px solid #0066b3; padding: 8px; background: white; border-radius: 8px;">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#073b70" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              <div style="font-size: 9px; font-weight: bold; color: #073b70; margin-top: 2px;">QR-AUTH-${app.id}</div>
            </div>
          </div>
          <div class="sign-grid">
            <div>Verified By: ___________________<br/>ER & IR Business Owner</div>
            <div>Authorized By: ___________________<br/>Chief Officer / COO</div>
          </div>
        </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => printWin.print(), 400);
  };

  return (
    <section className="w-full space-y-5 rounded-2xl border border-blue-100 bg-white p-4 md:p-6 shadow-lg text-xs font-sans">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3"><div><span className="text-xs font-extrabold uppercase tracking-widest text-brand">Application review workspace</span><h2 className="text-xl font-extrabold text-[#073b70]">Approval Details · {app.id}</h2></div><Button variant="secondary" onClick={onClose}>← Back to Applications</Button></div>
        {/* Top Brief Summary Card */}
        <div className="rounded-2xl bg-gradient-to-r from-[#072d55] via-[#074b78] to-[#075541] p-4 text-white shadow-md space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/20 pb-3">
            <div>
              <span className="text-xs font-extrabold text-[#5ce09b] uppercase tracking-wider block">SLTMOBITEL Accommodation Application</span>
              <h3 className="text-lg font-extrabold text-white">{app.employee} ({app.employeeId})</h3>
              <p className="text-xs text-blue-100 font-semibold">Region: {app.region} · RTOM: {app.rtom} · Requested: {app.requestedCategory} ({app.requestedLocation})</p>
            </div>
            <Badge tone={app.status === "Approved" ? "green" : app.status === "Rejected" ? "red" : "amber"}>{app.status}</Badge>
          </div>

          {/* Priority Score Breakdown Bar */}
          <div className="flex items-center gap-3 pt-1 text-xs">
            <span className="font-bold text-blue-100">Priority Score:</span>
            <div className="flex-1 bg-white/20 rounded-full h-3 overflow-hidden border border-white/30 flex">
              <div className="bg-[#5ce09b] h-full" style={{ width: "35%" }} title="Executive Weight 35%" />
              <div className="bg-amber-300 h-full" style={{ width: "25%" }} title="Distance Weight 25%" />
              <div className="bg-sky-300 h-full" style={{ width: "15%" }} title="Dependents Weight 15%" />
            </div>
            <strong className="text-sm font-extrabold text-[#5ce09b]">{app.priorityScore || "85/100"}</strong>
          </div>
        </div>

        {/* Rejection Alert Banner if Rejected */}
        {(app.status === "Rejected" || app.status === "Returned for Correction") && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-300 text-xs text-red-950 space-y-1">
            <strong className="block font-extrabold text-red-800 text-sm">🛑 Application Rejection & Notice Details</strong>
            <p className="font-medium">{app.notes}</p>
            <p className="text-xs font-bold text-red-700">Notice sent to customer to submit a fresh application with updated parameters if required.</p>
          </div>
        )}

        {/* Workflow Stage Stepper */}
        <div className="space-y-2">
          <strong className="block text-xs font-extrabold text-[#073b70] uppercase tracking-wider">Stage-by-Stage Level Tracker</strong>
          <div className="grid grid-cols-1 gap-2">
            {stageList.map((stg, i) => {
              const currentStageIdx = currentStageIndex;
              const isPassed = i < currentStageIdx || app.status === "Approved";
              const isCurrent = currentStageIdx === i && app.status !== "Approved" && app.status !== "Rejected";

              return (
                <div key={stg.title} className={`p-3 rounded-xl border text-center space-y-1 transition-all ${isPassed ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold" : isCurrent ? "bg-emerald-600 text-white font-extrabold ring-4 ring-emerald-400/80 shadow-lg scale-102 animate-pulse" : "bg-canvas border-line text-muted font-medium"}`}>
                  <span className={`block text-xs uppercase font-extrabold ${isCurrent ? "text-emerald-200" : "text-muted"}`}>{stg.title.includes("Chief") ? "⚡ MANDATORY CHIEF" : `Level ${i + 1}`}</span>
                  <strong className="block leading-tight text-xs truncate">{stg.title}</strong>
                  <span className={`text-xs block truncate ${isCurrent ? "text-white font-bold" : "text-muted"}`}>{stg.role}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className="rounded-xl border border-line p-4 space-y-2"><strong className="text-[#073b70]">Previous Stage Records</strong><pre className="whitespace-pre-wrap text-xs text-muted font-sans">{app.approvalHistory || "No previous stage actions recorded."}</pre></div>
          <div className="rounded-xl border border-line p-4 space-y-2"><strong className="text-[#073b70]">Stage / Customer Status</strong><p>Current hold: <b>{app.currentStage || "Supervisor Recommendation"}</b></p><p>Assigned approver: <b>{app.currentApprover || "Pending assignment"}</b></p>{app.status === "Rejected" && <p className="text-red-700">Rejected at {app.rejectionLevel || app.currentStage}: {app.rejectionReason || app.notes}</p>}</div>
        </div>

        {/* Dynamic Action Form Based on Active Role */}
        {canApproveCurrent && app.status !== "Approved" && app.status !== "Rejected" && (
          <div className="p-4 rounded-2xl border border-line bg-canvas space-y-3">
            <strong className="block text-xs font-extrabold text-[#073b70] uppercase tracking-wider">
              Execute Level Decision (Active Role: {activeRole})
            </strong>

            <Area label="Approval Decision Notes & Conditions" value={notes} onChange={setNotes} required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3"><Field label="Approver Designation / Reference" value={`${activeRole} · ${app.currentStage || "Review"}`} onChange={() => {}} /><Field label="Decision Date" value={localDate()} onChange={() => {}} /></div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold block mb-1">Physical Inspection Rating</label>
                <CustomSelect value={inspectionRating} onChange={setInspectionRating} options={["Good / Occupiable", "Needs Repairs First", "Unfit"]} placeholder="Rating" allowClear={false} />
              </div>
              <div>
                <label className="font-bold block mb-1">Assign Housing Unit</label>
                <CustomSelect value={allocationUnit} onChange={setAllocationUnit} options={["SLT-Q-001-U04", "SLT-Q-002-U01", "SLT-Q-003-U05"]} placeholder="Unit" allowClear={false} />
              </div>
            </div>

            {showRejectForm && (
              <div className="p-3 bg-red-50 rounded-xl border border-red-200 space-y-2">
                <Area label="Mandatory Rejection Reason (Dispatched to Customer)" value={rejectionReason} onChange={setRejectionReason} required />
                <Button variant="danger" className="w-full text-xs!" onClick={handleRejectStage}>
                  Confirm Rejection & Dispatch Notice
                </Button>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-line">
              <Button variant="danger" className="text-xs!" onClick={() => setShowRejectForm(!showRejectForm)}>
                Reject Application
              </Button>
              <Button variant="primary" className="text-xs!" onClick={handleApproveStage}>
                <CheckCircle2 size={16} /> Approve & Advance Stage
              </Button>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center pt-3 border-t border-line">
          <Button variant="secondary" onClick={printOfficialApprovalPDF}>
            <FileText size={15} /> Print Official Approval Document (PDF)
          </Button>
          <Button variant="secondary" onClick={onClose}>Back to Applications</Button>
        </div>
    </section>
  );
}

// 4. ALLOCATION PRIORITY CONFIGURATION
export function AllocationPriorityConfigSection({ workspace }: { workspace: Workspace }) {
  const { settings, setSettings, changeRecord, data } = workspace;
  const [execWeight, setExecWeight] = useState("35");
  const [nonExecWeight, setNonExecWeight] = useState("30");
  const [distanceWeight, setDistanceWeight] = useState("20");
  const [familyWeight, setFamilyWeight] = useState("15");
  const [effectiveDate, setEffectiveDate] = useState(localDate());
  const [reason, setReason] = useState("Confirmed December 2026 meeting note priority alignment");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSettings({
      ...settings,
      execPriorityWeight: execWeight,
      nonExecPriorityWeight: nonExecWeight,
      distancePriorityWeight: distanceWeight,
      familyPriorityWeight: familyWeight,
      priorityEffectiveDate: effectiveDate,
      priorityChangeReason: reason,
    });

    const auditRow: Row = {
      id: `PR-LOG-${Math.floor(100 + Math.random() * 900)}`,
      rule: "Allocation Priority Configuration Update",
      execWeight,
      nonExecWeight,
      distanceWeight,
      familyWeight,
      effectiveDate,
      reason,
      updatedBy: "System Administrator",
      date: localDate(),
    };

    changeRecord("audit", auditRow, "Updated Allocation Priority Rules & Order");
  };

  return (
    <div className="space-y-6">
      <div className={`${card} p-5 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white`}>
        <h3 className="text-base font-extrabold">Allocation Priority Configuration Module</h3>
        <p className="text-xs text-blue-200 mt-0.5">
          Configure priority scoring rules for Executive & Non-Executive employee categories without hardcoding assumed order.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={handleSave} className={`${card} p-5 space-y-4 lg:col-span-1`}>
          <strong className="block text-xs font-extrabold text-[#073b70] uppercase tracking-wider">Configure Scoring Weights (%)</strong>

          <Field label="Executive Category Priority Weight (%)" type="number" value={execWeight} onChange={(e) => setExecWeight(e.target.value)} required />
          <Field label="Non-Executive Category Priority Weight (%)" type="number" value={nonExecWeight} onChange={(e) => setNonExecWeight(e.target.value)} required />
          <Field label="Commute Distance Weight (%)" type="number" value={distanceWeight} onChange={(e) => setDistanceWeight(e.target.value)} required />
          <Field label="Family Dependents Weight (%)" type="number" value={familyWeight} onChange={(e) => setFamilyWeight(e.target.value)} required />

          <Field label="Effective Date" type="date" value={effectiveDate} onChange={(e) => setEffectiveDate(e.target.value)} required />
          <Area label="Reason for Priority Change" value={reason} onChange={setReason} required />

          <Button type="submit" variant="primary" className="w-full">
            <Check size={16} /> Save Priority Configuration
          </Button>
        </form>

        <div className={`${card} p-5 space-y-4 lg:col-span-2`}>
          <h4 className="font-extrabold text-[#073b70] text-sm border-b border-line pb-2">Active Priority Rules & Audit History</h4>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
            <div className="p-3 bg-blue-50 rounded-xl border border-blue-200">
              <span className="text-xs font-bold text-muted block">Executive Weight</span>
              <strong className="text-lg font-extrabold text-[#073b70]">{execWeight}%</strong>
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
              <span className="text-xs font-bold text-muted block">Non-Executive Weight</span>
              <strong className="text-lg font-extrabold text-emerald-800">{nonExecWeight}%</strong>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
              <span className="text-xs font-bold text-muted block">Distance Weight</span>
              <strong className="text-lg font-extrabold text-amber-900">{distanceWeight}%</strong>
            </div>
            <div className="p-3 bg-slate-100 rounded-xl border border-slate-200">
              <span className="text-xs font-bold text-muted block">Family Weight</span>
              <strong className="text-lg font-extrabold text-slate-800">{familyWeight}%</strong>
            </div>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 space-y-2"><div className="flex items-center justify-between"><strong className="text-xs text-[#073b70]">Scoring Validation</strong><Badge tone={Number(execWeight) + Number(nonExecWeight) + Number(distanceWeight) + Number(familyWeight) === 100 ? "green" : "amber"}>{Number(execWeight) + Number(nonExecWeight) + Number(distanceWeight) + Number(familyWeight)}% Total</Badge></div><p className="text-xs text-slate-600">Tie-breaker preview: higher priority score → longer service tenure → earlier application submission date. Confirm the official HR policy before applying production rules.</p></div>

          <div className="pt-2">
            <strong className="block text-xs font-bold text-ink mb-2">Priority Change Audit History</strong>
            <Table
              columns={[
                ["id", "Ref"],
                ["rule", "Rule Name"],
                ["effectiveDate", "Effective Date"],
                ["reason", "Reason"],
                ["updatedBy", "Updated By"],
              ]}
              rows={data.audit.filter((a) => a.rule || a.action?.includes("Priority"))}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// 5. RENTAL CATEGORY MANAGEMENT & PERCENTAGE CONFIGURATION
export function RentalCategoryManagementSection({ workspace }: { workspace: Workspace }) {
  const { settings, setSettings, changeRecord } = workspace;
  const [nonPopularRate, setNonPopularRate] = useState(settings.nonPopularRatePct || "5");
  const [normalRate, setNormalRate] = useState(settings.execRatePct || "10");
  const [husbandWifeRate, setHusbandWifeRate] = useState(settings.husbandWifeRatePct || "12");
  const [effectiveDate, setEffectiveDate] = useState(localDate());

  const [previewBase, setPreviewBase] = useState("180000");
  const [previewCategory, setPreviewCategory] = useState("Normal");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSettings({
      ...settings,
      nonPopularRatePct: nonPopularRate,
      execRatePct: normalRate,
      husbandWifeRatePct: husbandWifeRate,
      rentalEffectiveDate: effectiveDate,
    });

    changeRecord("audit", {
      id: `RC-LOG-${Math.floor(100 + Math.random() * 900)}`,
      rule: "Rental Category Rates Updated",
      nonPopularRate: `${nonPopularRate}%`,
      normalRate: `${normalRate}%`,
      husbandWifeRate: `${husbandWifeRate}%`,
      effectiveDate,
    }, "Updated Rental Deduction Rates");
  };

  const currentRatePct = previewCategory === "Non-popular Area Residence" ? Number(nonPopularRate) : previewCategory === "Husband & Wife" ? Number(husbandWifeRate) : Number(normalRate);
  const calculatedDeduction = Math.round((Number(previewBase) * currentRatePct) / 100);

  return (
    <div className="space-y-6">
      <div className={`${card} p-5 bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white`}>
        <h3 className="text-base font-extrabold">SLTMOBITEL Rental Category & Percentage Configuration</h3>
        <p className="text-xs text-emerald-100 mt-0.5">
          Configure Non-popular Area (5%), Normal (10%), and Husband & Wife (12%) categories based on December 2026 meeting notes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={handleSave} className={`${card} p-5 space-y-4 lg:col-span-1`}>
          <strong className="block text-xs font-extrabold text-[#073b70] uppercase tracking-wider">Configure Deduction Percentages</strong>

          <Field label="Non-popular Area Residence Rate (%)" type="number" value={nonPopularRate} onChange={(e) => setNonPopularRate(e.target.value)} required />
          <Field label="Normal Quarters Residence Rate (%)" type="number" value={normalRate} onChange={(e) => setNormalRate(e.target.value)} required />
          <Field label="Husband & Wife Joint Rate (%)" type="number" value={husbandWifeRate} onChange={(e) => setHusbandWifeRate(e.target.value)} required />

          <Field label="Effective Date" type="date" value={effectiveDate} onChange={(e) => setEffectiveDate(e.target.value)} required />

          <Button type="submit" variant="primary" className="w-full">
            <Check size={16} /> Save Rental Rates
          </Button>
        </form>

        <div className={`${card} p-5 space-y-5 lg:col-span-2`}>
          <strong className="block text-xs font-extrabold text-[#073b70] uppercase tracking-wider">Rental Deduction Calculation Preview Tool</strong>

          <div className="space-y-3 rounded-xl border border-line bg-canvas p-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-xs text-[#073b70]">Interactive Basic Salary Preview</strong><strong className="text-sm text-brand">LKR {Number(previewBase).toLocaleString()}</strong></div>
            <input aria-label="Basic salary range" type="range" min="100000" max="500000" step="5000" value={previewBase} onChange={(e) => setPreviewBase(e.target.value)} className="w-full accent-brand" />
            <div className="flex justify-between text-xs text-muted"><span>LKR 100,000</span><span>LKR 500,000</span></div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 items-end">
            <Field label="Calculation Base Amount (LKR)" type="number" value={previewBase} onChange={(e) => setPreviewBase(e.target.value)} />
            <div>
              <label className="font-bold block mb-1">Rental Category</label>
              <CustomSelect
                value={previewCategory}
                onChange={setPreviewCategory}
                options={["Non-popular Area Residence", "Normal", "Husband & Wife"]}
                placeholder="Category"
                allowClear={false}
              />
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
              <span className="text-xs text-muted block font-bold">Calculated Monthly Deduction</span>
              <strong className="text-xl font-extrabold text-emerald-800">LKR {calculatedDeduction.toLocaleString()} ({currentRatePct}%)</strong>
            </div>
          </div>

          {/* BACK-DATED RETROACTIVE DEDUCTION RECALCULATION TOOL */}
          <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200 space-y-3 text-xs">
            <strong className="block text-xs font-extrabold text-purple-950 uppercase tracking-wider">Back-dated Retroactive Rental Rate Adjustment Tool</strong>
            <p className="text-xs text-purple-900 font-medium">Calculate retroactive payroll adjustment when policy rates or salary increments apply back-datedly.</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <span className="text-xs font-bold text-muted block">Retroactive Months</span>
                <strong className="text-sm font-extrabold text-purple-900">3 Months</strong>
              </div>
              <div>
                <span className="text-xs font-bold text-muted block">Previous Deducted Total</span>
                <strong className="text-sm font-extrabold text-slate-800">LKR {(calculatedDeduction * 3).toLocaleString()}</strong>
              </div>
              <div>
                <span className="text-xs font-bold text-muted block">Recalculated Rate</span>
                <strong className="text-sm font-extrabold text-purple-900">{currentRatePct}%</strong>
              </div>
              <div>
                <span className="text-xs font-bold text-muted block">Net Retroactive Difference</span>
                <strong className="text-sm font-extrabold text-emerald-800">+LKR 0 (Fully Synchronized)</strong>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-blue-50 p-4 border border-blue-200 space-y-1 text-xs text-[#073b70] font-medium">
            <strong>Rule Compliance Notice:</strong>
            <p>• Deductions are calculated from configured business base amounts without inventing unauthorized formulas.</p>
            <p>• Husband & Wife joint accommodation rules remain subject to authorized SLT HR business definitions.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// 6. UNIFIED EMAIL TEMPLATES, COMPOSER & DELIVERY HISTORY
export function RtomEmailManagementSection({ workspace }: { workspace: Workspace }) {
  const { changeRecord, activeRole } = workspace;
  const [templates, setTemplates] = useState<Row[]>([
    { id: "TPL-001", name: "New Application Dispatched", category: "Application", owner: "ER & IR Admin", updated: localDate(-2), subject: "New Quarters Application – {{app_ref}}", body: "Dear {{approver_name}},\n\nA new quarters application ({{app_ref}}) has been submitted by {{employee_name}} ({{employee_id}}). Please review the application and update your recommendation.\n\nSLTMOBITEL Quarters Management System", status: "Active" },
    { id: "TPL-002", name: "Inspection Required Notice", category: "Inspection", owner: "RTOM Admin", updated: localDate(-5), subject: "Inspection Required – {{property_ref}}", body: "Dear {{officer_name}},\n\nPlease complete the property inspection for {{property_ref}} at {{location}} and submit the inspection result.\n\nSLTMOBITEL QMS", status: "Active" },
    { id: "TPL-003", name: "Allocation Confirmation", category: "Allocation", owner: "ER & IR Admin", updated: localDate(-8), subject: "Quarters Allocation Confirmation – {{app_ref}}", body: "Dear {{employee_name}},\n\nYour quarters application {{app_ref}} has been approved. Please contact the RTOM office for handover arrangements.\n\nSLTMOBITEL QMS", status: "Active" },
    { id: "TPL-004", name: "Application Rejection Notice", category: "Decision", owner: "ER & IR Admin", updated: localDate(-1), subject: "Update on Quarters Application – {{app_ref}}", body: "Dear {{employee_name}},\n\nYour application was not approved at {{approval_level}}. Reason: {{rejection_reason}}. You may submit a new application with updated information.\n\nSLTMOBITEL QMS", status: "Active" },
  ]);
  const [selectedTemplate, setSelectedTemplate] = useState<Row>(templates[0]);
  const [templateName, setTemplateName] = useState("");
  const [templateSubject, setTemplateSubject] = useState("");
  const [templateBody, setTemplateBody] = useState(templates[0].body as string);
  const [recipient, setRecipient] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [rtom, setRtom] = useState("Colombo HQ");
  const [appRef, setAppRef] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [showNewTemplate, setShowNewTemplate] = useState(false);
  const [selectedLog, setSelectedLog] = useState<Row | null>(null);
  const [logs, setLogs] = useState<Row[]>([
    { id: "EML-801", template: "New Application Dispatched", sender: "qms@slt.lk", receiver: "rtom.galle@slt.lk", timestamp: `${localDate()} 09:32`, location: "Galle RTOM", body: "New application APP-245 submitted by Tharushi Fernando.", status: "Delivered", deliveryLog: "SMTP 200 OK · Accepted by destination server", error: "—" },
    { id: "EML-802", template: "Inspection Required Notice", sender: "qms@slt.lk", receiver: "rtom.batticaloa@slt.lk", timestamp: `${localDate(-1)} 14:10`, location: "Batticaloa RTOM", body: "Inspection requested for property SLT-Q-014.", status: "Delivered", deliveryLog: "SMTP 200 OK · Message ID recorded", error: "—" },
    { id: "EML-803", template: "Allocation Confirmation", sender: "qms@slt.lk", receiver: "rtom.kurunegala@slt.lk", timestamp: `${localDate(-2)} 11:48`, location: "Kurunegala RTOM", body: "Allocation confirmation for APP-241.", status: "Failed", deliveryLog: "Retry 1 of 3 · SMTP 550", error: "Mailbox Full" },
  ]);

  const selectTemplate = (template: Row) => {
    setSelectedTemplate(template);
    setTemplateSubject(String(template.subject || ""));
    setTemplateBody(String(template.body || ""));
  };
  const saveTemplate = () => {
    if (!templateName.trim() || !templateSubject.trim() || !templateBody.trim()) return;
    const next: Row = { id: `TPL-${String(templates.length + 1).padStart(3, "0")}`, name: templateName, category: "Custom", owner: activeRole, updated: localDate(), subject: templateSubject, body: templateBody, status: "Active" };
    setTemplates((prev) => [next, ...prev]);
    selectTemplate(next);
    setTemplateName(""); setShowNewTemplate(false);
  };
  const sendEmail = () => {
    if (!recipient.trim() || !templateSubject.trim() || !templateBody.trim()) return;
    const log: Row = { id: `EML-${Math.floor(1000 + Math.random() * 9000)}`, template: selectedTemplate.name, sender: "qms@slt.lk", receiver: recipient, timestamp: new Date().toLocaleString("en-GB"), location: rtom, body: templateBody.replaceAll("{{employee_name}}", recipientName || "Employee").replaceAll("{{app_ref}}", appRef || "Not provided"), status: "Queued (Demo)", deliveryLog: "Preview mode: email queued locally; SMTP connector is not configured.", error: "Not sent to an external mail server" };
    setLogs((prev) => [log, ...prev]);
    changeRecord("audit", { id: log.id, template: log.template, receiver: recipient, status: log.status }, `Prepared email from ${log.template} to ${recipient}`);
  };

  return <div className="space-y-5 font-sans">
    <div className="rounded-2xl bg-gradient-to-r from-[#062b50] via-[#07528e] to-[#08734d] p-5 text-white flex flex-wrap items-center justify-between gap-3 shadow-lg">
      <div><span className="text-xs uppercase tracking-widest font-extrabold text-emerald-200">Communications workspace</span><h3 className="text-xl font-extrabold">Email Templates & RTOM History</h3><p className="text-xs text-blue-100 mt-1">Role-aware templates, live message composition and auditable delivery records.</p></div>
      <div className="flex gap-2"><Button variant="secondary" onClick={() => setHistoryOpen(true)}><FileText size={15}/> History</Button><Badge tone="green">Preview / Demo Mode</Badge></div>
    </div>
    <div className={`${card} p-4 md:p-5 space-y-3`}>
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h4 className="font-extrabold text-[#073b70]">Email Templates</h4><p className="text-xs text-muted">Select a template to load its content into the composer.</p></div><ExportControls title="Email Templates" columns={[["id","Template ID"],["name","Template Name"],["category","Category"],["owner","Owner / Role"],["updated","Last Updated"],["status","Status"]]} rows={templates}><Button variant="primary" className="text-xs!" onClick={() => setShowNewTemplate((v) => !v)}><Plus size={15}/> Add Template</Button></ExportControls></div>
      <Table columns={[["id","Template ID"],["name","Template Name"],["category","Category"],["owner","Owner / Role"],["updated","Last Updated"],["status","Status"]]} rows={templates} actions={(row) => <Button variant={selectedTemplate.id === row.id ? "primary" : "secondary"} className="min-h-8! px-2! py-1! rounded-lg!" title={selectedTemplate.id === row.id ? "Selected Template" : "Use Template"} onClick={() => selectTemplate(row)}><Eye size={15}/></Button>} />
      {showNewTemplate && <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 grid grid-cols-1 md:grid-cols-2 gap-3"><Field label="Template Name" value={templateName} onChange={(e) => setTemplateName(e.target.value)} required/><Field label="Email Subject" value={templateSubject} onChange={(e) => setTemplateSubject(e.target.value)} required/><div className="md:col-span-2"><Area label="Email Body" value={templateBody} onChange={setTemplateBody} required/></div><div className="md:col-span-2 flex justify-end gap-2"><Button variant="secondary" onClick={() => setShowNewTemplate(false)}>Cancel</Button><Button variant="primary" onClick={saveTemplate}>Save Template</Button></div></div>}
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
      <div className={`${card} p-5 space-y-3`}><div><h4 className="font-extrabold text-[#073b70]">Email Body Template Composer</h4><p className="text-xs text-muted">Template: {selectedTemplate.name} · Owner: {selectedTemplate.owner}</p></div>
        <Field label="Recipient Email" value={recipient} onChange={(e) => setRecipient(e.target.value)} required placeholder="employee@slt.lk"/><div className="grid grid-cols-1 sm:grid-cols-2 gap-3"><Field label="Recipient Name" value={recipientName} onChange={(e) => setRecipientName(e.target.value)}/><Field label="Application Reference" value={appRef} onChange={(e) => setAppRef(e.target.value)}/></div>
        <div><label className="font-bold block mb-1">RTOM / Location</label><CustomSelect value={rtom} onChange={setRtom} options={["Colombo HQ","Negombo RTOM","Gampaha RTOM","Kandy RTOM","Galle RTOM","Jaffna RTOM","Batticaloa RTOM","Kurunegala RTOM"]} placeholder="Select RTOM" allowClear={false}/></div>
        <Field label="Email Subject" value={templateSubject} onChange={(e) => setTemplateSubject(e.target.value)} required/><Area label="Email Body" value={templateBody} onChange={setTemplateBody} required/><div className="flex justify-end"><Button variant="primary" onClick={sendEmail}><Send size={15}/> Prepare & Send Email</Button></div>
      </div>
      <div className="space-y-4">
        <div className={`${card} p-5 space-y-3`}><div><h4 className="font-extrabold text-[#073b70]">Live Email Preview</h4><p className="text-xs text-muted">Preview uses the sample recipient details entered on the left.</p></div><div className="rounded-xl border border-line overflow-hidden"><div className="bg-[#073b70] p-4 text-white"><strong>SLTMOBITEL</strong><p className="text-xs text-blue-100">Quarters Management System</p></div><div className="p-4 space-y-3"><div className="text-xs"><b>To:</b> {recipient || "recipient@slt.lk"}<br/><b>Subject:</b> {templateSubject}</div><div className="border-t border-line pt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{templateBody.replaceAll("{{employee_name}}", recipientName || "Employee Name").replaceAll("{{app_ref}}", appRef || "APP-XXXXX")}</div><div className="border-t border-line pt-3 text-xs text-muted">This is an on-screen preview. External email delivery requires a configured SMTP service.</div></div></div></div>

        {/* SMS / WHATSAPP NOTIFICATION PREVIEW CARD */}
        <div className={`${card} p-4 bg-emerald-50/60 border-emerald-200 space-y-2 text-xs`}>
          <div className="flex items-center justify-between"><strong className="text-emerald-950 font-extrabold">📱 Quick SMS & WhatsApp Alert Preview</strong><Badge tone="green">SMS Gateway Ready</Badge></div>
          <p className="text-xs text-emerald-900 font-medium">SLTMOBITEL Alert: Quarters Application {appRef || "APP-245"} for {recipientName || "Employee"} has been updated. Check Employee Portal for decision details.</p>
        </div>
      </div>
    </div>
    {historyOpen && <Dialog title="Email Delivery History" onClose={() => setHistoryOpen(false)}><div className="space-y-3"><p className="text-xs text-muted">Searchable delivery ledger. Select View to inspect the full message and delivery diagnostics.</p><Table columns={[["id","Mail Ref"],["template","Template"],["receiver","Receiver"],["timestamp","Timestamp"],["location","RTOM"],["status","Status"]]} rows={logs} actions={(row) => <div className="flex gap-1"><Button variant="secondary" className="min-h-8! px-2! py-1! rounded-lg!" title="View Log" onClick={() => setSelectedLog(row)}><Eye size={15}/></Button>{row.status === "Failed" && <Button variant="primary" className="text-xs!" onClick={() => setLogs((prev) => prev.map((log) => log.id === row.id ? { ...log, status: "Retry Queued (Demo)", deliveryLog: "Manual retry queued in preview mode; SMTP connector is not configured." } : log))}><RefreshCw size={13}/> Retry</Button>}</div>}/>{selectedLog && <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 space-y-2"><div className="flex justify-between"><strong className="text-[#073b70]">Full Delivery Record · {selectedLog.id}</strong><Button variant="ghost" onClick={() => setSelectedLog(null)}>Close</Button></div><div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs"><p><b>Sender:</b> {selectedLog.sender}</p><p><b>Receiver:</b> {selectedLog.receiver}</p><p><b>Timestamp:</b> {selectedLog.timestamp}</p><p><b>Location:</b> {selectedLog.location}</p><p><b>Status:</b> {selectedLog.status}</p><p><b>Error:</b> {selectedLog.error}</p></div><div className="rounded-lg bg-white p-3 text-xs"><b>Body Preview</b><p className="whitespace-pre-wrap mt-1">{selectedLog.body}</p></div><p className="text-xs"><b>Delivery Log:</b> {selectedLog.deliveryLog}</p></div>}</div></Dialog>}
  </div>;
}

// 7. ACCESS CONTROL — ROLE LIST + MODULE PERMISSION MATRIX
export function PermissionManagementSection({ workspace }: { workspace: Workspace }) {
  const { data, changeRecord, activeRole } = workspace;
  const [selectedRoleName, setSelectedRoleName] = useState(data.roles[0]?.name || "ER & IR - Business Owner");
  const [drafts, setDrafts] = useState<Record<string, Record<string, Record<string, boolean>>>>({});
  const [newRoleOpen, setNewRoleOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDescription, setNewRoleDescription] = useState("");
  const [cloneRole, setCloneRole] = useState(data.roles[0]?.name || "");
  const [scope, setScope] = useState("All Regions");
  const isAdmin = activeRole.toLowerCase().includes("admin") || activeRole.includes("System Administrator");
  const modules = [
    { name: "Property & Inventory", items: ["Quarters / Units", "Property Register", "Building Management", "Floor Management", "Categories", "Availability Management", "Inventory Verification", "Regional Management"] },
    { name: "Approvals & Allocation", items: ["Approvals", "Allocation Priority", "Chief Approval Monitoring", "Waiting List", "Allocation Management"] },
    { name: "Finance & Payroll", items: ["Rental Categories", "Rental Calculation Preview", "Deduction Ledger", "Executive Payroll", "Non-Executive Payroll", "Payroll Reconciliation"] },
    { name: "Communications", items: ["Notifications", "Email Templates & History"] },
    { name: "Administration", items: ["User Management", "Access Control", "Audit Logs"] },
  ];
  const permissionKeys = [{ key: "read", label: "Read / View", color: "accent-blue-600" }, { key: "create", label: "Create", color: "accent-emerald-600" }, { key: "edit", label: "Edit / Update", color: "accent-amber-500" }, { key: "approve", label: "Approve", color: "accent-violet-600" }, { key: "allocate", label: "Allocate Quarters", color: "accent-cyan-600" }, { key: "export", label: "Export Data", color: "accent-slate-600" }];
  const selectedRole = data.roles.find((r) => r.name === selectedRoleName);
  const defaultMatrix = () => {
    const role = selectedRoleName.toLowerCase();
    const roleCanCreate = role.includes("system administrator") || role.includes("rtom") || role.includes("owner") || role.includes("hr operations");
    const roleCanEdit = role.includes("system administrator") || role.includes("rtom") || role.includes("owner") || role.includes("facility") || role.includes("finance") || role.includes("hr operations");
    const roleCanApprove = role.includes("supervisor") || role.includes("dgm") || role.includes("gm") || role.includes("chief") || role.includes("owner");
    const roleCanAllocate = role.includes("owner");
    const matrix: Record<string, Record<string, boolean>> = {};
    modules.forEach((group) => group.items.forEach((item) => { matrix[item] = { read: true, create: roleCanCreate, edit: roleCanEdit, approve: roleCanApprove && group.name === "Approvals & Allocation", allocate: roleCanAllocate && item === "Allocation Management", export: !role.includes("auditor") }; }));
    return matrix;
  };
  let matrix = drafts[selectedRoleName];
  if (!matrix && selectedRole?.permissionMatrix) { try { matrix = JSON.parse(selectedRole.permissionMatrix); } catch { matrix = defaultMatrix(); } }
  if (!matrix) matrix = defaultMatrix();
  const toggle = (moduleName: string, key: string) => setDrafts((prev) => ({ ...prev, [selectedRoleName]: { ...matrix, [moduleName]: { ...matrix[moduleName], [key]: !matrix[moduleName]?.[key] } } }));
  const applyPreset = (preset: "admin" | "regional" | "audit") => {
    const next: Record<string, Record<string, boolean>> = {};
    modules.forEach((group) => group.items.forEach((item) => { next[item] = { read: true, create: preset === "admin" || (preset === "regional" && group.name === "Property & Inventory"), edit: preset === "admin" || (preset === "regional" && group.name === "Property & Inventory"), approve: preset === "admin" || (preset === "regional" && group.name === "Approvals & Allocation"), allocate: preset === "admin" || (preset === "regional" && item === "Allocation Management"), export: preset !== "audit" }; }));
    setDrafts((prev) => ({ ...prev, [selectedRoleName]: next }));
  };
  const save = () => { if (!isAdmin) return; if (selectedRole) changeRecord("roles", { ...selectedRole, permissionMatrix: JSON.stringify(matrix) }, `Updated Access Control permissions for ${selectedRoleName}`); };
  const createRole = () => { if (!isAdmin || !newRoleName.trim()) return; const base = data.roles.find((r) => r.name === cloneRole); const role: Row = { id: `ROLE-${Math.floor(100 + Math.random() * 900)}`, name: newRoleName.trim(), description: newRoleDescription, scope, permissionMatrix: base?.permissionMatrix || JSON.stringify(defaultMatrix()), status: "Active" }; changeRecord("roles", role, `Created security role ${role.name}`); setSelectedRoleName(role.name); setNewRoleOpen(false); setNewRoleName(""); setNewRoleDescription(""); };

  return <div className="space-y-5 font-sans">
    <div className="rounded-2xl bg-gradient-to-r from-[#062b50] via-[#07528e] to-[#08734d] p-5 text-white flex flex-wrap items-center justify-between gap-3"><div><span className="text-xs uppercase tracking-widest font-extrabold text-emerald-200">Security administration</span><h3 className="text-xl font-extrabold">Access Control</h3><p className="text-xs text-blue-100 mt-1">Manage security roles and module-level permissions. Only authorized administrators can save changes.</p></div>{isAdmin && <ExportControls title="Security Roles" columns={[["id", "Role ID"], ["name", "Role Name"], ["description", "Description"], ["scope", "Scope"], ["status", "Status"]]} rows={data.roles}><Button variant="secondary" className="text-xs!" onClick={() => setNewRoleOpen(true)}><Plus size={16}/> New Role</Button></ExportControls>}</div>
    {!isAdmin && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-900">Read-only access. Access Control changes are restricted to Admin roles.</div>}
    {newRoleOpen && <div className={`${card} p-4 grid grid-cols-1 md:grid-cols-2 gap-3`}><Field label="Role Name" value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} required/><Field label="Description" value={newRoleDescription} onChange={(e) => setNewRoleDescription(e.target.value)}/><div><label className="font-bold block mb-1">Clone Permissions From</label><CustomSelect value={cloneRole} onChange={setCloneRole} options={data.roles.map((r) => r.name)} placeholder="Choose role" allowClear={false}/></div><div><label className="font-bold block mb-1">Jurisdiction Scope</label><CustomSelect value={scope} onChange={setScope} options={["All Regions","Western Region","Central Region","Southern Region","Northern Region","Eastern Region","North Western Region","North Central Region"]} placeholder="Scope" allowClear={false}/></div><div className="md:col-span-2 flex justify-end gap-2"><Button variant="secondary" onClick={() => setNewRoleOpen(false)}>Cancel</Button><Button variant="primary" onClick={createRole}>Create Role</Button></div></div>}
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(190px,1fr)_minmax(0,3fr)] gap-4 items-start">
      <aside className={`${card} p-3 space-y-2`}><div className="px-2 pb-2 border-b border-line"><strong className="text-sm text-[#073b70]">Security Roles</strong><p className="text-xs text-muted">Select a role to inspect its access.</p></div><div className="max-h-[70vh] overflow-y-auto space-y-1">{data.roles.map((role) => <button key={role.id} onClick={() => setSelectedRoleName(role.name)} className={`w-full rounded-xl px-3 py-3 text-left text-xs font-bold transition-colors ${selectedRoleName === role.name ? "bg-[#e8f7ef] text-[#075b38] ring-1 ring-emerald-200" : "hover:bg-canvas text-slate-700"}`}><span className="block">{role.name}</span><span className="block text-xs font-medium opacity-70">{role.description || role.status || "Security role"}</span></button>)}</div><div className="mt-3 border-t border-line pt-3"><strong className="text-xs text-[#073b70]">Jurisdiction Coverage</strong><div className="mt-2 grid grid-cols-3 gap-1 text-xs font-bold"><span className={`rounded-md p-2 text-center ${scope === "All Regions" || scope === "Western Region" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-400"}`}>Western</span><span className={`rounded-md p-2 text-center ${scope === "All Regions" || scope === "Central Region" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-400"}`}>Central</span><span className={`rounded-md p-2 text-center ${scope === "All Regions" || scope === "Northern Region" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-400"}`}>Northern</span><span className={`rounded-md p-2 text-center ${scope === "All Regions" || scope === "Southern Region" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-400"}`}>Southern</span><span className={`rounded-md p-2 text-center ${scope === "All Regions" || scope === "Eastern Region" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-400"}`}>Eastern</span><span className={`rounded-md p-2 text-center ${scope === "All Regions" || scope === "North Western Region" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-400"}`}>N. Western</span></div><p className="mt-2 text-xs text-muted">Role scope preview: {selectedRole?.scope || scope}</p></div></aside>
      <section className={`${card} p-4 md:p-5 space-y-4 min-w-0`}><div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3"><div><Badge tone="blue">{selectedRoleName}</Badge><h4 className="text-base font-extrabold text-[#073b70] mt-1">Module Permissions</h4><p className="text-xs text-muted">Permissions are grouped by module. Expand a group to edit its individual pages.</p></div><div className="flex flex-wrap gap-2"><Button variant="secondary" className="text-xs!" onClick={() => applyPreset("admin")} disabled={!isAdmin}>Full Admin</Button><Button variant="secondary" className="text-xs!" onClick={() => applyPreset("regional")} disabled={!isAdmin}>Regional Officer</Button><Button variant="secondary" className="text-xs!" onClick={() => applyPreset("audit")} disabled={!isAdmin}>Read-only Auditor</Button><Button variant="primary" onClick={save} disabled={!isAdmin}><Check size={15}/> Save</Button></div></div>
        <div className="space-y-3">{modules.map((group, index) => <details key={group.name} open={index === 0} className="rounded-xl border border-line overflow-hidden"><summary className="cursor-pointer bg-slate-50 px-4 py-3 font-extrabold text-[#073b70] flex justify-between"><span>{group.name}</span><span className="text-xs text-muted">{group.items.length} pages</span></summary><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-xs"><thead className="bg-[#072d55] text-white font-bold"><tr className="border-b border-[#073b70]"><th className="p-3 text-left uppercase text-xs tracking-wider text-blue-100">Module / Page</th>{permissionKeys.map((p) => <th key={p.key} className="p-3 text-center uppercase text-xs tracking-wider text-blue-100">{p.label}</th>)}</tr></thead><tbody>{group.items.map((item) => <tr key={item} className="border-b border-line last:border-0 hover:bg-blue-50/40"><td className="p-3 font-bold text-slate-800">{item}</td>{permissionKeys.map((p) => <td key={p.key} className="p-3 text-center align-middle"><input aria-label={`${item} ${p.label}`} type="checkbox" checked={Boolean(matrix[item]?.[p.key])} disabled={!isAdmin} onChange={() => toggle(item, p.key)} className={`size-4 cursor-pointer rounded ${p.color}`}/></td>)}</tr>)}</tbody></table></div></details>)}</div>
      </section>
    </div>
  </div>;
}

// Modals
export function RoomInventoryModal({
  unit,
  onClose,
  onSave,
}: {
  unit: Row;
  onClose: () => void;
  onSave: (updatedUnit: Row, itemLog: string) => void;
}) {
  const [beds, setBeds] = useState(unit.beds || "2");
  const [chairs, setChairs] = useState(unit.chairs || "4");
  const [tables, setTables] = useState(unit.tables || "2");
  const [cupboards, setCupboards] = useState(unit.cupboards || "2");
  const [fans, setFans] = useState(unit.fans || "3");
  const [equipment, setEquipment] = useState(unit.equipment || "AC, LED Lights, Water Heater, Refrigerator");

  const handleSave = () => {
    const updated = {
      ...unit,
      beds,
      chairs,
      tables,
      cupboards,
      fans,
      equipment,
      lastVerified: localDate(),
    };
    onSave(updated, `Updated Room Inventory for ${unit.id}`);
  };

  return (
    <Dialog title={`Room Inventory: ${unit.id}`} onClose={onClose}>
      <div className="space-y-4 text-xs font-sans">
        <div className="rounded-xl bg-blue-50 p-3 border border-blue-200">
          <strong className="block text-[#073b70] text-sm font-extrabold">{unit.property} ({unit.type})</strong>
          <p className="text-muted text-xs mt-0.5">Floor: {unit.floor} · Category: {unit.category}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Beds / Mattresses" type="number" value={beds} onChange={(e) => setBeds(e.target.value)} />
          <Field label="Chairs" type="number" value={chairs} onChange={(e) => setChairs(e.target.value)} />
          <Field label="Tables" type="number" value={tables} onChange={(e) => setTables(e.target.value)} />
          <Field label="Cupboards" type="number" value={cupboards} onChange={(e) => setCupboards(e.target.value)} />
          <Field label="Ceiling Fans" type="number" value={fans} onChange={(e) => setFans(e.target.value)} />
        </div>

        <Field label="Key Appliances & Equipment" value={equipment} onChange={(e) => setEquipment(e.target.value)} />

        {/* ASSET TAG & WARRANTY MAINTENANCE LIFECYCLE TRACKING */}
        <div className="p-3 bg-canvas rounded-xl border border-line space-y-2 text-xs">
          <strong className="block text-[#073b70] font-extrabold uppercase text-xs tracking-wider">Asset Barcode Tags & Warranty Maintenance Lifecycle</strong>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="p-2 bg-white rounded-lg border border-line">
              <span className="text-muted block font-bold">Air Conditioner Tag</span>
              <strong className="text-brand font-extrabold">AST-AC-042</strong>
              <span className="block text-xs text-emerald-700 font-bold mt-0.5">Warranty: 2026-11-30</span>
            </div>
            <div className="p-2 bg-white rounded-lg border border-line">
              <span className="text-muted block font-bold">Water Heater Tag</span>
              <strong className="text-brand font-extrabold">AST-WH-089</strong>
              <span className="block text-xs text-emerald-700 font-bold mt-0.5">Warranty: 2027-05-15</span>
            </div>
            <div className="p-2 bg-white rounded-lg border border-line">
              <span className="text-muted block font-bold">Service Schedule</span>
              <strong className="text-purple-900 font-extrabold">Bi-Annual (Every 6 Months)</strong>
              <span className="block text-xs text-muted font-semibold mt-0.5">Next Due: 2025-06-01</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-line">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSave}>
            <Check size={16} /> Save Room Inventory
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

// DIGITAL HANDOVER / TAKEOVER CHECKLIST MODAL
export function DigitalHandoverModal({
  handover,
  onClose,
  onSave,
}: {
  handover: Row;
  onClose: () => void;
  onSave: (updated: Row, msg: string) => void;
}) {
  const [elecMeterReading, setElecMeterReading] = useState("44890 kWh");
  const [waterMeterReading, setWaterMeterReading] = useState("1240 Units");
  const [keyReturnedCount, setKeyReturnedCount] = useState("3 Keys");
  const [damageNotes, setDamageNotes] = useState("No structural damages observed. Paint clean.");
  const [inspectorName, setInspectorName] = useState("Kasun Jayasinghe (RTOM Officer)");

  const handleComplete = () => {
    const updated = {
      ...handover,
      status: "Handover Verified & Accepted",
      elecMeterReading,
      waterMeterReading,
      keyReturnedCount,
      damageNotes,
      verifiedBy: inspectorName,
      verifiedDate: localDate(),
    };
    onSave(updated, `Verified Handover for ${handover.id} (${handover.unit})`);
  };

  return (
    <Dialog title={`Digital Handover Inspection Checklist: ${handover.id || "HD-01"}`} onClose={onClose}>
      <div className="space-y-4 text-xs font-sans">
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
          <strong className="block text-emerald-950 font-extrabold text-sm">{handover.quarter || handover.property || "Staff Quarters"} ({handover.unit})</strong>
          <span className="text-emerald-800 text-xs">Employee: {handover.employee} · Inspector: {inspectorName}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Field label="Electricity Meter Reading" value={elecMeterReading} onChange={(e) => setElecMeterReading(e.target.value)} required />
          <Field label="Water Meter Reading" value={waterMeterReading} onChange={(e) => setWaterMeterReading(e.target.value)} required />
          <Field label="Keys Handed / Returned" value={keyReturnedCount} onChange={(e) => setKeyReturnedCount(e.target.value)} required />
        </div>

        <Area label="Damage Assessment & Condition Notes" value={damageNotes} onChange={setDamageNotes} required />

        <div className="p-3 bg-canvas rounded-xl border border-line space-y-1 text-xs font-bold">
          <strong className="block text-[#073b70]">SLTMOBITEL Digital Verification Sign-off</strong>
          <span>Inspector Sign-off: {inspectorName}</span>
          <span className="block text-muted font-normal">Timestamp: {new Date().toLocaleString("en-GB")}</span>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-line">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleComplete}>
            <CheckCircle2 size={16} /> Confirm & Sign Off Handover
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export function ApplicationReviewModal({ app, onClose, onAction }: { app: Row; onClose: () => void; onAction: (updatedApp: Row, actionName: string) => void }) {
  const [notes, setNotes] = useState(app.notes || "");

  return (
    <Dialog title={`Review Application: ${app.id}`} onClose={onClose}>
      <div className="space-y-4 text-xs font-sans">
        <div className="rounded-xl bg-blue-50 p-3 border border-blue-200">
          <strong className="block text-sm text-[#073b70] font-extrabold">{app.employee} ({app.employeeId})</strong>
          <p className="text-xs text-muted">Requested: {app.requestedCategory} in {app.requestedLocation}</p>
        </div>

        <Area label="Review Comments & Mandatory Approval Decision Note" value={notes} onChange={setNotes} />

        <div className="flex justify-end gap-2 pt-3 border-t border-line">
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button variant="danger" onClick={() => onAction({ ...app, status: "Rejected", notes }, `Rejected Application ${app.id}`)}>
            Reject Application
          </Button>
          <Button variant="primary" onClick={() => onAction({ ...app, status: "Approved", currentStage: "Allocated", notes }, `Approved Application ${app.id}`)}>
            <CheckCircle2 size={16} /> Approve Application
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export function BroadcastModal({ onClose, onSend }: { onClose: () => void; onSend: (notif: Row) => void }) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSend({
      id: `NTF-${Math.floor(1000 + Math.random() * 9000)}`,
      name: title,
      source: "Admin Broadcast",
      priority: "High",
      date: localDate(),
      status: "Unread",
      notes: message,
    });
  };

  return (
    <Dialog title="Send Broadcast Announcement" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
        <Field label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <Area label="Message" value={message} onChange={setMessage} required />
        <div className="flex justify-end gap-2 pt-3 border-t border-line">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary"><Send size={16} /> Send Broadcast</Button>
        </div>
      </form>
    </Dialog>
  );
}

// SMART ADD RECORD MODAL WITH SPECIFIC FORMS FOR EACH PAGE
export function AddRecordModal({
  page,
  source,
  quarters,
  roles,
  onClose,
  onSave,
}: {
  page: string;
  source: Dataset;
  quarters: Quarter[];
  roles: Row[];
  onClose: () => void;
  onSave: (newRow: Row, actionMsg: string) => void;
}) {
  const pLower = page.toLowerCase().trim();

  const [formData, setFormData] = useState<Record<string, string>>((): Record<string, string> => {
    const today = localDate();
    const qName = quarters[0]?.name || "SLT Quarters";

    if (pLower.includes("naming") || pLower.includes("unit") || pLower.includes("quarter") || pLower.includes("availab") || pLower.includes("inventor")) {
      const uId = `SLT-Q-00${Math.floor(1 + Math.random() * 5)}-U${String(Math.floor(10 + Math.random() * 20)).padStart(2, "0")}`;
      return {
        id: uId,
        property: qName,
        propertyId: quarters[0]?.reference || "SLT-Q-001",
        region: quarters[0]?.region || "Western",
        rtom: quarters[0]?.rtom || "Colombo HQ",
        district: quarters[0]?.district || "Colombo",
        category: "Category B",
        floor: "Ground Floor",
        type: "Two-bedroom Apartment",
        status: "Available",
        condition: "Good",
        floorAreaSqFt: "1000",
        beds: "2",
        chairs: "4",
        tables: "2",
        cupboards: "2",
        fans: "3",
        equipment: "AC, LED Lights, Water Heater, Refrigerator",
        lastVerified: today,
        verifiedBy: "Anusha Rodrigo (RTOM)",
        verificationStatus: "Verified",
      };
    }

    if (pLower.includes("categor")) {
      return {
        id: `CAT-0${Math.floor(5 + Math.random() * 5)}`,
        code: `Category ${String.fromCharCode(69 + Math.floor(Math.random() * 3))}`,
        name: "Senior Management Executive Residence",
        floorAreaRange: "1,500 - 2,200 sq ft",
        eligibilityGrade: "Executive Grades 1-3 & Senior Managers",
        mapMarkerColor: "Blue (#2563EB)",
        status: "Active",
      };
    }

    if (pLower.includes("region")) {
      return {
        id: `REG-0${Math.floor(8 + Math.random() * 5)}`,
        name: "Uva Region",
        rtomList: "Badulla, Bandarawela, Monaragala",
        office: "Main Street, Badulla",
        cycle: "90",
        status: "Active",
      };
    }

    if (pLower.includes("wait")) {
      return {
        id: `WL-0${Math.floor(4 + Math.random() * 9)}`,
        employee: "Saman Kumara Jayawardena",
        employeeId: `SLT-${Math.floor(15000 + Math.random() * 9000)}`,
        requestedDistrict: "Colombo",
        requestedCategory: "Category A",
        priorityPoints: "88",
        waitingDurationDays: "12",
        currentPosition: "4",
        status: "Priority 1 - Unit Match Pending",
      };
    }

    if (pLower.includes("allocat") || pLower.includes("occupan")) {
      return {
        id: `AL-${Math.floor(110 + Math.random() * 900)}`,
        employee: "Sunil Shantha Perera",
        employeeId: `SLT-${Math.floor(12000 + Math.random() * 9000)}`,
        region: "Western",
        property: qName,
        unit: `${quarters[0]?.reference || "SLT-Q-001"}-U04`,
        date: today,
        end: "",
        agreementId: `AGR-${Math.floor(62 + Math.random() * 30)}`,
        status: "Current",
      };
    }

    if (pLower.includes("calc")) {
      return {
        id: `RC-${Math.floor(104 + Math.random() * 90)}`,
        employee: "Dilini Senaratne",
        employeeId: `SLT-${Math.floor(13000 + Math.random() * 9000)}`,
        grade: "Executive",
        grossSalary: "260000",
        approvedRatePct: "10%",
        calculatedRentLKR: "26000",
        calculationBasis: "Approved SLT Policy - 10% Executive Rate",
        effectiveDate: today,
        status: "Active Rate",
      };
    }

    if (pLower.includes("deduct") || page === "Executive Payroll" || page === "Non-Executive Payroll") {
      const pGrp = page === "Non-Executive Payroll" ? "Non-Executive Payroll" : "Executive Payroll";
      return {
        id: `DED-2025-03-0${Math.floor(5 + Math.random() * 9)}`,
        employee: "Kusal Mendis",
        employeeId: `SLT-${Math.floor(14000 + Math.random() * 9000)}`,
        payrollGroup: pGrp,
        period: "2025-03",
        expectedDeduction: "24500",
        submittedDeduction: "24500",
        postedDeduction: "24500",
        actualDeduction: "24500",
        variance: "0",
        obReference: `OB-${pGrp === "Executive Payroll" ? "EXEC" : "NEXEC"}-202503-${Math.floor(100 + Math.random() * 900)}`,
        postingStatus: "Posted & Reconciled",
        date: today,
      };
    }

    if (pLower.includes("reconcil")) {
      return {
        id: `REC-2025-04-${Math.floor(1 + Math.random() * 9)}`,
        period: "April 2025",
        payrollGroup: "Executive Payroll",
        totalExpectedLKR: "210000",
        totalPostedLKR: "210000",
        rejectedCount: "0",
        varianceLKR: "0",
        responsibleOfficer: "Executive Payroll Accountant",
        status: "Fully Reconciled",
      };
    }

    if (pLower.includes("notif")) {
      return {
        id: `NTF-0${Math.floor(5 + Math.random() * 9)}`,
        name: "Quarters Physical Inspection Completed",
        source: "Property Management",
        priority: "High",
        date: today,
        status: "Unread",
        notes: "Routine inspection completed for Western province quarters.",
      };
    }

    if (pLower.includes("user")) {
      return {
        id: `USR-0${Math.floor(7 + Math.random() * 9)}`,
        name: "Mahesh Gunasekara",
        email: "mahesh.g@slt.lk",
        role: "RTOM / Regional Officer",
        region: "Southern",
        rtom: "Galle RTOM",
        status: "Active",
        lastLogin: `${today} 09:00`,
      };
    }

    if (pLower.includes("role")) {
      return {
        id: `ROLE-${Math.floor(13 + Math.random() * 10)}`,
        name: "Regional Operations Inspector",
        description: "Inspect regional quarters and log inventory condition reports.",
        assignedUsers: "5",
        scope: "Regional Scope",
        permissions: "View, Edit, Verify, Inspect",
      };
    }

    return {
      id: `NEW-${Math.floor(1000 + Math.random() * 9000)}`,
      name: "New Record Entry",
      status: "Active",
      date: today,
    };
  });

  const updateField = (key: string, val: string) => {
    setFormData((prev) => {
      const next = { ...prev, [key]: val };
      if (key === "grossSalary" || key === "approvedRatePct") {
        const sal = parseFloat(next.grossSalary || "0");
        const pct = parseFloat((next.approvedRatePct || "10%").replace("%", ""));
        if (!isNaN(sal) && !isNaN(pct)) {
          next.calculatedRentLKR = String(Math.round((sal * pct) / 100));
        }
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData as Row, `Added new record ${formData.id} to ${page}`);
  };

  return (
    <Dialog title={`Add New ${page} Record`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
        <div className="rounded-xl bg-blue-50 p-3 border border-blue-200 text-[#073b70] font-bold">
          Fill in the details below to register a new record in <strong>{page}</strong>.
        </div>

        {pLower.includes("naming") || pLower.includes("unit") || pLower.includes("quarter") || pLower.includes("availab") || pLower.includes("inventor") ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Unit Reference / Code" value={formData.id || ""} onChange={(e) => updateField("id", e.target.value)} required />
              <div>
                <label className="font-bold block mb-1">Parent Quarters Property</label>
                <CustomSelect
                  value={formData.property || quarters[0]?.name || ""}
                  onChange={(v) => {
                    const found = quarters.find((q) => q.name === v);
                    setFormData((prev) => ({
                      ...prev,
                      property: v,
                      propertyId: found?.reference || prev.propertyId,
                      region: found?.region || prev.region,
                      rtom: found?.rtom || prev.rtom,
                      district: found?.district || prev.district,
                    }));
                  }}
                  options={quarters.map((q) => q.name)}
                  placeholder="Property"
                  allowClear={false}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Floor Level / Wing" value={formData.floor || ""} onChange={(e) => updateField("floor", e.target.value)} required placeholder="e.g. Ground Floor" />
              <div>
                <label className="font-bold block mb-1">Quarter Category</label>
                <CustomSelect
                  value={formData.category || "Category B"}
                  onChange={(v) => updateField("category", v)}
                  options={["Category A", "Category B", "Category C", "Category D"]}
                  placeholder="Category"
                  allowClear={false}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="hidden"><Field label="Quarter Naming Standard / Type" value={formData.type || ""} onChange={(e) => updateField("type", e.target.value)} placeholder="Hidden" /></div>
              <div>
                <label className="font-bold block mb-1">Status</label>
                <CustomSelect
                  value={formData.status || "Available"}
                  onChange={(v) => updateField("status", v)}
                  options={["Available", "Occupied", "Under Maintenance", "Reserved"]}
                  placeholder="Status"
                  allowClear={false}
                />
              </div>
            </div>

            {pLower.includes("inventor") && (
              <div className="pt-2 border-t border-line space-y-3">
                <strong className="block font-extrabold text-[#073b70] uppercase">Inventory & Condition Details</strong>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold block mb-1">Condition</label>
                    <CustomSelect
                      value={formData.condition || "Good"}
                      onChange={(v) => updateField("condition", v)}
                      options={["Good", "Needs Maintenance", "Under Renovation", "Unfit for Occupation"]}
                      placeholder="Condition"
                      allowClear={false}
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Verification Status</label>
                    <CustomSelect
                      value={formData.verificationStatus || "Verified"}
                      onChange={(v) => updateField("verificationStatus", v)}
                      options={["Verified", "Pending Verification", "Overdue"]}
                      placeholder="Verification Status"
                      allowClear={false}
                    />
                  </div>
                </div>
                <Field label="Verified By" value={formData.verifiedBy || ""} onChange={(e) => updateField("verifiedBy", e.target.value)} />
                <Field label="Key Appliances & Equipment" value={formData.equipment || ""} onChange={(e) => updateField("equipment", e.target.value)} />
              </div>
            )}
          </div>
        ) : pLower.includes("categor") ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Category Code" value={formData.code || ""} onChange={(e) => updateField("code", e.target.value)} required placeholder="e.g. Category E" />
              <Field label="Category Name" value={formData.name || ""} onChange={(e) => updateField("name", e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Floor Area Range" value={formData.floorAreaRange || ""} onChange={(e) => updateField("floorAreaRange", e.target.value)} placeholder="e.g. 1,500 - 2,000 sq ft" />
              <Field label="Eligible Staff Grade" value={formData.eligibilityGrade || ""} onChange={(e) => updateField("eligibilityGrade", e.target.value)} placeholder="e.g. Executive Grades 1-3" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold block mb-1">Map Marker Color</label>
                <CustomSelect
                  value={formData.mapMarkerColor || "Blue (#2563EB)"}
                  onChange={(v) => updateField("mapMarkerColor", v)}
                  options={["Blue (#2563EB)", "Green (#10B981)", "Orange (#F97316)", "Purple (#8B5CF6)", "Teal (#0D9488)"]}
                  placeholder="Marker Color"
                  allowClear={false}
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Status</label>
                <CustomSelect
                  value={formData.status || "Active"}
                  onChange={(v) => updateField("status", v)}
                  options={["Active", "Inactive"]}
                  placeholder="Status"
                  allowClear={false}
                />
              </div>
            </div>
          </div>
        ) : pLower.includes("region") ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Region ID" value={formData.id || ""} onChange={(e) => updateField("id", e.target.value)} required />
              <Field label="Region Name" value={formData.name || ""} onChange={(e) => updateField("name", e.target.value)} required placeholder="e.g. Uva Region" />
            </div>
            <Field label="RTOM Offices List" value={formData.rtomList || ""} onChange={(e) => updateField("rtomList", e.target.value)} required placeholder="e.g. Badulla, Bandarawela, Monaragala" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Regional HQ Office" value={formData.office || ""} onChange={(e) => updateField("office", e.target.value)} required />
              <Field label="Inspection Cycle (Days)" type="number" value={formData.cycle || "90"} onChange={(e) => updateField("cycle", e.target.value)} required />
            </div>
          </div>
        ) : pLower.includes("wait") ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Queue Reference" value={formData.id || ""} onChange={(e) => updateField("id", e.target.value)} required />
              <Field label="Service / Employee ID" value={formData.employeeId || ""} onChange={(e) => updateField("employeeId", e.target.value)} required />
            </div>
            <Field label="Employee Full Name" value={formData.employee || ""} onChange={(e) => updateField("employee", e.target.value)} required />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold block mb-1">Requested District</label>
                <CustomSelect
                  value={formData.requestedDistrict || "Colombo"}
                  onChange={(v) => updateField("requestedDistrict", v)}
                  options={["Colombo", "Gampaha", "Kandy", "Galle", "Jaffna", "Kurunegala", "Batticaloa", "Anuradhapura"]}
                  placeholder="District"
                  allowClear={false}
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Requested Category</label>
                <CustomSelect
                  value={formData.requestedCategory || "Category A"}
                  onChange={(v) => updateField("requestedCategory", v)}
                  options={["Category A", "Category B", "Category C", "Category D"]}
                  placeholder="Category"
                  allowClear={false}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Priority Points" type="number" value={formData.priorityPoints || "85"} onChange={(e) => updateField("priorityPoints", e.target.value)} required />
              <Field label="Waiting Days" type="number" value={formData.waitingDurationDays || "10"} onChange={(e) => updateField("waitingDurationDays", e.target.value)} required />
              <Field label="Queue Position" type="number" value={formData.currentPosition || "1"} onChange={(e) => updateField("currentPosition", e.target.value)} required />
            </div>
            <div>
              <label className="font-bold block mb-1">Status</label>
              <CustomSelect
                value={formData.status || "Priority 1 - Unit Match Pending"}
                onChange={(v) => updateField("status", v)}
                options={["Priority 1 - Unit Match Pending", "Priority 2 - Under Review", "Priority 3 - Waiting Unit Vacancy"]}
                placeholder="Status"
                allowClear={false}
              />
            </div>
          </div>
        ) : pLower.includes("allocat") || pLower.includes("occupan") ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Allocation Ref ID" value={formData.id || ""} onChange={(e) => updateField("id", e.target.value)} required />
              <Field label="Service / Employee ID" value={formData.employeeId || ""} onChange={(e) => updateField("employeeId", e.target.value)} required />
            </div>
            <Field label="Employee Name" value={formData.employee || ""} onChange={(e) => updateField("employee", e.target.value)} required />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold block mb-1">Quarters Property</label>
                <CustomSelect
                  value={formData.property || quarters[0]?.name || ""}
                  onChange={(v) => updateField("property", v)}
                  options={quarters.map((q) => q.name)}
                  placeholder="Property"
                  allowClear={false}
                />
              </div>
              <Field label="Allocated Unit ID" value={formData.unit || ""} onChange={(e) => updateField("unit", e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Allocation Date" type="date" value={formData.date || ""} onChange={(e) => updateField("date", e.target.value)} required />
              <Field label="Lease Agreement Ref" value={formData.agreementId || ""} onChange={(e) => updateField("agreementId", e.target.value)} />
            </div>
          </div>
        ) : pLower.includes("calc") ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Calculation Ref" value={formData.id || ""} onChange={(e) => updateField("id", e.target.value)} required />
              <Field label="Service / Employee ID" value={formData.employeeId || ""} onChange={(e) => updateField("employeeId", e.target.value)} required />
            </div>
            <Field label="Employee Name" value={formData.employee || ""} onChange={(e) => updateField("employee", e.target.value)} required />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold block mb-1">Employee Grade</label>
                <CustomSelect
                  value={formData.grade || "Executive"}
                  onChange={(v) => updateField("grade", v)}
                  options={["Executive", "Non-Executive"]}
                  placeholder="Grade"
                  allowClear={false}
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Approved Rate %</label>
                <CustomSelect
                  value={formData.approvedRatePct || "10%"}
                  onChange={(v) => updateField("approvedRatePct", v)}
                  options={["5%", "10%", "12%"]}
                  placeholder="Rate %"
                  allowClear={false}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Gross Base Salary (LKR)" type="number" value={formData.grossSalary || ""} onChange={(e) => updateField("grossSalary", e.target.value)} required />
              <Field label="Calculated Monthly Rent (LKR)" type="number" value={formData.calculatedRentLKR || ""} onChange={(e) => updateField("calculatedRentLKR", e.target.value)} required />
            </div>
          </div>
        ) : pLower.includes("deduct") || page === "Executive Payroll" || page === "Non-Executive Payroll" ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Transaction Ref" value={formData.id || ""} onChange={(e) => updateField("id", e.target.value)} required />
              <Field label="Service / Employee ID" value={formData.employeeId || ""} onChange={(e) => updateField("employeeId", e.target.value)} required />
            </div>
            <Field label="Employee Name" value={formData.employee || ""} onChange={(e) => updateField("employee", e.target.value)} required />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold block mb-1">Payroll Group</label>
                <CustomSelect
                  value={formData.payrollGroup || "Executive Payroll"}
                  onChange={(v) => updateField("payrollGroup", v)}
                  options={["Executive Payroll", "Non-Executive Payroll"]}
                  placeholder="Payroll Group"
                  allowClear={false}
                />
              </div>
              <Field label="Payroll Period" value={formData.period || "2025-03"} onChange={(e) => updateField("period", e.target.value)} required placeholder="YYYY-MM" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Expected Deduction (LKR)" type="number" value={formData.expectedDeduction || ""} onChange={(e) => updateField("expectedDeduction", e.target.value)} required />
              <Field label="Posted Deduction (LKR)" type="number" value={formData.postedDeduction || ""} onChange={(e) => updateField("postedDeduction", e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="OB Reference Number" value={formData.obReference || ""} onChange={(e) => updateField("obReference", e.target.value)} required />
              <div>
                <label className="font-bold block mb-1">Posting Status</label>
                <CustomSelect
                  value={formData.postingStatus || "Posted & Reconciled"}
                  onChange={(v) => updateField("postingStatus", v)}
                  options={["Posted & Reconciled", "Pending", "Rejected by Payroll (Code 402: Account Mismatch)"]}
                  placeholder="Posting Status"
                  allowClear={false}
                />
              </div>
            </div>
          </div>
        ) : pLower.includes("reconcil") ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Period" value={formData.period || "March 2025"} onChange={(e) => updateField("period", e.target.value)} required />
              <div>
                <label className="font-bold block mb-1">Payroll Group</label>
                <CustomSelect
                  value={formData.payrollGroup || "Executive Payroll"}
                  onChange={(v) => updateField("payrollGroup", v)}
                  options={["Executive Payroll", "Non-Executive Payroll"]}
                  placeholder="Payroll Group"
                  allowClear={false}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Total Expected (LKR)" type="number" value={formData.totalExpectedLKR || ""} onChange={(e) => updateField("totalExpectedLKR", e.target.value)} required />
              <Field label="Total Posted (LKR)" type="number" value={formData.totalPostedLKR || ""} onChange={(e) => updateField("totalPostedLKR", e.target.value)} required />
              <Field label="Variance (LKR)" type="number" value={formData.varianceLKR || "0"} onChange={(e) => updateField("varianceLKR", e.target.value)} required />
            </div>
            <Field label="Responsible Officer / Accountant" value={formData.responsibleOfficer || ""} onChange={(e) => updateField("responsibleOfficer", e.target.value)} required />
            <div>
              <label className="font-bold block mb-1">Reconciliation Status</label>
              <CustomSelect
                value={formData.status || "Fully Reconciled"}
                onChange={(v) => updateField("status", v)}
                options={["Fully Reconciled", "Action Required", "Under Review"]}
                placeholder="Status"
                allowClear={false}
              />
            </div>
          </div>
        ) : pLower.includes("notif") ? (
          <div className="space-y-3">
            <Field label="Notification Ref" value={formData.id || ""} onChange={(e) => updateField("id", e.target.value)} required />
            <Field label="Notification Title" value={formData.name || ""} onChange={(e) => updateField("name", e.target.value)} required />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold block mb-1">Notification Source</label>
                <CustomSelect
                  value={formData.source || "Applications"}
                  onChange={(v) => updateField("source", v)}
                  options={["Applications", "Finance & Payroll", "Property Management", "Agreements", "System Broadcast"]}
                  placeholder="Source"
                  allowClear={false}
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Priority</label>
                <CustomSelect
                  value={formData.priority || "High"}
                  onChange={(v) => updateField("priority", v)}
                  options={["Urgent", "High", "Medium", "Low"]}
                  placeholder="Priority"
                  allowClear={false}
                />
              </div>
            </div>
            <Area label="Notification Details / Content" value={formData.notes || ""} onChange={(v) => updateField("notes", v)} required />
          </div>
        ) : pLower.includes("user") ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="User ID" value={formData.id || ""} onChange={(e) => updateField("id", e.target.value)} required />
              <Field label="Full Name" value={formData.name || ""} onChange={(e) => updateField("name", e.target.value)} required />
            </div>
            <Field label="Email Address" type="email" value={formData.email || ""} onChange={(e) => updateField("email", e.target.value)} required />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold block mb-1">Assigned Role</label>
                <CustomSelect
                  value={formData.role || "RTOM / Regional Officer"}
                  onChange={(v) => updateField("role", v)}
                  options={roles.map((r) => r.name)}
                  placeholder="Role"
                  allowClear={false}
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Regional Scope</label>
                <CustomSelect
                  value={formData.region || "All Regions"}
                  onChange={(v) => updateField("region", v)}
                  options={["All Regions", "Western", "Central", "Southern", "Northern", "Eastern", "North Western", "North Central"]}
                  placeholder="Region"
                  allowClear={false}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Assigned RTOM Office" value={formData.rtom || "Colombo HQ"} onChange={(e) => updateField("rtom", e.target.value)} required />
              <div>
                <label className="font-bold block mb-1">Account Status</label>
                <CustomSelect
                  value={formData.status || "Active"}
                  onChange={(v) => updateField("status", v)}
                  options={["Active", "Inactive"]}
                  placeholder="Status"
                  allowClear={false}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {Object.keys(formData).map((key) => (
              <Field
                key={key}
                label={key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())}
                value={formData[key] || ""}
                onChange={(e) => updateField(key, e.target.value)}
              />
            ))}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-3 border-t border-line">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary"><Plus size={16} /> Create Record</Button>
        </div>
      </form>
    </Dialog>
  );
}

// ADMIN LOGIN COMPONENT (Requirement: Login page similar to Employee Portal with Logout capability)
export function AdminLogin({ onLogin }: { onLogin: (roleName: string) => void }) {
  const [username, setUsername] = useState("anusha.rodrigo@slt.lk");
  const [password, setPassword] = useState("AdminPass123!");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState("ER & IR - Business Owner");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || password.length < 6) {
      setError("Please enter a valid Admin Service ID or email and password.");
      return;
    }
    setError("");
    setBusy(true);

    setTimeout(() => {
      setBusy(false);
      onLogin(selectedRole);
    }, 400);
  };

  const rolesList = [
    "ER & IR - Business Owner",
    "RTOM / Regional Officer",
    "DGM - ER & IR",
    "GM / Chief Officer / COO",
    "Finance Officer",
    "Executive Payroll",
    "Non-Executive Payroll",
    "Facility Management",
    "System Administrator",
  ];

  return (
    <div className="grid min-h-dvh bg-gradient-to-br from-[#eef6ff] via-[#f4f9fd] to-[#f0fdf6] lg:grid-cols-[1.1fr_1fr]">
      {/* Left Column: Login Form Box */}
      <div className="mx-auto flex w-full max-w-xl flex-col justify-center px-6 py-10 sm:px-12">
        <div className="relative overflow-hidden rounded-3xl border border-line bg-white/90 p-8 shadow-2xl backdrop-blur-md sm:p-10">
          {/* SLT Mobitel Corporate Color Accent Bar */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#0066b3] via-[#073b70] to-[#00a94f]" />

          {/* Brand Header with Prominent Large Logo */}
          <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 border-b border-line pb-5">
            <img
              src={`${import.meta.env.BASE_URL}slt-logo.png`}
              alt="SLTMOBITEL"
              className="h-16 sm:h-20 w-auto max-w-[220px] shrink-0 object-contain drop-shadow-md"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
            <div className="grid leading-tight border-l-0 sm:border-l-2 border-[#0066b3]/25 sm:pl-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-extrabold text-[#0066b3] w-fit mb-1 border border-blue-100">
                <ShieldCheck size={13} /> Official Admin Portal
              </span>
              <strong className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#073b70]">Admin Portal Login</strong>
              <span className="text-xs font-bold text-muted mt-0.5">Quarters Management System</span>
            </div>
          </div>

          <div className="mb-5">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">Sign in to Admin Operations</h1>
            <p className="mt-1 text-xs sm:text-sm font-medium text-muted">Enter your executive credentials to access management controls & approvals.</p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 p-3 border border-red-200 text-xs font-bold text-red-800 flex items-center gap-2">
              <ShieldAlert size={16} className="shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-1.5">
              <Field
                label="Admin Service ID or Email"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. anusha.rodrigo@slt.lk or SLT-ADM-008"
                required
                disabled={busy}
              />
            </div>

            <div className="grid gap-1.5">
              <label className="font-bold text-xs">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${control} pr-12`}
                  placeholder="••••••••"
                  required
                  disabled={busy}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-muted hover:text-ink"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="grid gap-1.5">
              <label className="font-bold text-xs">Administrative Active Role</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className={`${control} font-bold text-brand bg-blue-50/50 border-blue-200`}
                disabled={busy}
              >
                {rolesList.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <label className="flex min-h-9 items-center gap-2 font-bold text-ink cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  disabled={busy}
                  className="size-4 accent-[#0066b3] rounded"
                />
                Remember admin session
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={busy}
              className="min-h-12 text-sm! font-extrabold bg-gradient-to-r from-[#073b70] to-[#0066b3] hover:from-[#052b54] hover:to-[#00508f] shadow-md transition-all mt-1"
            >
              {busy ? (
                <span className="flex items-center gap-2">
                  <RefreshCw size={18} className="animate-spin" /> Authenticating...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Sign in to Admin Portal <ArrowRight size={18} />
                </span>
              )}
            </Button>
          </form>
        </div>
      </div>

      {/* Right Column: Creative SLTMOBITEL Admin Hero Feature Column */}
      <div className="relative isolate hidden min-h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#062447] via-[#073b70] to-[#033a2a] p-12 text-white lg:flex">
        <img
          src="https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80"
          alt=""
          className="absolute inset-0 -z-20 size-full object-cover object-right opacity-30 mix-blend-overlay"
          onError={(e) => (e.currentTarget.hidden = true)}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#041a34] via-[#073b7070] to-transparent" />

        {/* Top Header Badge */}
        <div className="flex items-center justify-between z-10">
          <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-extrabold backdrop-blur-md">
            <span className="size-2 rounded-full bg-[#00a94f] animate-pulse" />
            SLTMOBITEL Enterprise Admin Operations
          </div>
          <span className="text-xs font-bold text-blue-200">v2.4 Production</span>
        </div>

        {/* Middle Headline & Feature Cards */}
        <div className="my-auto max-w-xl space-y-6 z-10">
          <div>
            <span className="mb-2 inline-block text-xs font-extrabold tracking-widest text-[#5ce09b] uppercase">
              SLT Quarters Management System
            </span>
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Enterprise Housing & Operations Control.
            </h2>
            <p className="mt-3 text-base font-medium text-blue-100/90 leading-relaxed">
              Centralized housing inventory management, multi-level mandatory chief approvals, regional RTOM logistics, and automated payroll deduction ledgers.
            </p>
          </div>

          {/* Highlights Pills */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <Building2 size={22} className="text-[#5ce09b] mb-1.5" />
              <strong className="block text-sm font-extrabold">Islandwide Quarters</strong>
              <span className="text-xs text-blue-200">All 12 Regional Exchanges</span>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <ShieldCheck size={22} className="text-[#5ce09b] mb-1.5" />
              <strong className="block text-sm font-extrabold">Chief Approvals</strong>
              <span className="text-xs text-blue-200">Mandatory Level 5 Workflow</span>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <Wallet size={22} className="text-[#5ce09b] mb-1.5" />
              <strong className="block text-sm font-extrabold">Payroll Integration</strong>
              <span className="text-xs text-blue-200">Automated 5%, 10%, 12% Rates</span>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="flex items-center justify-between border-t border-white/15 pt-4 text-xs font-medium text-blue-200 z-10">
          <span>Sri Lanka Telecom PLC (SLTMOBITEL)</span>
          <span>Central ER & IR Division</span>
        </div>
      </div>
    </div>
  );
}

// OFFICIAL SLTMOBITEL ADMINISTRATIVE PRINT REPORT MODAL
export function OfficialSltReportModal({
  quarters,
  workspace,
  onClose,
}: {
  quarters: Quarter[];
  workspace: Workspace;
  onClose: () => void;
}) {
  const { data, activeRole } = workspace;
  const totalUnits = quarters.reduce((s, q) => s + q.units, 0);
  const totalAvailable = quarters.reduce((s, q) => s + q.available, 0);
  const totalOccupied = quarters.reduce((s, q) => s + q.occupied, 0);
  const pendingApps = data.applications.filter((a) => a.status === "Under Review" || a.status === "Pending Approval");
  const reportRef = `SLT-QMS-REP-${localDate().replace(/-/g, "")}-01`;

  return (
    <Dialog title="SLTMOBITEL Official Administrative Print Report" onClose={onClose}>
      <div id="official-slt-print-document" className="space-y-6 font-sans text-xs text-slate-800 p-2">
        {/* Official SLT Corporate Letterhead Header */}
        <div className="border-b-2 border-[#073b70] pb-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={`${import.meta.env.BASE_URL}slt-logo.png`}
              alt="SLTMOBITEL"
              className="h-16 w-auto max-w-[200px] object-contain"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
            <div>
              <strong className="block text-base font-extrabold text-[#073b70]">SRI LANKA TELECOM PLC (SLTMOBITEL)</strong>
              <span className="block text-xs font-bold text-slate-700">Corporate Human Resources & Quarters Management Division</span>
              <span className="text-xs text-slate-500 font-medium">Lotus Road, Colombo 03, Sri Lanka · Tel: 011-2000000 · Web: www.slt.lk</span>
            </div>
          </div>
          <div className="text-right space-y-1">
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-blue-100 text-[#073b70] font-extrabold text-xs uppercase border border-blue-200">
              OFFICIAL ADMINISTRATIVE REPORT
            </span>
            <strong className="block text-xs font-extrabold text-[#073b70]">Ref: {reportRef}</strong>
            <span className="block text-xs text-slate-600 font-bold">Issued: {new Date().toLocaleString("en-GB")}</span>
          </div>
        </div>

        {/* Document Title Banner */}
        <div className="rounded-xl bg-[#073b70] p-4 text-white flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div>
            <h2 className="text-base font-extrabold uppercase tracking-wider text-white">OFFICIAL ACCOMMODATION & INVENTORY REPORT</h2>
            <p className="text-xs text-blue-100 font-medium">National Quarters Inventory, Occupancy Ratios & Approval Stage Monitoring Summary</p>
          </div>
          <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-500 text-white border border-white/30">
            CONFIDENTIAL - SLT INTERNAL USE ONLY
          </span>
        </div>

        {/* Executive Stats Summary Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Total SLT Quarters</span>
            <strong className="text-lg font-extrabold text-[#073b70]">{quarters.length} Properties</strong>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 space-y-0.5">
            <span className="text-xs font-bold text-blue-800 uppercase tracking-wider block">Total Allocatable Units</span>
            <strong className="text-lg font-extrabold text-blue-900">{totalUnits} Units</strong>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-0.5">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block">Available Vacant Units</span>
            <strong className="text-lg font-extrabold text-emerald-700">{totalAvailable} Units ({Math.round((totalAvailable / totalUnits) * 100)}%)</strong>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-0.5">
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block">Occupied Staff Units</span>
            <strong className="text-lg font-extrabold text-amber-900">{totalOccupied} Units ({Math.round((totalOccupied / totalUnits) * 100)}%)</strong>
          </div>
        </div>

        {/* Section 1: Quarters Properties Directory */}
        <div className="space-y-2">
          <strong className="block text-xs font-extrabold text-[#073b70] uppercase tracking-wider border-b border-line pb-1">
            1. Master Quarters Property Register
          </strong>
          <table className="w-full text-left text-xs border border-line">
            <thead className="bg-slate-100 text-[#073b70] font-extrabold border-b border-line">
              <tr>
                <th className="p-2 border-r border-line">Ref Code</th>
                <th className="p-2 border-r border-line">Property Name</th>
                <th className="p-2 border-r border-line">District</th>
                <th className="p-2 border-r border-line">Region</th>
                <th className="p-2 border-r border-line">Category</th>
                <th className="p-2 border-r border-line">Total</th>
                <th className="p-2 border-r border-line">Avail</th>
                <th className="p-2 border-r border-line">Occ</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {quarters.map((q) => (
                <tr key={q.id} className="border-b border-line hover:bg-slate-50">
                  <td className="p-2 font-bold text-brand border-r border-line">{q.reference}</td>
                  <td className="p-2 font-bold border-r border-line">{q.name}</td>
                  <td className="p-2 border-r border-line">{q.district}</td>
                  <td className="p-2 border-r border-line">{q.region}</td>
                  <td className="p-2 border-r border-line">{q.category}</td>
                  <td className="p-2 font-bold border-r border-line">{q.units}</td>
                  <td className="p-2 font-bold text-emerald-700 border-r border-line">{q.available}</td>
                  <td className="p-2 font-bold text-blue-900 border-r border-line">{q.occupied}</td>
                  <td className="p-2 font-bold">{q.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Section 2: Pending Approval Queue */}
        <div className="space-y-2 pt-2">
          <strong className="block text-xs font-extrabold text-[#073b70] uppercase tracking-wider border-b border-line pb-1">
            2. Pending Multi-Level Applications & Mandatory Chief Approval Queue
          </strong>
          <table className="w-full text-left text-xs border border-line">
            <thead className="bg-slate-100 text-[#073b70] font-extrabold border-b border-line">
              <tr>
                <th className="p-2 border-r border-line">App Ref</th>
                <th className="p-2 border-r border-line">Applicant Employee</th>
                <th className="p-2 border-r border-line">Service No</th>
                <th className="p-2 border-r border-line">Requested Category</th>
                <th className="p-2 border-r border-line">Current Stage / Hold Point</th>
                <th className="p-2 border-r border-line">Assigned Approver</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {pendingApps.map((a) => (
                <tr key={a.id} className="border-b border-line">
                  <td className="p-2 font-bold text-brand border-r border-line">{a.id}</td>
                  <td className="p-2 font-bold border-r border-line">{a.employee}</td>
                  <td className="p-2 border-r border-line">{a.employeeId}</td>
                  <td className="p-2 border-r border-line">{a.requestedCategory} ({a.requestedLocation})</td>
                  <td className="p-2 font-bold text-amber-900 border-r border-line">{a.currentStage || "Supervisor Review"}</td>
                  <td className="p-2 border-r border-line">{a.currentApprover || "Assigned Officer"}</td>
                  <td className="p-2 font-bold text-amber-700">{a.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Official Digital Authorization Stamp & Signatures */}
        <div className="p-4 rounded-xl border-2 border-[#073b70] bg-blue-50/40 flex flex-wrap items-center justify-between gap-4 mt-6">
          <div className="space-y-1">
            <strong className="block text-xs font-extrabold text-[#073b70]">SLTMOBITEL OFFICIAL DIGITAL AUTHORIZATION STAMP</strong>
            <span className="block text-xs font-bold text-slate-700">Authorized Officer: {activeRole} (Anusha Rodrigo)</span>
            <span className="block text-xs text-slate-500">Digital Authorization Hash: SHA256-8F9A2E1D0C4B-SLT-QMS-2025</span>
          </div>
          <div className="text-center p-2 bg-white rounded-lg border border-blue-200">
            <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="#073b70" strokeWidth="2" className="mx-auto">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span className="text-xs font-bold text-[#073b70] block mt-1">QR-AUTH-{reportRef.slice(-8)}</span>
          </div>
        </div>

        {/* Print Buttons (Hidden during actual print) */}
        <div className="flex justify-end gap-2 pt-4 border-t border-line no-print">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" className="printable-action" onClick={() => window.print()}>
            <FileText size={16} /> Print Official A4 PDF Document
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

// REGISTER PROPERTY WITH DEFAULT ROOM INVENTORY FIELDS
export function RegisterProperty({ quarters, workspace, onRegister, onBack }: { quarters: Quarter[]; workspace: Workspace; onRegister: (q: Quarter) => void; onBack: () => void }) {
  const { setMessage, addUnitsForProperty, activeRole } = workspace;
  const permissions = getRolePermissions(activeRole);

  const [name, setName] = useState("");
  const [district, setDistrict] = useState("Colombo");
  const [rtom, setRtom] = useState("Colombo HQ");
  const [region, setRegion] = useState("Western");
  const [category, setCategory] = useState<QuarterCategory>("Category B");
  const [unitsCount, setUnitsCount] = useState("8");
  const [address, setAddress] = useState("");
  const [propertyType, setPropertyType] = useState("Multi-Storey Quarters Complex");
  const [ownership] = useState<"SLT Owned">("SLT Owned");
  const [propertyCode, setPropertyCode] = useState("");
  const [handoverDate, setHandoverDate] = useState(localDate());
  const [condition, setCondition] = useState<"Good" | "Needs Maintenance" | "Under Renovation" | "Unfit for Occupation">("Good");
  const [landExtentPerches, setLandExtentPerches] = useState("45");
  const [gpsLat, setGpsLat] = useState("6.9271");
  const [gpsLng, setGpsLng] = useState("79.8612");
  const [contactOfficer, setContactOfficer] = useState("Anusha Rodrigo (071-2345678)");
  const [elecMeterNo, setElecMeterNo] = useState("ELEC-CMB-8921");
  const [waterMeterNo, setWaterMeterNo] = useState("WTR-CMB-4412");
  const [attachmentNames, setAttachmentNames] = useState<string[]>([]);

  const [facilities, setFacilities] = useState<Record<string, boolean>>({
    wifi: true,
    generator: true,
    security: true,
    parking: true,
    solarWater: false,
    garden: true,
  });

  const [invItemName, setInvItemName] = useState("Air Conditioner");
  const [invUnitQty, setInvUnitQty] = useState("1");
  const [inventoryList, setInventoryList] = useState<{ name: string; qty: string }[]>([
    { name: "Air Conditioner", qty: "1" },
    { name: "Single / Double Bed", qty: "2" },
    { name: "Ceiling Fan", qty: "3" },
    { name: "Water Heater", qty: "1" },
  ]);

  const districtRTOMMap: Record<string, { region: string; rtoms: string[] }> = {
    Colombo: { region: "Western", rtoms: ["Colombo HQ", "Nugegoda", "Rathmalana"] },
    Gampaha: { region: "Western", rtoms: ["Gampaha", "Negombo", "Ja-Ela"] },
    Kandy: { region: "Central", rtoms: ["Kandy", "Peradeniya", "Gampola"] },
    Galle: { region: "Southern", rtoms: ["Galle", "Matara", "Hambantota"] },
    Jaffna: { region: "Northern", rtoms: ["Jaffna", "Kilinochchi", "Vavuniya"] },
    Kurunegala: { region: "North Western", rtoms: ["Kurunegala", "Chilaw", "Kuliyapitiya"] },
    Batticaloa: { region: "Eastern", rtoms: ["Batticaloa", "Trincomalee", "Ampara"] },
    Anuradhapura: { region: "North Central", rtoms: ["Anuradhapura", "Polonnaruwa"] },
  };

  const handleAddInvItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invItemName.trim()) return;
    setInventoryList([...inventoryList, { name: invItemName, qty: invUnitQty }]);
    setInvItemName("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const refNo = propertyCode.trim() || `SLT-Q-${String(quarters.length + 1).padStart(3, "0")}`;
    const latNum = parseFloat(gpsLat) || 6.9271;
    const lngNum = parseFloat(gpsLng) || 79.8612;
    const invSummary = inventoryList.map((i) => `${i.name} (Qty: ${i.qty})`).join(", ");

    const newQ: Quarter = {
      id: Math.max(...quarters.map((q) => q.id), 0) + 1,
      name,
      reference: refNo,
      district,
      region,
      rtom,
      address: address || `${district}, ${region} Province`,
      units: Number(unitsCount) || 1,
      available: Number(unitsCount) || 1,
      occupied: 0,
      category,
      status: "Available",
      condition,
      verified: localDate(),
      verifiedBy: `Admin (${activeRole})`,
      verificationStatus: "Verified",
      lat: latNum,
      lng: lngNum,
      propertyType,
      ownership: "SLT Owned",
      floorAreaSqFt: 1250,
      constructionYear: 2021,
      notes: `Property Code: ${refNo} · Handover Date: ${handoverDate} · Land: ${landExtentPerches} Perches · Contact: ${contactOfficer} · Facilities: ${Object.keys(facilities).filter(k=>facilities[k]).join(", ")} · Attachments: ${attachmentNames.join(", ") || "None"}`,
    };

    onRegister(newQ);
    addUnitsForProperty(newQ, invSummary);
    setMessage(`Registered Property '${newQ.name}' (${refNo}) with Default Room Inventory: ${invSummary}`);
  };

  return (
    <div className={`${card} w-full max-w-[1500px] p-5 md:p-8 space-y-7 font-sans text-xs mx-auto shadow-xl border-blue-200`}>
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div>
          <span className="text-xs font-extrabold text-[#0066b3] uppercase tracking-wider block">SLTMOBITEL Master Asset Registry</span>
          <h3 className="text-2xl font-extrabold text-[#073b70]">Register SLT-Owned Quarters</h3>
          <p className="text-muted text-sm font-semibold mt-1">Create a verified property record with location, handover, building condition and inventory information.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic Property & Location Information */}
        <div className="space-y-3">
          <strong className="block text-xs font-extrabold text-[#073b70] uppercase tracking-wider">1. Basic Property & Regional Scope</strong>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Quarters Property Name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Kandy Central Executive Staff Quarters" />
            <Field label="Property Code / Asset Reference" value={propertyCode} onChange={(e) => setPropertyCode(e.target.value)} placeholder="Auto-generated if left blank" />
            <Field label="Full Physical Address" value={address} onChange={(e) => setAddress(e.target.value)} required placeholder="e.g. 45 Station Road, Kandy" />

            <div>
              <label className="font-bold block mb-1">Quarter Category</label>
              <CustomSelect value={category} onChange={(v) => setCategory(v as QuarterCategory)} options={["Category A", "Category B", "Category C", "Category D"]} placeholder="Category" allowClear={false} />
            </div>

            <Field label="Allocatable Units Count" type="number" min="1" max="100" value={unitsCount} onChange={(e) => setUnitsCount(e.target.value)} required />
            <Field label="Handover Date" type="date" value={handoverDate} onChange={(e) => setHandoverDate(e.target.value)} required />

            <div>
              <label className="font-bold block mb-1">District</label>
              <CustomSelect value={district} onChange={(d) => { setDistrict(d); if (districtRTOMMap[d]) { setRegion(districtRTOMMap[d].region); setRtom(districtRTOMMap[d].rtoms[0]); } }} options={Object.keys(districtRTOMMap)} placeholder="District" allowClear={false} />
            </div>

            <div>
              <label className="font-bold block mb-1">RTOM Office</label>
              <CustomSelect value={rtom} onChange={setRtom} options={districtRTOMMap[district]?.rtoms || ["Colombo HQ"]} placeholder="RTOM" allowClear={false} />
            </div>
          </div>
        </div>

        {/* GPS Coordinates & Technical Parameters */}
        <div className="space-y-3 pt-3 border-t border-line">
          <strong className="block text-xs font-extrabold text-[#073b70] uppercase tracking-wider">2. GPS Coordinates & Technical Specifications</strong>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="GPS Latitude" value={gpsLat} onChange={(e) => setGpsLat(e.target.value)} required placeholder="6.9271" />
            <Field label="GPS Longitude" value={gpsLng} onChange={(e) => setGpsLng(e.target.value)} required placeholder="79.8612" />
            <Field label="Land Extent (Perches)" type="number" value={landExtentPerches} onChange={(e) => setLandExtentPerches(e.target.value)} required />

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 flex items-center justify-between">
              <span className="font-bold text-emerald-900">Ownership Type</span><strong className="text-emerald-800">SLT Owned</strong>
            </div>
            <div>
              <label className="font-bold block mb-1">Structural Condition</label>
              <CustomSelect value={condition} onChange={(v) => setCondition(v as any)} options={["Good", "Needs Maintenance", "Under Renovation", "Unfit for Occupation"]} placeholder="Condition" allowClear={false} />
            </div>
            <Field label="Designated Contact Officer" value={contactOfficer} onChange={(e) => setContactOfficer(e.target.value)} required />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-1">
            <Field label="Electricity Meter Serial No." value={elecMeterNo} onChange={(e) => setElecMeterNo(e.target.value)} />
            <Field label="Water Supply Meter Serial No." value={waterMeterNo} onChange={(e) => setWaterMeterNo(e.target.value)} />
          </div>
        </div>

        <div className="space-y-2 pt-3 border-t border-line">
          <strong className="block text-xs font-extrabold text-[#073b70] uppercase tracking-wider">3. Supporting Documents</strong>
          <label className="block rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/50 p-4 text-center cursor-pointer hover:border-brand"><span className="block font-bold text-[#073b70]">Upload deed, handover report, inspection photos or asset documents</span><span className="block text-xs text-muted mt-1">PDF, JPG or PNG · Multiple files supported in this prototype</span><input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="mt-3 block w-full text-xs" onChange={(e) => setAttachmentNames(Array.from(e.target.files || []).map((file) => file.name))}/></label>
          {attachmentNames.length > 0 && <p className="text-xs text-emerald-800 font-bold">Selected: {attachmentNames.join(", ")}</p>}
        </div>

        {/* Facilities & Amenities */}
        <div className="space-y-2 pt-3 border-t border-line">
          <strong className="block text-xs font-extrabold text-[#073b70] uppercase tracking-wider">3. Facilities & Key Amenities</strong>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 bg-canvas p-3 rounded-2xl border border-line">
            {[
              { key: "wifi", label: "High-Speed Wi-Fi / Fiber" },
              { key: "generator", label: "Standby Power Generator" },
              { key: "security", label: "24/7 Security Patrol" },
              { key: "parking", label: "Covered Vehicle Parking" },
              { key: "solarWater", label: "Solar Hot Water System" },
              { key: "garden", label: "Landscaped Garden Space" },
            ].map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2 font-bold text-ink cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(facilities[key])}
                  onChange={(e) => setFacilities({ ...facilities, [key]: e.target.checked })}
                  className="size-4 accent-brand rounded"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Default Room Inventory Configurator */}
        <div className="rounded-2xl border border-line bg-blue-50/50 p-4 space-y-3">
          <strong className="block text-xs font-extrabold text-[#073b70] uppercase tracking-wider">4. Default Room Inventory & Unit Quantities</strong>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 items-end">
            <Field label="Inventory Item Name" value={invItemName} onChange={(e) => setInvItemName(e.target.value)} placeholder="e.g. Air Conditioner" />
            <Field label="Unit Quantity per Room" type="number" min="1" value={invUnitQty} onChange={(e) => setInvUnitQty(e.target.value)} />
            <Button type="button" variant="primary" className="text-xs!" onClick={handleAddInvItem}>
              <Plus size={15} /> Add Inventory Item
            </Button>
          </div>

          <div className="space-y-1.5 pt-2">
            <strong className="block text-xs text-muted font-bold">Items to be populated in created units:</strong>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {inventoryList.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-line text-xs font-bold text-ink">
                  <span>📦 {item.name}</span>
                  <div className="flex items-center gap-2">
                    <Badge tone="blue">{`Qty: ${item.qty}`}</Badge>
                    <button type="button" onClick={() => setInventoryList(inventoryList.filter((_, i) => i !== idx))} className="text-red-600 hover:text-red-800">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-line flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onBack}>Cancel</Button>
          <Button type="submit" variant="primary">
            <Plus size={16} /> Save Property & Default Room Inventory
          </Button>
        </div>
      </form>
    </div>
  );
}

export function ReportsCentre({ quarters, workspace }: { quarters: Quarter[]; workspace: Workspace }) {
  const [selectedReport, setSelectedReport] = useState("Executive Quarters Dashboard");
  const { data } = workspace;

  const reportList = [
    "Executive Quarters Dashboard",
    "District / Area Vacancy Report",
    "Occupied Quarters Register",
    "Application and Waiting List Report",
    "Agreement and Expiry Report",
    "Monthly Deduction Report",
  ];

  let columns: Column[] = [];
  let rows: Row[] = [];

  if (selectedReport === "Executive Quarters Dashboard") {
    columns = [
      ["reference", "Quarter Ref"],
      ["name", "Quarter Name"],
      ["district", "District"],
      ["category", "Category"],
      ["units", "Units"],
      ["available", "Available"],
      ["occupied", "Occupied"],
      ["status", "Status"],
    ];
    rows = quarters.map((q) => ({
      id: q.reference,
      reference: q.reference,
      name: q.name,
      district: q.district,
      category: q.category,
      units: String(q.units),
      available: String(q.available),
      occupied: String(q.occupied),
      status: q.status,
    }));
  } else {
    columns = [
      ["id", "Unit ID"],
      ["property", "Property Name"],
      ["category", "Category"],
      ["status", "Status"],
    ];
    rows = data.units;
  }

  return (
    <div className="space-y-5">
      <div className={`${card} p-5 bg-gradient-to-r from-blue-50 to-emerald-50 border-blue-200 flex flex-wrap justify-between items-center gap-3`}>
        <div>
          <h3 className="text-base font-extrabold text-[#073b70]">SLTMOBITEL Quarters Analytics & Reports</h3>
          <p className="text-xs text-muted font-bold mt-0.5">Generate official administrative reports with instant Excel and PDF download.</p>
        </div>
        <ExportControls title={selectedReport} columns={columns} rows={rows} />
      </div>

      <Table columns={columns} rows={rows} />
    </div>
  );
}

// WORKSPACE PAGE HANDLER FOR ALL SUBPAGES
function SystemConfiguration({ workspace }: { workspace: Workspace }) {
  const { settings, setSettings, setMessage } = workspace;
  const [draft, setDraft] = useState(settings);
  const fields = [
    ["organisation", "Organisation"],
    ["currency", "Currency"],
    ["timezone", "Time zone"],
    ["cycle", "Default inspection cycle (days)"],
    ["reminder", "Reminder lead time (days)"],
  ];

  return (
    <form className={`${card} grid gap-4 p-5`} onSubmit={(event) => {
      event.preventDefault();
      setSettings(draft);
      setMessage("System configuration saved for this preview session.");
    }}>
      <p className="text-sm text-muted">Manage portal defaults for this preview session.</p>
      <div className="grid gap-4 @min-[540px]/portal:grid-cols-2">
        {fields.map(([key, label]) => (
          <Field key={key} label={label} required value={draft[key]} type={key === "cycle" || key === "reminder" ? "number" : "text"} min={key === "cycle" ? 1 : 0} onChange={(event) => setDraft({ ...draft, [key]: event.target.value })} />
        ))}
      </div>
      <Button type="submit" variant="primary" className="justify-self-start"><Check size={16} /> Save settings</Button>
    </form>
  );
}

export function InteractiveQuarterFlipCard({ quarter, onViewDetails }: { quarter: Quarter; onViewDetails: (q: Quarter) => void }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      className="perspective-1000 w-full min-h-[235px] cursor-pointer group select-none"
      onClick={() => setFlipped(!flipped)}
    >
      <div
        className={`relative w-full h-full transition-transform duration-700 transform-style-3d ${
          flipped ? "rotate-y-180" : ""
        }`}
      >
        {/* FRONT FACE */}
        <div className="absolute inset-0 backface-hidden rounded-2xl border border-line bg-white p-5 shadow-sm space-y-3 flex flex-col justify-between hover:border-brand transition-colors">
          <div>
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-extrabold text-muted block uppercase tracking-wider">{quarter.reference}</span>
                <strong className="text-sm font-extrabold text-[#073b70]">{quarter.name}</strong>
              </div>
              <Badge tone={quarter.status === "Available" ? "green" : "blue"}>{quarter.status}</Badge>
            </div>
            <p className="text-xs text-muted font-medium mt-1">{quarter.address}</p>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-line">
            <div className="bg-blue-50 p-2 rounded-xl">
              <span className="text-muted block text-xs font-bold">Total</span>
              <strong className="text-brand font-extrabold text-sm">{quarter.units}</strong>
            </div>
            <div className="bg-emerald-50 p-2 rounded-xl">
              <span className="text-muted block text-xs font-bold">Available</span>
              <strong className="text-emerald-800 font-extrabold text-sm">{quarter.available}</strong>
            </div>
            <div className="bg-slate-100 p-2 rounded-xl">
              <span className="text-muted block text-xs font-bold">Occupied</span>
              <strong className="text-slate-800 font-extrabold text-sm">{quarter.occupied}</strong>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-line text-xs font-bold text-brand">
            <span className="text-xs text-muted">Category: {quarter.category}</span>
            <span className="inline-flex items-center gap-1 text-xs bg-blue-50 px-2.5 py-1 rounded-lg hover:bg-blue-100 transition-colors">
              🔄 3D Flip Summary
            </span>
          </div>
        </div>

        {/* BACK FACE */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border-2 border-[#073b70] bg-gradient-to-br from-[#072d55] to-[#074b78] p-5 text-white shadow-xl space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start border-b border-white/20 pb-2">
              <div>
                <span className="text-xs font-extrabold text-[#5ce09b] uppercase tracking-wider block">SLT Asset Technical Details</span>
                <strong className="text-sm font-extrabold text-white truncate max-w-[160px] block">{quarter.name}</strong>
              </div>
              <span className="text-xs font-bold bg-white/10 px-2 py-0.5 rounded-md border border-white/20">{quarter.reference}</span>
            </div>

            <div className="space-y-1.5 pt-2 text-xs">
              <div className="flex justify-between"><span className="text-blue-200">Condition:</span><strong className="text-emerald-300">{quarter.condition || "Good"}</strong></div>
              <div className="flex justify-between"><span className="text-blue-200">Ownership:</span><strong className="text-white">{quarter.ownership || "SLT Owned"}</strong></div>
              <div className="flex justify-between"><span className="text-blue-200">Verified By:</span><strong className="text-white">{quarter.verifiedBy || "RTOM Officer"}</strong></div>
              <div className="flex justify-between"><span className="text-blue-200">Floor Area:</span><strong className="text-amber-300">{quarter.floorAreaSqFt || 1250} sq ft</strong></div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-2 border-t border-white/20">
            <Button
              variant="secondary"
              className="text-xs! py-1! px-2.5! bg-white/20 text-white border-white/30 hover:bg-white/30"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(quarter);
              }}
            >
              <Eye size={13} /> Full Record
            </Button>
            <span className="text-xs text-blue-200 font-bold">↩️ Flip Back</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminProfileView({ activeRole, setMessage }: { activeRole: string; setMessage: (m: string) => void }) {
  const [profile, setProfile] = useState({
    "Full Name": "Anusha Rodrigo",
    "Employee ID": "SLT-ADM-008",
    "Service Number": "SLT-ADM-008",
    "NIC Number": "198574102930",
    "Date of Birth": "1985-08-22",
    Gender: "Female",
    "Email Address": "anusha.rodrigo@slt.lk",
    "Contact Number": "071 498 2010",
    "Office Extension": "Ext: 4820 (011-2004820)",
    "Residential Address": "45 Park Road, Colombo 05",
    Department: "Human Resources & Employee Relations (ER & IR)",
    Designation: "Senior Manager - ER & IR Division",
    "Employee Grade": "Executive Grade 1 (E1)",
    "Employment Type": "Permanent / Confirmed",
    "Date of Joining": "2010-03-15",
    "Regional Office": "Colombo Regional Office (HQ)",
    "Workplace Location": "Colombo Head Office (Lotus Road)",
    "Assigned System Role": activeRole,
    "Approval Jurisdiction": "All 25 Districts (Islandwide Scope)",
    "Approval SLA Target": "24 - 48 Hours",
    "Security Clearance": "Tier-1 Executive Administrative Access",
    "Emergency Contact Person": "Kapila Rodrigo (Spouse)",
    "Emergency Contact Number": "077 392 1040",
  });

  const [draft, setDraft] = useState(profile);
  const [edit, setEdit] = useState(false);
  const [avatar, setAvatar] = useState<string>("");

  const progress = Math.round(
    (Object.values(profile).filter((v) => v && v !== "Not provided").length / Object.keys(profile).length) * 100
  );

  const groups: [string, string[]][] = [
    [
      "Personal & Employee Identification",
      ["Full Name", "Employee ID", "NIC Number", "Date of Birth", "Gender", "Emergency Contact Person", "Emergency Contact Number"],
    ],
    [
      "Employment & Workstation Information",
      ["Department", "Designation", "Employee Grade", "Employment Type", "Date of Joining", "Regional Office", "Workplace Location"],
    ],
    [
      "Administrative Privileges & System Scope",
      ["Assigned System Role", "Approval Jurisdiction", "Approval SLA Target", "Security Clearance"],
    ],
    [
      "Contact & Official Communication Details",
      ["Email Address", "Contact Number", "Office Extension", "Residential Address"],
    ],
  ];

  const editable = ["Email Address", "Contact Number", "Office Extension", "Residential Address", "Emergency Contact Person", "Emergency Contact Number"];

  return (
    <div className="space-y-6 font-sans">
      <Heading
        title="My Profile"
        description="View and manage administrator profile, contact details and system authorization scope"
        action={
          <div className="flex flex-wrap gap-2">
            {!edit && (
              <Button
                variant="primary"
                onClick={() => {
                  setDraft(profile);
                  setEdit(true);
                }}
              >
                <UserRound size={16} /> Edit Contact Details
              </Button>
            )}
          </div>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[300px_1fr]">
        {/* Left Sidebar Profile Card */}
        <div className={`${card} p-6 relative overflow-hidden space-y-4 text-center`}>
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#073b70] via-[#0066b3] to-[#00a94f]" />

          <div className="pt-2">
            <div className="relative inline-block mb-3">
              <span className="grid size-24 place-items-center overflow-hidden rounded-full border-4 border-white bg-blue-100 text-2xl font-black text-[#073b70] shadow-md ring-4 ring-blue-100/70">
                {avatar ? (
                  <img src={avatar} alt="Profile photo" className="size-full object-cover" />
                ) : (
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80"
                    alt="Anusha Rodrigo"
                    className="size-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                )}
                {!avatar && "AR"}
              </span>
              <span className="absolute bottom-1 right-1 size-4 rounded-full bg-emerald-500 border-2 border-white ring-2 ring-emerald-100" title="Active Admin Session" />
            </div>

            <strong className="block text-lg font-black text-[#073b70] leading-tight">{profile["Full Name"]}</strong>
            <span className="block text-xs font-semibold text-muted mt-0.5">{profile.Designation}</span>

            <div className="mt-3 flex items-center justify-center gap-1.5 flex-wrap">
              <span className="font-mono text-[11px] font-black text-brand bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-200">
                {profile["Employee ID"]}
              </span>
              <Badge tone="green">Active Admin Session</Badge>
            </div>
          </div>

          <div className="border-t border-line pt-3 space-y-2 text-xs text-left">
            <div className="flex justify-between items-center">
              <span className="text-muted font-semibold">Department</span>
              <strong className="text-ink font-bold">{profile.Department.split("(")[0]}</strong>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted font-semibold">System Role</span>
              <strong className="text-brand font-bold">{activeRole}</strong>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted font-semibold">Workstation</span>
              <strong className="text-ink font-bold">{profile["Workplace Location"].split("(")[0]}</strong>
            </div>
          </div>

          {/* Profile Completion Bar */}
          <div className="border-t border-line pt-3 text-left">
            <div className="mb-1.5 flex justify-between items-center text-xs">
              <strong className="text-slate-700 font-extrabold">Profile Completion</strong>
              <strong className="text-emerald-700 font-black">{progress}%</strong>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 p-0.5 border border-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0066b3] via-[#073b70] to-[#00a94f] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Avatar Upload in Edit Mode */}
          {edit && (
            <div className="pt-3 border-t border-line text-left space-y-2">
              <label className="block text-xs font-bold text-ink">
                Change Profile Photo
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  className={`${control} mt-1 text-xs!`}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setAvatar(URL.createObjectURL(file));
                      setMessage("Profile photo updated for this session.");
                    }
                  }}
                />
              </label>
              {avatar && (
                <Button
                  className="w-full text-xs!"
                  variant="secondary"
                  onClick={() => {
                    setAvatar("");
                    setMessage("Profile photo reset to default.");
                  }}
                >
                  Reset Photo
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Right Columns Grid of Panels */}
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const next = { ...profile };
            for (const k of editable) {
              next[k as keyof typeof profile] = draft[k as keyof typeof profile].trim();
            }
            setProfile(next);
            setEdit(false);
            setMessage("Administrator profile details updated successfully.");
          }}
        >
          {groups.map(([title, keys]) => (
            <Panel key={title} title={title}>
              {edit ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {keys.map((k) =>
                    editable.includes(k) ? (
                      <Field
                        key={k}
                        label={k}
                        value={draft[k as keyof typeof profile] || ""}
                        required={k === "Email Address" || k === "Contact Number"}
                        type={k === "Email Address" ? "email" : k.includes("Number") || k.includes("Extension") ? "tel" : "text"}
                        onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
                      />
                    ) : (
                      <Facts key={k} items={[[k, profile[k as keyof typeof profile]]]} />
                    )
                  )}
                </div>
              ) : (
                <Facts items={keys.map((k) => [k, profile[k as keyof typeof profile]])} />
              )}
            </Panel>
          ))}

          {edit && (
            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-line">
              <Button type="button" variant="secondary" onClick={() => setEdit(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                <Check size={16} /> Save Changes
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export function WorkspacePage({ page, quarters, workspace, navigate, selectedUnit }: { page: string; quarters: Quarter[]; workspace: Workspace; navigate: (page: string, unitId?: string) => void; selectedUnit?: string }) {
  const { data, changeRecord, activeRole } = workspace;
  const [query, setQuery] = useState(selectedUnit ?? "");
  const [detailModal, setDetailModal] = useState<Row | null>(null);
  const [editModal, setEditModal] = useState<Row | null>(null);
  const [addModal, setAddModal] = useState(false);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [selectedInventoryUnit, setSelectedInventoryUnit] = useState<Row | null>(null);
  const [selectedApp, setSelectedApp] = useState<Row | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  const permissions = getRolePermissions(activeRole);
  const pLower = (page || "").toLowerCase().trim();

  if (pLower === "my profile" || page === "My Profile") {
    return <AdminProfileView activeRole={activeRole} setMessage={workspace.setMessage} />;
  }

  if (pLower.includes("building")) {
    return <BuildingManagementSection quarters={quarters} workspace={workspace} />;
  }

  if (pLower.includes("floor management")) {
    return <FloorManagementSection quarters={quarters} workspace={workspace} />;
  }

  if (pLower.includes("approval") && !pLower.includes("level") && !pLower.includes("chief")) {
    return <ApprovalsHubSection workspace={workspace} />;
  }

  if (page === "System Configuration") {
    return <SystemConfiguration workspace={workspace} />;
  }

  if (pLower.includes("rtom email") || page === "RTOM Email Logistics" || page === "Email Templates" || page === "Email Delivery History" || page === "Email Templates & History") {
    return <RtomEmailManagementSection workspace={workspace} />;
  }

  if (pLower.includes("access control") || page === "Role Management" || page === "Permission Management") {
    return <PermissionManagementSection workspace={workspace} />;
  }

  if (page === "Chief Approval Monitoring") {
    const chiefApps = data.applications.filter((a) => (a.currentStage || "").includes("Chief") || (a.status === "Pending Approval"));
    return (
      <div className="space-y-5 font-sans">
        <div className={`${card} p-5 bg-gradient-to-r from-red-950 via-[#072d55] to-slate-900 text-white flex justify-between items-center shadow-lg`}>
          <div>
            <h3 className="text-base font-extrabold">Chief Approval Monitoring Module</h3>
            <p className="text-xs text-red-200 mt-0.5">Dedicated tracking for mandatory Level 5 Chief Officer approvals. Cannot be bypassed.</p>
          </div>
          <Badge tone="red">{`${chiefApps.length} Mandatory Chief Approvals`}</Badge>
        </div>
        <Table
          columns={[
            ["id", "App Ref"],
            ["employee", "Applicant Employee"],
            ["employeeId", "Service No"],
            ["requestedCategory", "Category"],
            ["requestedLocation", "Location"],
            ["currentStage", "Current Stage"],
            ["status", "Status"],
          ]}
          rows={chiefApps}
          actions={(row) => (
            <Button variant="secondary" className="min-h-8! px-2! py-1! rounded-lg!" title="Review & Action" onClick={() => setSelectedApp(row)}>
              <Eye size={15} />
            </Button>
          )}
        />
        {selectedApp && (
          <ApprovalWorkflowModal
            app={selectedApp}
            activeRole={activeRole}
            onClose={() => setSelectedApp(null)}
            onAction={(updatedApp, actionMsg) => {
              changeRecord("applications", updatedApp, actionMsg);
              setSelectedApp(null);
            }}
          />
        )}
      </div>
    );
  }

  if (page === "GM / Workflow Manager Config") {
    const managers: Row[] = [
      { id: "WFM-01", stageLevel: "Level 4 - Workflow Manager", name: "Dilhan Wijesinghe", role: "Workflow Manager", email: "dilhan.w@slt.lk", region: "Western Region", scope: "Grade A/B Approval Authority", backupContact: "S. K. Perera", SLA: "96 hours", activeStatus: "Active", status: "Active" },
      { id: "WFM-02", stageLevel: "Level 3 - RTOM / GM Review", name: "S. K. Perera", role: "GM - Regional Operations", email: "sk.perera@slt.lk", region: "Central Region", scope: "Regional Exceptions", backupContact: "Kasun Jayasinghe", SLA: "72 hours", activeStatus: "Active", status: "Active" },
      { id: "WFM-03", stageLevel: "Level 5 - Chief Officer", name: "Anusha Rodrigo", role: "Chief Officer / COO", email: "anusha.rodrigo@slt.lk", region: "All Regions", scope: "Mandatory Chief Approval", backupContact: "DGM ER & IR", SLA: "120 hours", activeStatus: "Active", status: "Active" },
    ];
    return (
      <div className="space-y-5 font-sans">
        <div className={`${card} p-5 bg-gradient-to-r from-[#072d55] to-[#07528e] text-white flex justify-between items-center`}>
          <div>
            <h3 className="text-base font-extrabold">GM & Workflow Manager Configuration Directory</h3>
            <p className="text-xs text-blue-100 mt-0.5">Categorize delegated approvers by workflow level, jurisdiction region & backup contacts.</p>
          </div>
        </div>
        <Table
          columns={[
            ["id", "Config Ref"],
            ["stageLevel", "Workflow Stage Level"],
            ["name", "Approver Name"],
            ["role", "Assigned Role"],
            ["email", "Email Address"],
            ["region", "Jurisdiction Region"],
            ["scope", "Delegated Scope"],
            ["backupContact", "Backup Approver"],
            ["SLA", "SLA Target"],
            ["activeStatus", "Active Status"],
            ["status", "Status"],
          ]}
          rows={managers}
        />
      </div>
    );
  }

  if (page === "Allocation Priority Configuration") {
    return <AllocationPriorityConfigSection workspace={workspace} />;
  }

  if (page === "Approval Level Configuration") {
    const levels: Row[] = [
      { id: "LVL-01", levelNumber: "Level 1", levelName: "Application Submission", assignedRole: "Applicant Employee", SLAHours: "On submission", mandatory: "System", status: "Active" },
      { id: "LVL-02", levelNumber: "Level 2", levelName: "Supervisor Recommendation", assignedRole: "Immediate Supervisor", SLAHours: "48 Hours", mandatory: "Yes", status: "Active" },
      { id: "LVL-03", levelNumber: "Level 3", levelName: "RTOM Inventory Review", assignedRole: "RTOM / Regional Officer", SLAHours: "72 Hours", mandatory: "Yes", status: "Active" },
      { id: "LVL-04", levelNumber: "Level 4", levelName: "GM / Workflow Manager Review", assignedRole: "GM / Workflow Manager", SLAHours: "96 Hours", mandatory: "Yes", status: "Active" },
      { id: "LVL-05", levelNumber: "Level 5", levelName: "Mandatory Chief Approval", assignedRole: "Chief Officer / COO", SLAHours: "120 Hours", mandatory: "Yes (Mandatory)", status: "Active" },
      { id: "LVL-06", levelNumber: "Level 6", levelName: "Final Decision & Offer", assignedRole: "ER & IR Owner", SLAHours: "144 Hours", mandatory: "Yes", status: "Active" },
    ];
    return (
      <div className="space-y-5 font-sans">
        <div className={`${card} p-5 bg-gradient-to-r from-blue-900 to-slate-900 text-white flex justify-between items-center`}>
          <div>
            <h3 className="text-base font-extrabold">Approval Level & Sequence Configuration</h3>
            <p className="text-xs text-blue-100 mt-0.5">Configure the six-stage approval sequence, assigned approver roles, SLA targets and mandatory stages.</p>
          </div>
        </div>
        <Table
          columns={[
            ["levelNumber", "Level #"],
            ["levelName", "Stage Name"],
            ["assignedRole", "Assigned Approver Role"],
            ["SLAHours", "Target SLA"],
            ["mandatory", "Mandatory Stage"],
            ["status", "Status"],
          ]}
          rows={levels}
        />
      </div>
    );
  }

  if (page === "Rental Category Management") {
    return <RentalCategoryManagementSection workspace={workspace} />;
  }

  if (page === "Rental Percentage Configuration") {
    const percentageRules: Row[] = [
      { id: "RULE-01", code: "RC-NONPOP", category: "Non-popular Area Residence", ratePct: "5%", effectiveDate: localDate(-180), approvedBy: "ER & IR Owner", version: "v2.1", status: "Active" },
      { id: "RULE-02", code: "RC-NORMAL", category: "Normal Residence", ratePct: "10%", effectiveDate: localDate(-360), approvedBy: "ER & IR Owner", version: "v1.0", status: "Active" },
      { id: "RULE-03", code: "RC-HWIFE", category: "Husband & Wife Joint Rate", ratePct: "12%", effectiveDate: localDate(-90), approvedBy: "Board Decision", version: "v3.0", status: "Active" },
    ];
    return (
      <div className="space-y-5 font-sans">
        <div className={`${card} p-5 bg-gradient-to-r from-emerald-900 to-teal-900 text-white flex justify-between items-center`}>
          <div>
            <h3 className="text-base font-extrabold">Rental Percentage Configuration Rules</h3>
            <p className="text-xs text-emerald-100 mt-0.5">Technical rule configuration for Non-popular (5%), Normal (10%), and Husband & Wife (12%) deduction rates.</p>
          </div>
        </div>
        <Table
          columns={[
            ["code", "Rule Code"],
            ["category", "Rental Category"],
            ["ratePct", "Percentage Rate"],
            ["effectiveDate", "Effective Date"],
            ["approvedBy", "Approved By"],
            ["version", "Rule Version"],
            ["status", "Status"],
          ]}
          rows={percentageRules}
        />
      </div>
    );
  }

  if (page === "Analytics & Reports" || page === "Analytics") {
    return <ReportsCentre quarters={quarters} workspace={workspace} />;
  }

  if (page === "Property Register") {
    return (
      <div className="space-y-4 font-sans">
        {/* Toolbar with search, view toggle and export controls */}
        <div className="sticky top-[72px] z-20 card p-4 flex flex-wrap items-center justify-between gap-3 bg-white/95 backdrop-blur-md shadow-sm">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <div className="relative w-60 max-w-full">
              <Search size={16} className="pointer-events-none absolute top-3 left-3 text-muted" />
              <input
                value={query}
                aria-label="Search properties"
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search properties..."
                className={`${control} pl-9 py-1.5`}
              />
            </div>
            <div className="flex rounded-xl border border-line p-1 bg-canvas">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all ${viewMode === "table" ? "bg-white text-brand shadow-sm" : "text-muted hover:text-ink"}`}
              >
                Table View
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all ${viewMode === "grid" ? "bg-white text-brand shadow-sm" : "text-muted hover:text-ink"}`}
              >
                Visual Grid
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ExportControls title="Property Register" columns={[["reference", "Ref"], ["name", "Name"], ["district", "District"], ["category", "Category"], ["units", "Units"], ["available", "Available"]]} rows={quarters as any}>
              <Button variant="primary" className="text-xs!" onClick={() => navigate("Register Property")}>
                <Plus size={15} /> Add / Register Property
              </Button>
            </ExportControls>
          </div>
        </div>

        {viewMode === "table" ? (
          <Table
            columns={[
              ["reference", "Quarter Ref"],
              ["name", "Property Name"],
              ["district", "District"],
              ["region", "Region"],
              ["rtom", "RTOM Office"],
              ["category", "Category"],
              ["units", "Units"],
              ["available", "Available"],
              ["occupied", "Occupied"],
              ["unitRegister", "Registered Unit IDs / Status"],
              ["ownership", "Ownership"],
              ["condition", "Condition"],
              ["verified", "Last Verified"],
              ["status", "Status"],
            ]}
            rows={quarters.map((q) => ({
              id: q.reference,
              reference: q.reference,
              name: q.name,
              district: q.district,
              region: q.region,
              rtom: q.rtom,
              category: q.category,
              units: String(q.units),
              available: String(q.available),
              occupied: String(q.occupied),
              unitRegister: (data.units || []).filter((u) => u.propertyId === q.reference || u.property === q.name).map((u) => `${u.id} (${u.status})`).join(", ") || "No unit records linked",
              ownership: q.ownership || "SLT Owned",
              condition: q.condition || "Not recorded",
              verified: q.verified,
              status: q.status,
            }))}
            actions={(row) => (
              <div className="flex justify-end gap-1.5">
                <Button variant="secondary" className="min-h-8! px-2! py-1! rounded-lg!" title="View Details" onClick={() => setDetailModal(row)}>
                  <Eye size={15} />
                </Button>
              </div>
            )}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quarters.map((q) => (
              <InteractiveQuarterFlipCard key={q.id} quarter={q} onViewDetails={(selected) => setDetailModal(selected as any)} />
            ))}
          </div>
        )}

        {detailModal && (
          <Dialog title={`Property Details: ${detailModal.reference || detailModal.id}`} onClose={() => setDetailModal(null)}>
            <div className="space-y-4 text-xs font-sans">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#072d55] to-[#07528e] text-white flex justify-between items-center shadow-md">
                <div>
                  <strong className="block text-sm font-extrabold text-white">{detailModal.name}</strong>
                  <span className="text-blue-100 text-xs">Reference: {detailModal.reference} · Region: {detailModal.region}</span>
                </div>
                <Badge tone="green">{detailModal.status || "Active"}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(detailModal).map(([k, v]) => (
                  <div key={k} className="p-3 bg-canvas rounded-xl border border-line space-y-0.5">
                    <span className="text-xs text-muted font-extrabold uppercase tracking-wider block">{k}</span>
                    <strong className="text-ink text-xs font-bold block break-all">{v || "—"}</strong>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-line">
                <Button variant="secondary" onClick={() => setDetailModal(null)}>Close Window</Button>
              </div>
            </div>
          </Dialog>
        )}
      </div>
    );
  }

  let source: Dataset = "units";
  let columns: Column[] = [
    ["id", "ID"],
    ["property", "Property"],
    ["status", "Status"],
  ];

  if (pLower.includes("naming")) {
    source = "units";
    columns = [
      ["id", "Unit Code / Ref"],
      ["property", "Parent Property"],
      ["floor", "Floor Wing"],
      ["category", "Category"],
      ["type", "Unit Type"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("unit") || pLower.includes("quarter") || pLower.includes("availability")) {
    source = "units";
    columns = [
      ["id", "Unit ID"],
      ["property", "Quarter Property"],
      ["category", "Category"],
      ["floor", "Floor"],
      ["type", "Unit Type"],
      ["status", "Status"],
      ["condition", "Condition"],
    ];
  } else if (pLower.includes("categor")) {
    source = "categories";
    columns = [
      ["code", "Category Code"],
      ["name", "Category Name"],
      ["floorAreaRange", "Floor Area Range"],
      ["eligibilityGrade", "Eligible Staff Grade"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("employee") || pLower.includes("accommodation record") || pLower.includes("staff")) {
    source = "employees";
    columns = [
      ["id", "Service No"],
      ["name", "Employee Name"],
      ["designation", "Designation"],
      ["department", "Department"],
      ["region", "Region"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("application") || pLower.includes("eligibility") || pLower.includes("priority score")) {
    source = "applications";
    columns = [
      ["id", "App Ref"],
      ["employee", "Applicant"],
      ["requestedCategory", "Category"],
      ["requestedLocation", "Location"],
      ["priorityScore", "Priority Score"],
      ["currentStage", "Stage"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("wait")) {
    source = "waitingList";
    columns = [
      ["id", "Queue Ref"],
      ["employee", "Employee"],
      ["requestedDistrict", "District"],
      ["requestedCategory", "Category"],
      ["priorityPoints", "Priority Points"],
      ["waitingDurationDays", "Waiting Days"],
      ["currentPosition", "Position"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("allocat") || pLower.includes("reserv") || pLower.includes("occupan") || pLower.includes("offer")) {
    source = "allocations";
    columns = [
      ["id", "Allocation ID"],
      ["employee", "Employee"],
      ["property", "Property"],
      ["unit", "Unit ID"],
      ["date", "Allocation Date"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("emerg")) {
    source = "emergencyAllocations";
    columns = [
      ["id", "Emergency ID"],
      ["eventTitle", "Emergency Event Title"],
      ["location", "Location"],
      ["affectedCrew", "Crew / Team"],
      ["unitsAssigned", "Units Assigned"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("agreement")) {
    source = "agreements";
    columns = [
      ["id", "Agreement Ref"],
      ["employee", "Employee"],
      ["property", "Property"],
      ["unit", "Unit ID"],
      ["date", "Start Date"],
      ["end", "End Date"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("handover") || pLower.includes("inspect")) {
    source = "handovers";
    columns = [
      ["id", "Handover Ref"],
      ["employee", "Employee"],
      ["quarter", "Quarter Property"],
      ["unit", "Unit ID"],
      ["vacationNoticeDate", "Notice Date"],
      ["inspectionOfficer", "Inspection Officer"],
      ["status", "Handover Status"],
    ];
  } else if (pLower.includes("transfer") || pLower.includes("hr event")) {
    source = "hrEvents";
    columns = [
      ["id", "Event Ref"],
      ["employee", "Employee"],
      ["eventType", "Event Type"],
      ["previousWorkstation", "Previous Location"],
      ["newWorkstation", "New Workstation"],
      ["taskStatus", "Status"],
    ];
  } else if (pLower.includes("maint")) {
    source = "maintenance";
    columns = [
      ["id", "Work Order Ref"],
      ["property", "Property"],
      ["unit", "Unit ID"],
      ["issue", "Reported Issue"],
      ["priority", "Priority"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("kanban")) {
    source = "kanbanTickets";
    columns = [
      ["id", "Ticket Ref"],
      ["property", "Property"],
      ["unit", "Unit ID"],
      ["issue", "Issue Description"],
      ["priority", "Priority"],
      ["kanbanStage", "Kanban Stage"],
    ];
  } else if (pLower.includes("renovat") || pLower.includes("expense recovery")) {
    source = "renovations";
    columns = [
      ["id", "BOQ Ref"],
      ["quarter", "Quarter Property"],
      ["unit", "Unit ID"],
      ["requestType", "Renovation Type"],
      ["estimatedCostLKR", "Est. Cost (LKR)"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("calc")) {
    source = "rentalCalculations";
    columns = [
      ["id", "Preview Ref"],
      ["employee", "Employee"],
      ["grade", "Grade"],
      ["grossSalary", "Calculation Base LKR"],
      ["approvedRatePct", "Rate %"],
      ["calculatedRentLKR", "Deducted Rent LKR"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("deduct")) {
    source = "deductionLedger";
    columns = [
      ["id", "Transaction Ref"],
      ["employee", "Employee"],
      ["payrollGroup", "Payroll Group"],
      ["period", "Period"],
      ["expectedDeduction", "Expected LKR"],
      ["postedDeduction", "Posted LKR"],
      ["variance", "Variance LKR"],
      ["postingStatus", "Posting Status"],
    ];
  } else if (page === "Executive Payroll" || page === "Non-Executive Payroll") {
    source = "deductionLedger";
    columns = [
      ["id", "Transaction Ref"],
      ["employee", "Employee"],
      ["period", "Payroll Period"],
      ["expectedDeduction", "Expected Rent LKR"],
      ["postedDeduction", "Posted Rent LKR"],
      ["obReference", "OB Reference"],
      ["postingStatus", "Posting Status"],
    ];
  } else if (pLower.includes("reconcil")) {
    source = "payrollReconciliation";
    columns = [
      ["period", "Period"],
      ["payrollGroup", "Payroll Group"],
      ["totalExpectedLKR", "Total Expected LKR"],
      ["totalPostedLKR", "Total Posted LKR"],
      ["varianceLKR", "Variance LKR"],
      ["responsibleOfficer", "Accountant"],
      ["status", "Reconciliation Status"],
    ];
  } else if (pLower.includes("audit")) {
    source = "audit";
    columns = [
      ["id", "Log Ref"],
      ["user", "User Name"],
      ["role", "Role"],
      ["actionType", "Action Type"],
      ["action", "Action Summary"],
      ["module", "Module / Entity"],
      ["details", "Before / After Summary"],
      ["browser", "Device / Browser"],
      ["ip", "IP Address"],
      ["location", "Location"],
      ["date", "Date"],
      ["time", "Time (SLST)"],
    ];
  } else if (page === "Inventory Verification") {
    source = "units";
    columns = [
      ["id", "Unit ID"],
      ["property", "Quarter Property"],
      ["region", "Region"],
      ["rtom", "RTOM Office"],
      ["condition", "Condition"],
      ["lastVerified", "Last Verified"],
      ["status", "Unit Status"],
    ];
  } else if (pLower.includes("region")) {
    source = "regions";
    columns = [
      ["id", "Region ID"],
      ["name", "Region Name"],
      ["rtomList", "RTOM List"],
      ["office", "Regional HQ Office"],
      ["cycle", "Inspection Cycle (Days)"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("user")) {
    source = "users";
    columns = [
      ["id", "User ID"],
      ["name", "Name"],
      ["email", "Email"],
      ["role", "Assigned Role"],
      ["region", "Region Scope"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("notif")) {
    source = "notifications";
    columns = [
      ["id", "Alert Ref"],
      ["name", "Notification Title"],
      ["source", "Source"],
      ["priority", "Priority"],
      ["date", "Date"],
      ["status", "Status"],
    ];
  } else if (pLower.includes("doc")) {
    source = "documents";
    columns = [
      ["id", "Doc Ref"],
      ["title", "Document Title"],
      ["category", "Category"],
      ["relatedEntity", "Related Entity"],
      ["fileSize", "File Size"],
      ["uploadedBy", "Uploaded By"],
    ];
  } else if (pLower.includes("feed") || pLower.includes("rate")) {
    source = "tenantFeedback";
    columns = [
      ["id", "Feedback Ref"],
      ["property", "Property"],
      ["unit", "Unit ID"],
      ["tenantName", "Tenant Name"],
      ["ratingStars", "Rating (1-5)"],
      ["category", "Feedback Category"],
      ["comment", "Tenant Comment"],
    ];
  } else if (pLower.includes("erp") || pLower.includes("integ")) {
    source = "migrationData";
    columns = [
      ["id", "Sync Ref"],
      ["sourceSheet", "Source Data Feed"],
      ["totalRows", "Total Rows"],
      ["mappedProperties", "Properties Mapped"],
      ["mappedUnits", "Units Mapped"],
      ["status", "Sync Status"],
    ];
  }

  let rawRows: Row[] = data[source] || [];
  if (source === "audit") {
    rawRows = rawRows.map((row) => ({
      ...row,
      user: row.user || "System / Legacy Event",
      role: row.role || "Not captured",
      actionType: row.actionType || deriveAuditActionType(row),
      action: row.action || "Recorded system activity",
      module: row.module || row.category || "General System",
      details: row.details || "Historical record — before/after snapshot not available",
      browser: row.browser || "Not captured",
      ip: row.ip || "Not captured",
      location: row.location || "Not captured",
      date: row.date || "Date unavailable",
      time: row.time || "Time unavailable",
    }));
  }

  if (page === "Executive Payroll" || page === "Non-Executive Payroll") {
    rawRows = rawRows.filter((r) => r.payrollGroup === page);
  } else if (pLower.includes("availab")) {
    rawRows = rawRows.filter((r) => r.status === "Available");
  }

  const filteredRows = rawRows.filter((r) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return Object.values(r).some((val) => val && String(val).toLowerCase().includes(q));
  });

  const handleAction = (row: Row) => (
    <div className="flex gap-1.5 items-center justify-end">
      <Button
        variant="secondary"
        className="min-h-8! px-2! py-1! rounded-lg!"
        title="View Details"
        onClick={() => setDetailModal(row)}
      >
        <Eye size={15} />
      </Button>

      {/* ICON ONLY EDIT BUTTON (Requirement 24) */}
      <Button
        variant="secondary"
        className="min-h-8! px-2! py-1! rounded-lg!"
        title="Edit Record"
        onClick={() => setEditModal(row)}
      >
        <Pencil size={15} />
      </Button>

      {source === "units" && permissions.canEditInventory && (
        <Button
          variant="secondary"
          className="min-h-8! px-2! py-1! rounded-lg!"
          title="Room Inventory"
          onClick={() => setSelectedInventoryUnit(row)}
        >
          <RoomInventory size={15} />
        </Button>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="sticky top-[72px] z-20 card p-4 flex flex-wrap items-center justify-between gap-3 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="relative w-60 max-w-full">
            <Search size={16} className="pointer-events-none absolute top-3 left-3 text-muted" />
            <input
              value={query}
              aria-label={`Search ${page}`}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${page.toLowerCase()}...`}
              className={`${control} pl-9 py-1.5`}
            />
          </div>
          <span className="text-xs font-bold text-muted">{filteredRows.length} records</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExportControls title={page} columns={columns} rows={filteredRows}>
            {source !== "audit" && (
              <Button variant="primary" className="text-xs!" onClick={() => setAddModal(true)}>
                <Plus size={15} /> Add Record
              </Button>
            )}
            {page === "Notifications" && (
              <Button variant="primary" className="text-xs!" onClick={() => setBroadcastOpen(true)}>
                <Megaphone size={15} /> Send Broadcast
              </Button>
            )}
          </ExportControls>
        </div>
      </div>

      <Table columns={columns} rows={filteredRows} actions={handleAction} />
      {source === "audit" && <div className={`${card} p-5 space-y-3`}><div><h3 className="font-extrabold text-[#073b70]">Audit Activity Timeline</h3><p className="text-xs text-muted">Recent recorded administrative actions in chronological order.</p></div><div className="space-y-3 border-l-2 border-blue-100 ml-2 pl-4">{filteredRows.slice(0, 8).map((log) => <div key={log.id} className="relative rounded-xl border border-line bg-white p-3"><span className="absolute -left-[23px] top-4 size-3 rounded-full bg-brand ring-4 ring-blue-50"/><div className="flex flex-wrap justify-between gap-2"><strong className="text-xs text-[#073b70]">{log.actionType} · {log.module}</strong><span className="text-xs text-muted">{log.date} {log.time}</span></div><p className="text-xs text-slate-700 mt-1">{log.action}</p><p className="text-xs text-muted mt-1">{log.user} · {log.ip} · {log.browser}</p></div>)}</div></div>}

      {/* EDIT ROW MODAL */}
      {editModal && (
        <Dialog title={`Edit ${page} Record: ${editModal.id}`} onClose={() => setEditModal(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              changeRecord(source, editModal, `Updated ${page} Record ${editModal.id}`);
              setEditModal(null);
            }}
            className="space-y-4 text-xs font-sans"
          >
            <div className="grid grid-cols-2 gap-3">
              {Object.keys(editModal).filter((k) => k !== "id").map((k) => (
                <Field
                  key={k}
                  label={k.charAt(0).toUpperCase() + k.slice(1)}
                  value={editModal[k] || ""}
                  onChange={(e) => setEditModal({ ...editModal, [k]: e.target.value })}
                />
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-line">
              <Button variant="secondary" onClick={() => setEditModal(null)}>Cancel</Button>
              <Button type="submit" variant="primary"><Check size={16} /> Save Changes</Button>
            </div>
          </form>
        </Dialog>
      )}

      {/* ADD ROW MODAL */}
      {addModal && (
        <AddRecordModal
          page={page}
          source={source}
          quarters={quarters}
          roles={data.roles}
          onClose={() => setAddModal(false)}
          onSave={(newRow, actionMsg) => {
            changeRecord(source, newRow, actionMsg);
            setAddModal(false);
          }}
        />
      )}

      {/* VIEW RECORD MODAL WITH SLTMOBITEL OFFICIAL BANNER */}
      {detailModal && (
        <Dialog title={`SLTMOBITEL Official Record: ${detailModal.id}`} onClose={() => setDetailModal(null)}>
          <div className="space-y-5 text-xs font-sans">
            {/* Elegant Header Banner */}
            <div className="rounded-2xl bg-gradient-to-r from-[#072d55] via-[#074b78] to-[#075541] p-4 text-white shadow-md flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="grid size-11 place-items-center rounded-xl bg-white/15 text-white font-extrabold text-sm border border-white/20 shadow-inner">
                  <Eye size={22} />
                </div>
                <div>
                  <span className="text-xs font-extrabold tracking-widest text-[#5ce09b] uppercase block">
                    Sri Lanka Telecom PLC · QMS Official Record
                  </span>
                  <strong className="block text-base font-extrabold text-white">
                    {detailModal.name || detailModal.employee || detailModal.property || detailModal.title || detailModal.id}
                  </strong>
                  <span className="text-blue-100 text-xs font-semibold">Reference ID: {detailModal.id} · Module: {page}</span>
                </div>
              </div>
              <Badge tone={detailModal.status === "Active" || detailModal.status === "Approved" || detailModal.status === "Available" ? "green" : "blue"}>
                {detailModal.status || "Verified Administrative Record"}
              </Badge>
            </div>

            {/* Formatted Key-Value Grid Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {Object.entries(detailModal).map(([k, v]) => (
                <div key={k} className="p-3 bg-canvas/80 rounded-xl border border-line space-y-1 hover:border-blue-300 transition-colors">
                  <span className="text-xs text-muted font-extrabold uppercase tracking-wider block">
                    {k.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <strong className="text-ink text-xs font-extrabold block break-words">{v || "—"}</strong>
                </div>
              ))}
            </div>

            {/* Action Bar */}
            <div className="flex justify-end gap-2 pt-3 border-t border-line">
              <Button variant="secondary" onClick={() => window.print()}>
                <FileText size={15} /> Print / Export Official PDF Record
              </Button>
              <Button variant="primary" onClick={() => setDetailModal(null)}>
                Close Window
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      {selectedInventoryUnit && (
        <RoomInventoryModal
          unit={selectedInventoryUnit}
          onClose={() => setSelectedInventoryUnit(null)}
          onSave={(updatedUnit, logMsg) => {
            changeRecord("units", updatedUnit, logMsg);
            setSelectedInventoryUnit(null);
          }}
        />
      )}

      {broadcastOpen && (
        <BroadcastModal
          onClose={() => setBroadcastOpen(false)}
          onSend={(newNotif) => {
            changeRecord("notifications", newNotif, `Broadcasted Notice: ${newNotif.name}`);
            setBroadcastOpen(false);
          }}
        />
      )}
    </div>
  );
}
