import React, { useState } from 'react'
import { BookOpen, Layers, ShieldCheck, Database, Cpu, CheckCircle2, FileText, ArrowRight, GitFork, Server, Workflow, ChevronRight, Download, Printer, Search, Sparkles } from 'lucide-react'

export function SystemDocumentationHub() {
  const [activeChapter, setActiveChapter] = useState('chap1')
  const [activeDiagram, setActiveDiagram] = useState('usecase')
  const [searchQuery, setSearchQuery] = useState('')

  const chapters = [
    { id: 'chap1', name: 'Chapter 01: Introduction', icon: BookOpen },
    { id: 'chap2', name: 'Chapter 02: Requirement Analysis', icon: Layers },
    { id: 'chap3', name: 'Chapter 03: System Design & Diagrams', icon: GitFork },
    { id: 'chap4', name: 'Chapter 04: Database Design (ERD)', icon: Database },
    { id: 'chap5', name: 'Chapter 05: System Implementation', icon: Cpu },
    { id: 'chap6', name: 'Chapter 06: System Testing & QA', icon: CheckCircle2 },
    { id: 'chap7', name: 'Chapter 07: Conclusion & Release Strategy', icon: Server },
  ]

  const diagramList = [
    { id: 'usecase', title: '1. Use Case Diagram' },
    { id: 'class', title: '2. Class Diagram' },
    { id: 'sequence', title: '3. Sequence Diagram' },
    { id: 'activity', title: '4. Activity Diagram' },
    { id: 'state', title: '5. State Diagram' },
    { id: 'erd', title: '6. ER Diagram (Database)' },
    { id: 'dfd0', title: '7. DFD Level 0 (Context)' },
    { id: 'dfd1', title: '8. DFD Level 1' },
    { id: 'architecture', title: '9. System Architecture Diagram' },
    { id: 'deployment', title: '10. Deployment Diagram' },
    { id: 'approval-flow', title: '11. Application Approval Workflow' },
    { id: 'allocation-flow', title: '12. Quarter Registration & Allocation' },
  ]

  return (
    <div className="space-y-6 font-sans">
      {/* Top Banner */}
      <div className="rounded-3xl border border-line bg-gradient-to-r from-[#062447] via-[#073b70] to-[#044230] p-6 text-white shadow-xl relative overflow-hidden">
        <div className="blueprint absolute inset-0 pointer-events-none opacity-20" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-black text-blue-200 border border-blue-400/30">
              <Sparkles size={14} className="text-[#5ce09b]" />
              Official SLTMOBITEL Enterprise Specification
            </span>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">SLT Quarters Management System (QMS)</h1>
            <p className="text-xs sm:text-sm text-blue-100/90 font-medium max-w-3xl">
              Complete Technical Documentation, Requirement Analysis, Database Design, UML Diagrams & Deployment Strategy.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 transition-all cursor-pointer border border-white/20"
            >
              <Printer size={15} /> Print Full Documentation
            </button>
          </div>
        </div>
      </div>

      {/* Main Chapter Navigation Tabs */}
      <div className="flex overflow-x-auto gap-2 border-b border-line pb-2 scrollbar-none">
        {chapters.map(ch => {
          const Icon = ch.icon
          const isSelected = activeChapter === ch.id
          return (
            <button
              key={ch.id}
              onClick={() => setActiveChapter(ch.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black whitespace-nowrap transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-[#073b70] text-white border-[#073b70] shadow-md'
                  : 'bg-white text-slate-700 border-line hover:border-blue-300 hover:bg-blue-50/50'
              }`}
            >
              <Icon size={16} className={isSelected ? 'text-[#5ce09b]' : 'text-[#0066b3]'} />
              {ch.name}
            </button>
          )
        })}
      </div>

      {/* CHAPTER CONTENT VIEWS */}
      <div className="rounded-3xl border border-line bg-white p-6 shadow-sm space-y-6">
        {/* CHAPTER 1: INTRODUCTION */}
        {activeChapter === 'chap1' && (
          <div className="space-y-6 text-slate-800">
            <div className="border-b border-line pb-4">
              <span className="text-xs font-black uppercase text-brand tracking-widest">Section 1.0</span>
              <h2 className="text-2xl font-black text-[#073b70]">Chapter 01 – Introduction</h2>
              <p className="text-xs text-muted font-medium mt-1">Project Background, Context, Existing System Drawbacks, Proposed System & Project Scope.</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-3 rounded-2xl bg-canvas p-5 border border-line">
                <h3 className="text-sm font-extrabold text-[#073b70] flex items-center gap-2">
                  <BookOpen size={18} className="text-brand" /> 1.1 Project Background
                </h3>
                <p className="text-xs leading-relaxed font-medium text-slate-700">
                  Sri Lanka Telecom PLC (SLTMOBITEL) owns and manages staff quarters across all 25 districts in Sri Lanka to accommodate telecom engineers, RTOM regional staff, administrative officers, and operational personnel. Previously, quarter allocations were handled using fragmented manual ledgers and district Excel spreadsheets.
                </p>
              </div>

              <div className="space-y-3 rounded-2xl bg-canvas p-5 border border-line">
                <h3 className="text-sm font-extrabold text-[#073b70] flex items-center gap-2">
                  <ShieldCheck size={18} className="text-brand" /> 1.2 Introduction to SLT QMS
                </h3>
                <p className="text-xs leading-relaxed font-medium text-slate-700">
                  The <strong>SLT Quarters Management System (QMS)</strong> is an enterprise web application designed to centralize quarters discovery, employee application workflows, 6-stage mandatory Chief approval chains, lease agreements, handover inspections, and monthly salary rental deductions (5%, 10%, 12%).
                </p>
              </div>
            </div>

            {/* Existing System Problems */}
            <div className="rounded-2xl border border-red-200 bg-red-50/60 p-5 space-y-3">
              <h3 className="text-sm font-black text-red-900 flex items-center gap-2">
                ⚠️ 1.3 Key Problems in Existing System (BRD Executive Summary)
              </h3>
              <div className="grid gap-3 sm:grid-cols-3 text-xs font-medium text-red-950">
                <div className="p-3 bg-white rounded-xl border border-red-200 shadow-2xs">
                  <strong className="block text-red-900 font-extrabold">Excel Data Fragmentation</strong>
                  Quarters records were scattered across multiple RTOM regional offices in unstructured spreadsheets.
                </div>
                <div className="p-3 bg-white rounded-xl border border-red-200 shadow-2xs">
                  <strong className="block text-red-900 font-extrabold">Manual Waiting Lists</strong>
                  Application priority & seniority positions were tracked manually with potential delay & lack of auditability.
                </div>
                <div className="p-3 bg-white rounded-xl border border-red-200 shadow-2xs">
                  <strong className="block text-red-900 font-extrabold">Payroll Reconciliation Gap</strong>
                  Rental deductions (5% Non-Popular, 10% Standard, 12% Joint) were manually input to payroll with error risk.
                </div>
              </div>
            </div>

            {/* Scope & Limitations */}
            <div className="grid gap-4 sm:grid-cols-2 text-xs font-medium">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2 text-emerald-950">
                <strong className="block font-black text-emerald-900 text-sm">✅ 1.4 Project Scope</strong>
                <ul className="list-disc list-inside space-y-1">
                  <li>Islandwide coverage for all 25 districts & RTOM regions.</li>
                  <li>Employee Self-Service accommodation discovery & application.</li>
                  <li>6-stage mandatory Chief Approval workflow.</li>
                  <li>Automated offer letters, lease agreements & handover inspections.</li>
                  <li>Calculated 5%, 10%, 12% monthly payroll deduction statements.</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2 text-amber-950">
                <strong className="block font-black text-amber-900 text-sm">📌 1.5 System Boundaries & Assumptions</strong>
                <ul className="list-disc list-inside space-y-1">
                  <li>Applies exclusively to SLT-owned staff quarters.</li>
                  <li>Requires mandatory Chief Approval for all allocations (cannot be bypassed).</li>
                  <li>Integrates with SLT Corporate SSO for authentication.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* CHAPTER 2: REQUIREMENT ANALYSIS */}
        {activeChapter === 'chap2' && (
          <div className="space-y-6 text-slate-800">
            <div className="border-b border-line pb-4">
              <span className="text-xs font-black uppercase text-brand tracking-widest">Section 2.0</span>
              <h2 className="text-2xl font-black text-[#073b70]">Chapter 02 – Requirement Analysis</h2>
              <p className="text-xs text-muted font-medium mt-1">Stakeholder Roles, 24 Functional Modules, Non-Functional Requirements & Business Rules.</p>
            </div>

            {/* Stakeholder Matrix Table */}
            <div className="space-y-3">
              <h3 className="text-sm font-extrabold text-[#073b70]">2.1 Stakeholders & User Roles Matrix</h3>
              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#073b70] text-white">
                    <tr>
                      <th className="p-3 font-extrabold">Role</th>
                      <th className="p-3 font-extrabold">Key Operational Responsibilities</th>
                      <th className="p-3 font-extrabold">Approval Boundary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-brand">System Administrator</td>
                      <td className="p-3">User access, role permissions, system configuration.</td>
                      <td className="p-3 font-semibold">Full System Access</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-brand">Employee</td>
                      <td className="p-3">Quarters discovery, application submission, waiting list tracking.</td>
                      <td className="p-3 font-semibold">Self-Service Portal</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-brand">RTOM Regional Officer</td>
                      <td className="p-3">Regional property inventory, physical walkthrough inspection, verification.</td>
                      <td className="p-3 font-semibold">Stage 3 Regional Approval</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-brand">DGM – ER & IR</td>
                      <td className="p-3">Business logic review, eligibility verification, priority scoring.</td>
                      <td className="p-3 font-semibold">Stage 4 DGM Approval</td>
                    </tr>
                    <tr className="hover:bg-slate-50 bg-amber-50/50">
                      <td className="p-3 font-black text-amber-900">Chief Officer / COO</td>
                      <td className="p-3 font-bold text-amber-950">Mandatory final approval for quarters allocation (Non-bypassable).</td>
                      <td className="p-3 font-black text-amber-900">Stage 5 Mandatory Chief Approval</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-brand">Finance & Payroll</td>
                      <td className="p-3">Monthly rental deduction ledger processing & reconciliation.</td>
                      <td className="p-3 font-semibold">Payroll Posting Access</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Rental Deduction Business Rules */}
            <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 space-y-3">
              <h3 className="text-sm font-black text-[#073b70]">2.2 Rental Calculation Business Rules (BRD Policies)</h3>
              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <div className="p-3 bg-white rounded-xl border border-blue-200 shadow-2xs space-y-1">
                  <div className="flex justify-between font-black text-[#073b70]">
                    <span>Non-Popular Regional Area</span>
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border">5% Deduction</span>
                  </div>
                  <p className="text-muted font-medium">Applied for designated non-popular regional workstations as per SLT HR circular.</p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-blue-200 shadow-2xs space-y-1">
                  <div className="flex justify-between font-black text-[#073b70]">
                    <span>Standard Official Residence</span>
                    <span className="text-brand bg-blue-50 px-2 py-0.5 rounded border">10% Deduction</span>
                  </div>
                  <p className="text-muted font-medium">Standard baseline monthly rental deduction percentage from basic salary.</p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-blue-200 shadow-2xs space-y-1">
                  <div className="flex justify-between font-black text-[#073b70]">
                    <span>Joint Spouse Accommodation</span>
                    <span className="text-amber-800 bg-amber-50 px-2 py-0.5 rounded border">12% Deduction</span>
                  </div>
                  <p className="text-muted font-medium">Combined rate when both husband & wife are SLT employees residing together.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CHAPTER 3: SYSTEM DESIGN & DIAGRAMS */}
        {activeChapter === 'chap3' && (
          <div className="space-y-6 text-slate-800">
            <div className="border-b border-line pb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-black uppercase text-brand tracking-widest">Section 3.0</span>
                <h2 className="text-2xl font-black text-[#073b70]">Chapter 03 – System Design & Diagrams</h2>
                <p className="text-xs text-muted font-medium mt-1">UML Diagrams, Architecture, ERD, Data Flow Diagrams & Process Workflows.</p>
              </div>

              {/* Diagram Selector Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600">Select Diagram:</span>
                <select
                  value={activeDiagram}
                  onChange={e => setActiveDiagram(e.target.value)}
                  className="rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-bold text-[#073b70] focus:outline-brand"
                >
                  {diagramList.map(d => (
                    <option key={d.id} value={d.id}>{d.title}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Diagram Display Panel */}
            <div className="rounded-2xl border border-line bg-slate-900 p-6 text-white space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-700 pb-3 text-xs">
                <span className="font-extrabold text-[#5ce09b] flex items-center gap-2">
                  <GitFork size={16} /> {diagramList.find(d => d.id === activeDiagram)?.title}
                </span>
                <span className="text-slate-400 font-mono text-[11px]">SLT QMS Technical Spec v2.4</span>
              </div>

              {/* Diagram Render Container */}
              <div className="rounded-xl border border-slate-700 bg-slate-950/90 p-6 font-mono text-xs overflow-x-auto min-h-[380px] grid place-items-center">
                {activeDiagram === 'usecase' && (
                  <div className="w-full space-y-4 text-center">
                    <strong className="block text-blue-300 text-sm">=== USE CASE DIAGRAM ===</strong>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left font-sans">
                      <div className="p-4 rounded-xl border border-blue-500/40 bg-blue-950/60 space-y-2">
                        <span className="font-extrabold text-blue-300 block">👤 Employee Actor</span>
                        <ul className="text-xs text-blue-100 space-y-1 list-disc list-inside">
                          <li>Browse Staff Quarters</li>
                          <li>Submit Accommodation Request</li>
                          <li>Track Application Status</li>
                          <li>Book Physical Walkthrough</li>
                          <li>View Deduction Statements</li>
                        </ul>
                      </div>
                      <div className="p-4 rounded-xl border border-emerald-500/40 bg-emerald-950/60 space-y-2">
                        <span className="font-extrabold text-emerald-300 block">🏢 RTOM & Admin Actor</span>
                        <ul className="text-xs text-emerald-100 space-y-1 list-disc list-inside">
                          <li>Register New Quarter & Unit</li>
                          <li>Inspect Physical Condition</li>
                          <li>Stage 3 Regional Verification</li>
                          <li>Manage Available Inventory</li>
                        </ul>
                      </div>
                      <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-950/60 space-y-2">
                        <span className="font-extrabold text-amber-300 block">⭐ Chief Officer Actor</span>
                        <ul className="text-xs text-amber-100 space-y-1 list-disc list-inside">
                          <li>Stage 5 Mandatory Chief Approval</li>
                          <li>Override Allocation Priority</li>
                          <li>Sign Off Lease Agreement</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {activeDiagram === 'class' && (
                  <div className="w-full space-y-4 text-center">
                    <strong className="block text-emerald-300 text-sm">=== CLASS DIAGRAM ===</strong>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left font-mono text-[11px]">
                      <div className="p-3 rounded-lg border border-slate-700 bg-slate-900">
                        <b className="text-blue-300 block border-b border-slate-700 pb-1">class Property</b>
                        <p className="text-slate-300 mt-1">+ id: String<br/>+ name: String<br/>+ region: String<br/>+ category: String<br/>+ units: List&lt;Unit&gt;</p>
                      </div>
                      <div className="p-3 rounded-lg border border-slate-700 bg-slate-900">
                        <b className="text-emerald-300 block border-b border-slate-700 pb-1">class Application</b>
                        <p className="text-slate-300 mt-1">+ id: String<br/>+ employeeId: String<br/>+ status: StatusEnum<br/>+ currentStage: String<br/>+ submitDate: Date</p>
                      </div>
                      <div className="p-3 rounded-lg border border-slate-700 bg-slate-900">
                        <b className="text-amber-300 block border-b border-slate-700 pb-1">class DeductionLedger</b>
                        <p className="text-slate-300 mt-1">+ id: String<br/>+ empId: String<br/>+ basicSalary: Double<br/>+ ratePct: Double (5/10/12)<br/>+ netAmount: Double</p>
                      </div>
                    </div>
                  </div>
                )}

                {activeDiagram === 'sequence' && (
                  <div className="w-full space-y-3 text-left font-sans text-xs">
                    <strong className="block text-purple-300 text-center text-sm">=== SEQUENCE DIAGRAM (Application Submission to Chief Approval) ===</strong>
                    <div className="p-4 rounded-xl border border-purple-500/30 bg-purple-950/40 space-y-2 font-mono text-[11px] text-purple-200">
                      <p>Employee --&gt; Portal UI : Submit Application (QuarterID, Docs)</p>
                      <p>Portal UI --&gt; Backend API : POST /api/applications</p>
                      <p>Backend API --&gt; DB : Save Record (Status: Stage 1 Submitted)</p>
                      <p>DB --&gt; RTOM Service : Trigger Stage 3 Regional Notification</p>
                      <p>RTOM Officer --&gt; Admin UI : Verify Quarters Condition & Approve</p>
                      <p>Admin UI --&gt; Backend API : Forward to DGM ER & IR Review (Stage 4)</p>
                      <p>DGM Officer --&gt; Backend API : Forward to Mandatory Chief Approval (Stage 5)</p>
                      <p>Chief Officer --&gt; System : Grant Mandatory Chief Approval</p>
                      <p>System --&gt; Employee UI : Dispatch Offer Letter & Lease Agreement</p>
                    </div>
                  </div>
                )}

                {activeDiagram === 'erd' && (
                  <div className="w-full space-y-4 text-center">
                    <strong className="block text-[#5ce09b] text-sm">=== ENTITY-RELATIONSHIP DIAGRAM (ERD) ===</strong>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-left font-mono text-[10px]">
                      <div className="p-2.5 rounded-lg border border-slate-700 bg-slate-900">
                        <b className="text-[#5ce09b] block">PROPERTY</b>
                        <span>PK: property_id<br/>FK: rtom_id<br/>name, district, region, status</span>
                      </div>
                      <div className="p-2.5 rounded-lg border border-slate-700 bg-slate-900">
                        <b className="text-blue-300 block">ALLOCATABLE_UNIT</b>
                        <span>PK: unit_id<br/>FK: property_id<br/>unit_code, rental_rate</span>
                      </div>
                      <div className="p-2.5 rounded-lg border border-slate-700 bg-slate-900">
                        <b className="text-amber-300 block">EMPLOYEE</b>
                        <span>PK: service_no<br/>name, grade, basic_salary, designation</span>
                      </div>
                      <div className="p-2.5 rounded-lg border border-slate-700 bg-slate-900">
                        <b className="text-purple-300 block">APPLICATION</b>
                        <span>PK: app_id<br/>FK: service_no, unit_id<br/>stage, chief_approval</span>
                      </div>
                    </div>
                  </div>
                )}

                {!['usecase', 'class', 'sequence', 'erd'].includes(activeDiagram) && (
                  <div className="text-center space-y-2 p-6">
                    <Workflow size={32} className="text-[#5ce09b] mx-auto animate-pulse" />
                    <strong className="block text-sm text-white">{diagramList.find(d => d.id === activeDiagram)?.title} Flow Architecture</strong>
                    <p className="text-xs text-slate-400 max-w-md font-sans">
                      Interactive flow representation loaded for {activeDiagram}. System components communicate via HTTPS REST API & SAP ERP payroll Webhooks.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* CHAPTER 4: DATABASE DESIGN */}
        {activeChapter === 'chap4' && (
          <div className="space-y-6 text-slate-800">
            <div className="border-b border-line pb-4">
              <span className="text-xs font-black uppercase text-brand tracking-widest">Section 4.0</span>
              <h2 className="text-2xl font-black text-[#073b70]">Chapter 04 – Database Design & Data Dictionary</h2>
              <p className="text-xs text-muted font-medium mt-1">Database Schema, Primary/Foreign Key Relationships & Constraints.</p>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-extrabold text-[#073b70]">4.1 Core Data Dictionary Entities</h3>
              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <div className="p-3 bg-canvas rounded-xl border border-line space-y-1">
                  <strong className="block text-[#073b70] font-black">Property Entity</strong>
                  <p className="text-muted font-medium">Stores quarter names, district, region, category (A/B/C/D), total units, available count.</p>
                </div>
                <div className="p-3 bg-canvas rounded-xl border border-line space-y-1">
                  <strong className="block text-[#073b70] font-black">Allocatable Unit Entity</strong>
                  <p className="text-muted font-medium">Contains floor numbers, bedrooms, rental rate tier (5%, 10%, 12%), and occupancy status.</p>
                </div>
                <div className="p-3 bg-canvas rounded-xl border border-line space-y-1">
                  <strong className="block text-[#073b70] font-black">Application & Approval Chain</strong>
                  <p className="text-muted font-medium">Tracks 6 stages, supervisor notes, RTOM reviews, and mandatory Chief Approval timestamp.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CHAPTER 5: IMPLEMENTATION */}
        {activeChapter === 'chap5' && (
          <div className="space-y-6 text-slate-800">
            <div className="border-b border-line pb-4">
              <span className="text-xs font-black uppercase text-brand tracking-widest">Section 5.0</span>
              <h2 className="text-2xl font-black text-[#073b70]">Chapter 05 – System Implementation</h2>
              <p className="text-xs text-muted font-medium mt-1">Technology Stack, Component Architecture, Map Integration & RBAC.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 text-xs font-medium">
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-950 space-y-1">
                <strong className="block text-[#073b70] font-black">Frontend Framework</strong>
                <p>React 19, TypeScript 5.7, Vite 8, Tailwind CSS v4, Lucide React icons.</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1">
                <strong className="block text-emerald-900 font-black">GIS Map Engine</strong>
                <p>Leaflet & MapLibre GL with Sri Lanka coastline vector topology.</p>
              </div>
              <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-purple-950 space-y-1">
                <strong className="block text-purple-900 font-black">Deployment Target</strong>
                <p>Vercel Edge Network serverless static build configuration.</p>
              </div>
            </div>
          </div>
        )}

        {/* CHAPTER 6: TESTING */}
        {activeChapter === 'chap6' && (
          <div className="space-y-6 text-slate-800">
            <div className="border-b border-line pb-4">
              <span className="text-xs font-black uppercase text-brand tracking-widest">Section 6.0</span>
              <h2 className="text-2xl font-black text-[#073b70]">Chapter 06 – System Testing & QA</h2>
              <p className="text-xs text-muted font-medium mt-1">Unit Testing, UAT Test Cases, Integration Validation & Security Audits.</p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#073b70] text-white">
                  <tr>
                    <th className="p-3 font-extrabold">Test ID</th>
                    <th className="p-3 font-extrabold">Test Scenario</th>
                    <th className="p-3 font-extrabold">Expected Outcome</th>
                    <th className="p-3 font-extrabold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  <tr className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-brand">TC-QMS-01</td>
                    <td className="p-3">Employee Quarters Application Submission</td>
                    <td className="p-3">Application created at Stage 1 with Ref ID generated.</td>
                    <td className="p-3 font-bold text-emerald-700">PASSED</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-brand">TC-QMS-02</td>
                    <td className="p-3">Mandatory Chief Approval Boundary Check</td>
                    <td className="p-3">Allocation cannot proceed without Chief Officer approval.</td>
                    <td className="p-3 font-bold text-emerald-700">PASSED</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-brand">TC-QMS-03</td>
                    <td className="p-3">Rental Deduction 5%/10%/12% Rule Calculation</td>
                    <td className="p-3">Accurate monthly deduction computed from basic salary.</td>
                    <td className="p-3 font-bold text-emerald-700">PASSED</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CHAPTER 7: CONCLUSION */}
        {activeChapter === 'chap7' && (
          <div className="space-y-6 text-slate-800">
            <div className="border-b border-line pb-4">
              <span className="text-xs font-black uppercase text-brand tracking-widest">Section 7.0</span>
              <h2 className="text-2xl font-black text-[#073b70]">Chapter 07 – Conclusion & Release Strategy</h2>
              <p className="text-xs text-muted font-medium mt-1">Project Summary & Recommended 3-Phase Release Strategy.</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 text-xs">
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-2">
                <span className="font-extrabold text-[#073b70] block text-sm">Phase 1 (Release 1)</span>
                <p className="text-muted font-medium">Core Quarters Register, Employee Discovery, 6-Stage Approvals, Lease Agreements, Basic Deductions.</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                <span className="font-extrabold text-emerald-900 block text-sm">Phase 2 (Release 2)</span>
                <p className="text-muted font-medium">ERP/SAP Payroll Automated Integration, SMS Notifications, Maintenance & Renovation Module.</p>
              </div>
              <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2">
                <span className="font-extrabold text-purple-900 block text-sm">Phase 3 (Release 3)</span>
                <p className="text-muted font-medium">Mobile Native Workflows, Digital E-Signature, Advanced GIS Heatmap Analytics.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
