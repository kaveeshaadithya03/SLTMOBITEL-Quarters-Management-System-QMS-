
import React, { useMemo, useState } from "react";
import {
  Search, Menu, X, Printer, BookOpen, LayoutDashboard,
  ClipboardList, ShieldCheck, Workflow, Database, Users,
  Network, FileText, ChevronRight, CheckCircle2, Clock,
  Building2, Map, Bell, Settings, BarChart3, Lock,
  GitBranch, Monitor, CircleHelp, Download, ArrowRight,
  SearchCheck, ListChecks, Layers, BriefcaseBusiness
} from "lucide-react";

/* =========================================================
   SLTMOBITEL QUARTERS MANAGEMENT SYSTEM
   SYSTEM DOCUMENTATION HUB
   ========================================================= */

type Chapter = {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  content: React.ReactNode;
};

const colors = {
  navy: "#092C50",
  blue: "#0877B9",
  green: "#00A878",
  pale: "#EAF5FA",
};

function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-7">
      <div className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#008B76]">
        {eyebrow}
      </div>
      <h2 className="text-2xl font-extrabold tracking-tight text-[#092C50] md:text-3xl">
        {title}
      </h2>
      <p className="mt-2 max-w-4xl text-sm leading-7 text-slate-600">
        {description}
      </p>
    </div>
  );
}

function InfoCard({
  icon: Icon,
  title,
  children,
  color = "blue",
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
  color?: "blue" | "green" | "purple" | "orange";
}) {
  const styles = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    green: "bg-emerald-50 text-emerald-700 border-emerald-100",
    purple: "bg-purple-50 text-purple-700 border-purple-100",
    orange: "bg-orange-50 text-orange-700 border-orange-100",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl border ${styles[color]}`}>
        <Icon size={19} />
      </div>
      <h3 className="mb-2 font-bold text-[#092C50]">{title}</h3>
      <div className="text-sm leading-6 text-slate-600">{children}</div>
    </div>
  );
}

function DataTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: (string | React.ReactNode)[][];
}) {
  return (
    <div className="my-5 overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[650px] border-collapse text-left text-sm">
        <thead className="bg-[#092C50] text-white">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-4 py-3 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t border-slate-100 even:bg-slate-50">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-3 align-top leading-6 text-slate-600">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FlowNode({
  title,
  detail,
  color = "blue",
}: {
  title: string;
  detail?: string;
  color?: "blue" | "green" | "orange" | "purple";
}) {
  const style = {
    blue: "border-blue-200 bg-blue-50 text-blue-900",
    green: "border-emerald-200 bg-emerald-50 text-emerald-900",
    orange: "border-orange-200 bg-orange-50 text-orange-900",
    purple: "border-purple-200 bg-purple-50 text-purple-900",
  };

  return (
    <div className={`min-w-[145px] rounded-xl border p-3 text-center ${style[color]}`}>
      <div className="text-sm font-bold">{title}</div>
      {detail && <div className="mt-1 text-xs opacity-75">{detail}</div>}
    </div>
  );
}

function ApprovalDiagram() {
  const stages = [
    ["Application Lodgement", "Employee submits application"],
    ["Administrator Review", "Administrator reviews the application"],
    ["Approval Decision", "Application proceeds through required approval levels"],
    ["Pending / Waiting List", "Application may remain pending or be wait-listed"],
    ["Approved", "Required approval decision is recorded"],
    ["Allocation Management", "Administrator manages the allocation"],
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#092C50]">Quarters Application Approval Workflow</h3>
          <p className="mt-1 text-xs text-slate-500">Flow summarized from the report's approval and allocation diagram</p>
        </div>
        <Workflow className="text-[#008B76]" />
      </div>
      <div className="space-y-2">
        {stages.map((stage, index) => (
          <React.Fragment key={stage[0]}>
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#092C50] text-xs font-bold text-white">
                {index + 1}
              </div>
              <div className={`flex-1 rounded-xl border p-3 ${index === 4 ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-slate-50"}`}>
                <div className="text-sm font-bold text-[#092C50]">{stage[0]}</div>
                <div className="mt-1 text-xs text-slate-500">{stage[1]}</div>
              </div>
            </div>
            {index !== stages.length - 1 && (
              <div className="ml-[15px] h-4 border-l-2 border-dashed border-slate-300" />
            )}
          </React.Fragment>
        ))}
      </div>
      <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">
        The report shows administrator review followed by an approval decision,
        with pending or waiting-list outcomes and allocation after approval.
        Confirm the active approval levels and responsible authorities against
        SLT policy before using this as an operational procedure.
      </p>
    </div>
  );
}

function ArchitectureDiagram() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="mb-1 font-bold text-[#092C50]">High-Level System Architecture</h3>
      <p className="mb-5 text-xs text-slate-500">Conceptual architecture diagram</p>
      <div className="grid gap-3 md:grid-cols-3">
        <FlowNode title="Employee Portal" detail="Applications • Quarters • Profile" color="green" />
        <FlowNode title="Admin Portal" detail="Management • Approvals • Reports" />
        <FlowNode title="Management Users" detail="HR • RTOM • Approvers" color="purple" />
      </div>
      <div className="my-4 flex justify-center">
        <div className="rounded-full bg-slate-100 px-5 py-2 text-xs font-bold text-slate-600">
          Secure Web Access
        </div>
      </div>
      <div className="flex justify-center">
        <div className="h-5 border-l-2 border-dashed border-slate-400" />
      </div>
      <div className="rounded-xl border-2 border-[#0877B9] bg-blue-50 p-4 text-center">
        <Network className="mx-auto mb-2 text-[#0877B9]" />
        <div className="font-bold text-[#092C50]">Application / Business Logic Layer</div>
        <div className="mt-1 text-xs text-slate-600">
          Authentication • Eligibility • Workflow • Allocation • Notifications
        </div>
      </div>
      <div className="flex justify-center">
        <div className="h-5 border-l-2 border-dashed border-slate-400" />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <FlowNode title="Database" detail="Employees • Quarters • Applications" color="purple" />
        <FlowNode title="Document Storage" detail="Agreements • Supporting files" color="orange" />
        <FlowNode title="External Services" detail="Email • Payroll integration" color="green" />
      </div>
      <p className="mt-4 text-xs leading-5 text-slate-500">
        The diagram describes the intended logical structure. Actual technologies,
        deployment components and integration endpoints should be documented
        according to the implemented system.
      </p>
    </div>
  );
}

function RoleDiagram() {
  const roles = [
    ["Employee", "Submit and track applications"],
    ["HR / ER & IR", "Verify employee eligibility"],
    ["Regional Officer / RTOM", "Regional review and coordination"],
    ["DGM – ER & IR", "Management review"],
    ["Chief Officer", "Mandatory approval stage"],
    ["Finance / Payroll", "Rental deduction and reconciliation"],
    ["System Administrator", "System configuration and access"],
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="mb-4 font-bold text-[#092C50]">Role and Responsibility Overview</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {roles.map(([role, responsibility], index) => (
          <div key={role} className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#092C50] text-xs font-bold text-white">
              {index + 1}
            </div>
            <div>
              <div className="text-sm font-bold text-[#092C50]">{role}</div>
              <div className="mt-1 text-xs leading-5 text-slate-500">{responsibility}</div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs leading-5 text-slate-500">
        Role permissions and approval authority must be finalized using the
        organization's approved responsibility and delegation matrix.
      </p>
    </div>
  );
}

function QuartersLifecycleDiagram() {
  const steps = [
    "Quarter Registration",
    "Inspection & Verification",
    "Availability Update",
    "Employee Application",
    "Approval Process",
    "Allocation & Handover",
    "Occupancy Monitoring",
    "Vacating & Reinspection",
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="mb-4 font-bold text-[#092C50]">Quarters Lifecycle</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <div key={step} className="relative rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 text-xs font-bold text-[#008B76]">STEP {index + 1}</div>
            <div className="text-sm font-bold text-[#092C50]">{step}</div>
            {index < steps.length - 1 && (
              <ArrowRight className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-[#0877B9] lg:block" size={18} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   FUNCTIONAL REQUIREMENTS
   ========================================================= */

const functionalRequirements = [
  {
    id: "FR-001",
    module: "User Authentication",
    requirement: "The system shall allow authorized users to sign in using valid credentials.",
    actor: "Employee / Admin",
    priority: "High",
    acceptance: "Valid credentials allow access. Invalid credentials display an appropriate error.",
  },
  {
    id: "FR-002",
    module: "Role-Based Access",
    requirement: "The system shall provide access to features according to the user's assigned role and permissions.",
    actor: "System Administrator",
    priority: "High",
    acceptance: "Users can access only the modules permitted for their role.",
  },
  {
    id: "FR-003",
    module: "Employee Profile",
    requirement: "The system shall allow employees to view their registered profile and relevant employment information.",
    actor: "Employee",
    priority: "High",
    acceptance: "The employee can view their own profile information.",
  },
  {
    id: "FR-004",
    module: "Quarters Inventory",
    requirement: "The system shall allow authorized administrators to register and maintain quarters and unit details.",
    actor: "Admin",
    priority: "High",
    acceptance: "Authorized users can create, view and update quarter records.",
  },
  {
    id: "FR-005",
    module: "Quarters Availability",
    requirement: "The system shall display quarters according to their recorded availability and operational status.",
    actor: "Employee / Admin",
    priority: "High",
    acceptance: "Available, Occupied, Reserved, Under Maintenance and Unfit statuses are distinguishable.",
  },
  {
    id: "FR-006",
    module: "Quarters Discovery",
    requirement: "The system shall allow employees to search and explore quarters using available search and filter options.",
    actor: "Employee",
    priority: "Medium",
    acceptance: "Search and filters return matching quarter records.",
  },
  {
    id: "FR-007",
    module: "Application Submission",
    requirement: "The system shall allow eligible employees to submit a quarters application with required information.",
    actor: "Employee",
    priority: "High",
    acceptance: "A successfully submitted application receives a reference and status.",
  },
  {
    id: "FR-008",
    module: "Application Tracking",
    requirement: "The system shall allow employees to view the current status and progress of their submitted applications.",
    actor: "Employee",
    priority: "High",
    acceptance: "The employee can view the latest recorded application status.",
  },
  {
    id: "FR-009",
    module: "HR Verification",
    requirement: "The system shall allow authorized HR personnel to review employee information and application eligibility.",
    actor: "HR / ER & IR",
    priority: "High",
    acceptance: "The reviewer can record a verification decision and remarks.",
  },
  {
    id: "FR-010",
    module: "Regional Review",
    requirement: "The system shall support regional review of applications assigned to the relevant region.",
    actor: "Regional Officer / RTOM",
    priority: "High",
    acceptance: "Authorized regional reviewers can view and process assigned applications.",
  },
  {
    id: "FR-011",
    module: "Management Review",
    requirement: "The system shall support the designated management review stages in the approval workflow.",
    actor: "DGM – ER & IR",
    priority: "High",
    acceptance: "The assigned reviewer can record a decision and comments.",
  },
  {
    id: "FR-012",
    module: "Chief Approval",
    requirement: "The system shall include the mandatory Chief approval stage before final allocation.",
    actor: "Chief Officer / Authorized Chief",
    priority: "High",
    acceptance: "The application cannot proceed to final allocation without the required Chief approval.",
  },
  {
    id: "FR-013",
    module: "Quarters Allocation",
    requirement: "The system shall allow authorized officers to allocate an available quarter after the required approvals.",
    actor: "Authorized Admin",
    priority: "High",
    acceptance: "Allocation is recorded against the approved employee and quarter.",
  },
  {
    id: "FR-014",
    module: "Agreement Management",
    requirement: "The system shall maintain relevant agreement information associated with a quarters allocation.",
    actor: "Admin / HR",
    priority: "Medium",
    acceptance: "Authorized users can view and maintain agreement records.",
  },
  {
    id: "FR-015",
    module: "Inspection Management",
    requirement: "The system shall support recording inspection information and the condition of quarters.",
    actor: "Inspection Officer",
    priority: "Medium",
    acceptance: "Inspection details and identified issues are stored against the relevant unit.",
  },
  {
    id: "FR-016",
    module: "Maintenance Management",
    requirement: "The system shall allow authorized users to record and monitor maintenance requests.",
    actor: "Employee / Admin",
    priority: "Medium",
    acceptance: "Requests can be created, assigned and updated with a progress status.",
  },
  {
    id: "FR-017",
    module: "Rental Management",
    requirement: "The system shall maintain rental-related information for allocated quarters.",
    actor: "Finance / Authorized Admin",
    priority: "High",
    acceptance: "Rental details are linked to the relevant allocation and employee record.",
  },
  {
    id: "FR-018",
    module: "Payroll Deduction",
    requirement: "The system shall support recording and reviewing rental deduction information.",
    actor: "Finance / Payroll",
    priority: "High",
    acceptance: "Authorized finance users can review deduction records and their status.",
  },
  {
    id: "FR-019",
    module: "Notifications",
    requirement: "The system shall display relevant notifications about application updates and other recorded events.",
    actor: "Employee / Admin",
    priority: "Medium",
    acceptance: "Relevant users can view notifications associated with their account or role.",
  },
  {
    id: "FR-020",
    module: "Reports and Analytics",
    requirement: "The system shall provide authorized users with reports based on available quarters and application records.",
    actor: "Admin / Management",
    priority: "Medium",
    acceptance: "Authorized users can filter and view relevant summary information.",
  },
  {
    id: "FR-021",
    module: "Audit Trail",
    requirement: "The system shall maintain records of relevant user activities and important changes.",
    actor: "Admin / Auditor",
    priority: "High",
    acceptance: "Authorized reviewers can inspect recorded activity history.",
  },
  {
    id: "FR-022",
    module: "Document Management",
    requirement: "The system shall support storing and retrieving relevant quarters-related documents.",
    actor: "Employee / Admin",
    priority: "Medium",
    acceptance: "Authorized users can view documents permitted by their access rights.",
  },
];

function FunctionalRequirements() {
  const [query, setQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState("All Modules");
  const [priorityFilter, setPriorityFilter] = useState("All Priorities");

  const modules = ["All Modules", ...Array.from(new Set(functionalRequirements.map((r) => r.module)))];

  const filtered = functionalRequirements.filter((item) => {
    const text = `${item.id} ${item.module} ${item.requirement} ${item.actor} ${item.acceptance}`.toLowerCase();
    const matchesQuery = text.includes(query.toLowerCase());
    const matchesModule = moduleFilter === "All Modules" || item.module === moduleFilter;
    const matchesPriority = priorityFilter === "All Priorities" || item.priority === priorityFilter;
    return matchesQuery && matchesModule && matchesPriority;
  });

  return (
    <div>
      <SectionTitle
        eyebrow="Chapter 04"
        title="Functional Requirements"
        description="This chapter describes the functions that the SLTMOBITEL Quarters Management System is expected to provide to employees, administrators and authorized management users."
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <InfoCard icon={ClipboardList} title="Total Requirements" color="blue">
          <div className="text-2xl font-extrabold text-[#092C50]">{functionalRequirements.length}</div>
          <p>Documented functional requirement entries.</p>
        </InfoCard>
        <InfoCard icon={ShieldCheck} title="High Priority" color="green">
          <div className="text-2xl font-extrabold text-[#092C50]">
            {functionalRequirements.filter((r) => r.priority === "High").length}
          </div>
          <p>Requirements marked as high priority in this draft.</p>
        </InfoCard>
        <InfoCard icon={Layers} title="System Modules" color="purple">
          <div className="text-2xl font-extrabold text-[#092C50]">{modules.length - 1}</div>
          <p>Functional areas represented in this list.</p>
        </InfoCard>
      </div>

      <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative md:col-span-1">
            <Search className="absolute left-3 top-3 text-slate-400" size={17} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search requirements..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#0877B9] focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0877B9]"
          >
            {modules.map((module) => <option key={module}>{module}</option>)}
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0877B9]"
          >
            {["All Priorities", "High", "Medium", "Low"].map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </select>
        </div>
        <div className="mt-3 text-xs text-slate-500">
          Showing <strong>{filtered.length}</strong> of {functionalRequirements.length} requirements
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((item) => (
          <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-[#092C50] px-2.5 py-1 text-xs font-bold text-white">
                  {item.id}
                </span>
                <span className="text-sm font-bold text-[#092C50]">{item.module}</span>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                item.priority === "High"
                  ? "bg-rose-50 text-rose-700"
                  : item.priority === "Medium"
                  ? "bg-amber-50 text-amber-700"
                  : "bg-slate-100 text-slate-600"
              }`}>
                {item.priority} Priority
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-700">{item.requirement}</p>
            <div className="mt-3 grid gap-3 border-t border-slate-100 pt-3 md:grid-cols-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Primary Actor</div>
                <div className="mt-1 text-sm text-slate-600">{item.actor}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Acceptance Criteria</div>
                <div className="mt-1 text-sm text-slate-600">{item.acceptance}</div>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <SearchCheck className="mx-auto mb-3 text-slate-400" size={30} />
            <div className="font-bold text-[#092C50]">No requirements found</div>
            <p className="mt-1 text-sm text-slate-500">Change the search text or filters.</p>
            <button
              onClick={() => {
                setQuery("");
                setModuleFilter("All Modules");
                setPriorityFilter("All Priorities");
              }}
              className="mt-3 rounded-lg bg-[#092C50] px-4 py-2 text-xs font-bold text-white"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex gap-2">
          <CircleHelp className="shrink-0 text-amber-700" size={18} />
          <div>
            <div className="text-sm font-bold text-amber-900">Requirement validation note</div>
            <p className="mt-1 text-xs leading-5 text-amber-800">
              These entries summarize functions described in the supplied
              project report. Confirm them against approved SLT policy and the
              implemented system before treating them as an acceptance baseline.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   CHAPTER CONTENT
   ========================================================= */

function ChapterContent({ id }: { id: string }) {
  switch (id) {
    case "doc-control":
      return (
        <>
          <SectionTitle
            eyebrow="Documentation"
            title="Document Control"
            description="Reference information for this online guide and the supplied 57-page QMS project report."
          />
          <DataTable
            headers={["Field", "Details"]}
            rows={[
              ["System Name", "SLTMOBITEL Quarters Management System"],
              ["Source Document", "Sri Lanka Telecom Quarters Management System (QMS – SLT) project report"],
              ["Source Coverage", "57 pages; Employee Portal and Admin Portal, workflows, module descriptions and UI figures"],
              ["Prepared For", "Sri Lanka Telecom (SLT)"],
              ["Project Supervisor", "Kalindu Lakshan"],
              [
                "Project Team",
                <div key="team" className="space-y-1">
                  <div>Raminthi Nevanja</div>
                  <div>Kaveesha Adithya</div>
                </div>
              ],
              ["Guide Status", "Reference guide based on the supplied project report"],
            ]}
          />
          <SectionTitle
            eyebrow="Version History"
            title="Revision Records"
            description="Source and scope of this documentation view."
          />
          <DataTable
            headers={["Record", "Description", "Status"]}
            rows={[
              ["Source", "Sri Lanka Telecom Quarters Management System project report", "Reference"],
              ["Online guide", "Portal modules, report-based workflow and rental categories", "Updated"],
            ]}
          />
          <InfoCard icon={CircleHelp} title="How to use this guide" color="orange">
            The source report describes a proposed system and Figma-designed portal
            interfaces. This guide summarizes that design reference; it does not
            confirm that every screen, policy, integration or workflow is live
            in a production environment. Confirm operational rules with SLT
            before use.
          </InfoCard>
        </>
      );

    case "chap1":
      return (
        <>
          <SectionTitle
            eyebrow="Chapter 01"
            title="Introduction"
            description="Introduction to the purpose, scope and background of the Quarters Management System."
          />
          <div className="grid gap-4 md:grid-cols-2">
            <InfoCard icon={BookOpen} title="Purpose">
              The purpose of this system is to provide a centralized digital
              platform to manage SLT quarters information, employee applications,
              approval activities, allocations and related administration.
            </InfoCard>
            <InfoCard icon={Building2} title="Background" color="green">
              Managing quarters information involves employee details, property
              records, availability, application documents, approvals and
              allocation records. A centralized system can help organize these
              activities and improve visibility.
            </InfoCard>
            <InfoCard icon={ClipboardList} title="Objectives">
              <ul className="list-disc space-y-1 pl-5">
                <li>Centralize information about SLT-owned and rented accommodation.</li>
                <li>Simplify quarters applications and support allocation management.</li>
                <li>Organize maintenance requests and progress tracking.</li>
                <li>Improve property and inventory management.</li>
                <li>Improve access to accommodation records and communication.</li>
              </ul>
            </InfoCard>
            <InfoCard icon={Users} title="Target Users" color="purple">
              Employees, HR / ER & IR officers, regional officers, management
              approvers, finance and payroll users, and system administrators.
            </InfoCard>
          </div>
        </>
      );

    case "chap2":
      return (
        <>
          <SectionTitle
            eyebrow="Chapter 02"
            title="System Overview"
            description="Overview of the main portals, system modules and their relationship."
          />
          <div className="grid gap-4 md:grid-cols-2">
            <InfoCard icon={Monitor} title="Employee Portal" color="green">
              Employees can explore available quarters, review relevant details,
              submit applications, track progress, view notifications and access
              information related to their allocations.
            </InfoCard>
            <InfoCard icon={LayoutDashboard} title="Admin Portal">
              Authorized officers can manage quarters records, review
              applications, process approval stages, maintain allocation
              information and access administrative reports.
            </InfoCard>
          </div>
          <div className="mt-6">
            <ArchitectureDiagram />
          </div>
          <div className="mt-6">
            <RoleDiagram />
          </div>
        </>
      );

    case "chap3":
      return (
        <>
          <SectionTitle
            eyebrow="Chapter 03"
            title="System Scope and Boundaries"
            description="The report defines two connected portals for SLT-owned and rented accommodation management."
          />
          <div className="grid gap-4 md:grid-cols-2">
            <InfoCard icon={CheckCircle2} title="Included in Scope" color="green">
              <ul className="list-disc space-y-2 pl-5">
                <li>Property, quarter, unit and inventory records.</li>
                <li>Employee quarters discovery, applications and status tracking.</li>
                <li>Approval, waiting-list and allocation management.</li>
                <li>Accommodation, agreement and rental information.</li>
                <li>Rental deductions, payroll and reconciliation.</li>
                <li>Maintenance and renovation requests.</li>
                <li>Notifications, reports, access control and audit logs.</li>
              </ul>
            </InfoCard>
            <InfoCard icon={CircleHelp} title="What the report does not establish" color="orange">
              <ul className="list-disc space-y-2 pl-5">
                <li>Production deployment status or live system behavior.</li>
                <li>Database schema, APIs or infrastructure implementation.</li>
                <li>Final authority for approval and policy decisions.</li>
                <li>Whether payroll or email integrations are operational.</li>
                <li>Operational service levels and records-retention periods.</li>
              </ul>
            </InfoCard>
          </div>
          <p className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs leading-5 text-blue-900">
            The report states that Figma was used to represent portal layouts,
            navigation and intended functionality. Treat these descriptions as
            design references unless separately confirmed against a live system.
          </p>
        </>
      );

    case "chap4":
      return <FunctionalRequirements />;

    case "chap5":
      return (
        <>
          <SectionTitle
            eyebrow="Chapter 05"
            title="Non-Functional Requirements"
            description="Quality attributes and operational expectations for the system."
          />
          <DataTable
            headers={["ID", "Category", "Requirement"]}
            rows={[
              ["NFR-001", "Performance", "Common pages should load within an acceptable response time under expected usage."],
              ["NFR-002", "Security", "Access to system functions should be controlled through authentication and authorization."],
              ["NFR-003", "Usability", "The interface should be understandable and consistent for different user roles."],
              ["NFR-004", "Availability", "The system should be available according to the agreed operational requirements."],
              ["NFR-005", "Reliability", "The system should preserve valid records and handle errors appropriately."],
              ["NFR-006", "Maintainability", "The application should be structured so that authorized developers can maintain it."],
              ["NFR-007", "Compatibility", "The interface should support agreed modern browsers and screen sizes."],
              ["NFR-008", "Auditability", "Important actions should be recorded where required."],
              ["NFR-009", "Backup", "Database and document backup procedures should be defined."],
              ["NFR-010", "Accessibility", "The interface should support readable text, keyboard navigation and clear contrast."],
            ]}
          />
          <p className="mt-3 text-xs text-slate-500">
            Numerical service-level targets should be agreed with the responsible
            technical and business stakeholders.
          </p>
        </>
      );

    case "chap6":
      return (
        <>
          <SectionTitle
            eyebrow="Chapter 06"
            title="Business Processes and Workflows"
            description="Illustration of the major business processes supported by the system."
          />
          <ApprovalDiagram />
          <div className="mt-6">
            <QuartersLifecycleDiagram />
          </div>
        </>
      );

    case "chap7":
      return (
        <>
          <SectionTitle
            eyebrow="Chapter 07"
            title="User Roles and Responsibilities"
            description="Role overview and expected responsibilities within the system."
          />
          <RoleDiagram />
          <DataTable
            headers={["Role", "Main Responsibilities", "Access Consideration"]}
            rows={[
              ["Employee", "Explore quarters, submit applications and track status.", "Own profile and permitted employee features."],
              ["HR / ER & IR", "Review employee information and application details.", "Authorized HR functions."],
              ["Regional Officer / RTOM", "Review applications assigned to the relevant region.", "Regional scope."],
              ["DGM – ER & IR", "Perform designated management review.", "Assigned approval responsibilities."],
              ["Chief Officer", "Perform the mandatory Chief approval stage.", "Authorized Chief approval access."],
              ["Finance / Payroll", "Review rental and deduction-related information.", "Finance-related records."],
              ["System Administrator", "Manage system configuration and user access.", "Technical administration privileges."],
            ]}
          />
        </>
      );

    case "chap8":
      return (
        <>
          <SectionTitle
            eyebrow="Chapter 08"
            title="Data Management"
            description="Main information groups maintained by the Quarters Management System."
          />
          <div className="grid gap-4 md:grid-cols-3">
            <InfoCard icon={Users} title="Employee Records">
              Employee reference, profile information, department, designation
              and relevant employment information.
            </InfoCard>
            <InfoCard icon={Building2} title="Quarters Records" color="green">
              Quarter reference, location, district, region, unit details,
              facilities, condition and availability.
            </InfoCard>
            <InfoCard icon={ClipboardList} title="Application Records" color="purple">
              Application reference, employee, requested quarter, submission
              date, status, reviewer decisions and remarks.
            </InfoCard>
            <InfoCard icon={FileText} title="Agreement Records">
              Agreement reference, allocation details, relevant dates and
              associated documents.
            </InfoCard>
            <InfoCard icon={BriefcaseBusiness} title="Rental Records" color="orange">
              Rental-related information, effective dates and relevant
              deduction records.
            </InfoCard>
            <InfoCard icon={Bell} title="Notification Records">
              Notification type, recipient, message, created date and read status.
            </InfoCard>
          </div>
          <div className="mt-6">
            <DataTable
              headers={["Entity", "Purpose", "Example Relationship"]}
              rows={[
                ["Employee", "Stores employee information.", "Employee can submit applications."],
                ["Quarter", "Stores quarter information.", "A quarter contains one or more units."],
                ["Unit", "Stores individual accommodation unit information.", "Unit belongs to a quarter."],
                ["Application", "Stores an employee's application.", "Application references employee and requested unit."],
                ["Approval", "Stores review and decision records.", "Approval belongs to an application."],
                ["Allocation", "Stores approved allocation information.", "Allocation links employee and allocated unit."],
                ["Agreement", "Stores agreement information.", "Agreement references an allocation."],
                ["Rental", "Stores rental-related records.", "Rental record references an allocation."],
              ]}
            />
          </div>
        </>
      );

    case "chap9":
      return (
        <>
          <SectionTitle
            eyebrow="Chapter 09"
            title="Interface and Module Design"
            description="Main interface areas and the purpose of each module."
          />
          <DataTable
            headers={["Portal", "Report section", "Functions covered in the report"]}
            rows={[
              ["Admin", "Overview", "Dashboard, Sri Lanka Quarters Map, Analytics & Reports."],
              ["Admin", "Property & Inventory", "Quarters / Units, Property Register, Buildings, Floors, Categories, Availability, Inventory Verification and Regional Management."],
              ["Admin", "Approvals & Allocation", "Approvals, priority and approval-level configuration, Chief Approval Monitoring, workflow configuration, Waiting List and Allocation Management."],
              ["Admin", "Finance & Payroll", "Rental categories and rates, calculation preview, deduction ledger, executive and non-executive payroll, and reconciliation."],
              ["Admin", "Notifications & RTOM", "Notifications, email templates and history, and regional coordination."],
              ["Admin", "Governance & Control", "Audit Logs, Access Control, User Management and System Configuration."],
              ["Employee", "Dashboard", "Accommodation overview, application progress, maintenance requests and notifications."],
              ["Employee", "Quarters Discovery", "Available quarters, favourites, comparison, and eligibility and rental information."],
              ["Employee", "My Applications", "New applications, application history, approval tracking, Waiting List and rejected applications."],
              ["Employee", "My Accommodation", "Current accommodation, agreements and renewals, transfers, occupancy and handover."],
              ["Employee", "Finance & Payments", "Rental deductions and reports / exports."],
              ["Employee", "Maintenance", "Maintenance requests and renovation requests."],
              ["Employee", "My Documents & Settings", "Access to personal documents and account settings."],
            ]}
          />
          <p className="mt-4 text-xs leading-5 text-slate-500">
            The Admin Portal Guide and Employee Portal Guide provide module
            summaries and feature details from the corresponding report sections.
          </p>
        </>
      );

    case "chap10":
      return (
        <>
          <SectionTitle
            eyebrow="Chapter 10"
            title="Admin Portal Guide"
            description="Report-based guide to the administrative modules for managing properties, applications, allocations and accommodation operations."
          />
          <InfoCard icon={LayoutDashboard} title="Admin Portal purpose">
            The report describes a centralized web portal for maintaining
            accommodation records, reviewing employee applications, managing
            allocations and monitoring related operations.
          </InfoCard>
          <div className="mt-6">
            <DataTable
              headers={["Area", "Modules described in the report", "Purpose"]}
              rows={[
                ["Overview", "Dashboard; Sri Lanka Quarters Map; Analytics & Reports", "Monitor accommodation operations, location distribution and summary information."],
                ["Property & Inventory", "Quarters / Units; Property Register; Building and Floor Management; Categories; Availability; Inventory Verification; Regional Management", "Maintain property and unit information, classification, condition and regional records."],
                ["Approvals & Allocation", "Approvals; Allocation Priority and Approval Level Configuration; Chief Approval Monitoring; GM / Workflow Manager Config; Waiting List; Allocation Management", "Review applications, monitor approval stages and manage approved allocations."],
                ["Finance & Payroll", "Rental Category Management; Rental Percentage Configuration; Rental Calculation Preview; Deduction Ledger; Executive and Non-Executive Payroll; Payroll Reconciliation", "Configure accommodation rental rates and review related deductions and payroll records."],
                ["Notifications & RTOM", "Notifications; Email Templates & History; RTOM coordination", "Support system communications and regional coordination."],
                ["Governance & Control", "Audit Logs; Access Control; User Management; System Configuration", "Manage access, user accounts, configuration and activity records."],
              ]}
            />
          </div>
          <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
            <h3 className="font-bold text-[#092C50]">Rental categories in the report</h3>
            <DataTable
              headers={["Rental category", "Deduction rate"]}
              rows={[
                ["Non-popular Area Residence", "5%"],
                ["Normal Residence", "10%"],
                ["Husband & Wife Joint Rate", "12%"],
              ]}
            />
            <p className="text-xs leading-5 text-emerald-900">
              The report's example uses a basic salary of LKR 180,000 and a
              10% Normal Residence rate to illustrate an LKR 18,000 monthly
              deduction. It also describes effective-dated rate changes and
              back-dated rental adjustments. Confirm current rates and rules
              with SLT Finance before relying on them.
            </p>
          </div>
        </>
      );

    case "chap11":
      return (
        <>
          <SectionTitle
            eyebrow="Chapter 11"
            title="Employee Portal Guide"
            description="Report-based guide to discovering accommodation, submitting and tracking applications, and managing an existing allocation."
          />
          <InfoCard icon={Monitor} title="Employee Portal purpose" color="green">
            Employees can explore available accommodation, apply for quarters,
            monitor application and maintenance progress, and access information
            about their allocated accommodation.
          </InfoCard>
          <div className="mt-6">
            <DataTable
              headers={["Area", "Modules described in the report", "Purpose"]}
              rows={[
                ["Dashboard", "Accommodation overview", "Review application progress, accommodation details, maintenance requests and notifications."],
                ["Quarters Discovery", "Available Quarters; Favorite Quarters; Compare Quarters; Eligibility & Rental Information", "Find and evaluate accommodation options and review related eligibility and rental information."],
                ["My Applications", "New Application; Application History; Approval Tracking; Waiting List; Rejected Applications", "Submit an application and follow its progress and recorded outcome."],
                ["My Accommodation", "Current Accommodation; Agreements & Renewals; Transfer Requests; Occupancy & Handover", "Review an allocation and manage accommodation changes and handover information."],
                ["Finance & Payments", "Rental Deduction; Reports & Exports", "Review accommodation deductions and access the report/export area."],
                ["Maintenance", "Maintenance Requests; Renovation Request", "Submit accommodation work requests and monitor their progress."],
                ["My Documents & Settings", "My Documents; Settings", "Access relevant documents and manage available account settings."],
              ]}
            />
          </div>
        </>
      );

    case "chap12":
      return (
        <>
          <SectionTitle
            eyebrow="Chapter 12"
            title="Security and Access Control"
            description="Security considerations for protecting employee, quarters and application information."
          />
          <div className="grid gap-4 md:grid-cols-2">
            <InfoCard icon={Lock} title="Authentication">
              Users should authenticate before accessing protected system areas.
              Authentication procedures should follow approved organizational
              security requirements.
            </InfoCard>
            <InfoCard icon={ShieldCheck} title="Authorization" color="green">
              Permissions should be assigned according to roles and approved
              responsibilities. Sensitive functions should not be available to
              unauthorized users.
            </InfoCard>
            <InfoCard icon={GitBranch} title="Approval Integrity" color="purple">
              The system should preserve approval decisions and prevent an
              application from bypassing mandatory approval stages.
            </InfoCard>
            <InfoCard icon={ClipboardList} title="Audit Records" color="orange">
              Important activities should record relevant user, action, date
              and associated record details where required.
            </InfoCard>
          </div>
          <div className="mt-6">
            <DataTable
              headers={["Security Area", "Expected Control"]}
              rows={[
                ["User Access", "Role-based access and permission checks."],
                ["Data Protection", "Protect sensitive information during storage and transmission."],
                ["Session Management", "Use appropriate session expiry and logout controls."],
                ["Input Validation", "Validate user inputs before processing."],
                ["Audit Trail", "Record important administrative and approval actions."],
                ["Backup and Recovery", "Define backup frequency and recovery responsibilities."],
              ]}
            />
          </div>
        </>
      );

    case "chap13":
      return (
        <>
          <SectionTitle
            eyebrow="Chapter 13"
            title="Testing and Quality Assurance"
            description="Testing activities used to verify that system functions operate as expected."
          />
          <DataTable
            headers={["Test ID", "Test Area", "Expected Result"]}
            rows={[
              ["TC-001", "Login", "Authorized users can log in; invalid credentials are rejected."],
              ["TC-002", "Role Permissions", "Users cannot access unauthorized modules."],
              ["TC-003", "Quarters Inventory", "Authorized users can maintain quarters information."],
              ["TC-004", "Application Submission", "Valid applications can be submitted and assigned a reference."],
              ["TC-005", "Application Tracking", "Employees can view their application progress."],
              ["TC-006", "Approval Workflow", "Applications follow the configured approval stages."],
              ["TC-007", "Chief Approval", "Final allocation is blocked until mandatory Chief approval is recorded."],
              ["TC-008", "Allocation", "Approved applications can be allocated to eligible available units."],
              ["TC-009", "Notifications", "Relevant events generate the expected notifications."],
              ["TC-010", "Reports", "Reports display records according to the selected filters."],
            ]}
          />
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <InfoCard icon={SearchCheck} title="Functional Testing" color="green">
              Verify each system function against its requirement and acceptance criteria.
            </InfoCard>
            <InfoCard icon={ShieldCheck} title="Security Testing">
              Verify authentication, role permissions and access restrictions.
            </InfoCard>
            <InfoCard icon={Monitor} title="UI Testing" color="purple">
              Check page layouts, navigation, responsive behavior and input validation.
            </InfoCard>
            <InfoCard icon={Database} title="Data Testing" color="orange">
              Check data consistency, required fields, relationships and record updates.
            </InfoCard>
          </div>
        </>
      );

    default:
      return (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <FileText className="mx-auto mb-3 text-slate-400" size={34} />
          <h3 className="font-bold text-[#092C50]">Chapter content unavailable</h3>
          <p className="mt-2 text-sm text-slate-500">
            Select another chapter from the navigation.
          </p>
        </div>
      );
  }
}

/* =========================================================
   MAIN DOCUMENTATION HUB
   ========================================================= */

const chapters: Chapter[] = [
  {
    id: "doc-control",
    title: "Document Control",
    subtitle: "Document details and revision history",
    icon: FileText,
    content: null,
  },
  {
    id: "chap1",
    title: "Introduction",
    subtitle: "Purpose, background and objectives",
    icon: BookOpen,
    content: null,
  },
  {
    id: "chap2",
    title: "System Overview",
    subtitle: "Portals and system architecture",
    icon: LayoutDashboard,
    content: null,
  },
  {
    id: "chap3",
    title: "System Scope",
    subtitle: "Scope and system boundaries",
    icon: Layers,
    content: null,
  },
  {
    id: "chap4",
    title: "Functional Requirements",
    subtitle: "System functions and acceptance criteria",
    icon: ClipboardList,
    content: null,
  },
  {
    id: "chap5",
    title: "Non-Functional Requirements",
    subtitle: "Quality and operational requirements",
    icon: ShieldCheck,
    content: null,
  },
  {
    id: "chap6",
    title: "Business Workflows",
    subtitle: "Application and quarters processes",
    icon: Workflow,
    content: null,
  },
  {
    id: "chap7",
    title: "Roles & Responsibilities",
    subtitle: "User roles and access responsibilities",
    icon: Users,
    content: null,
  },
  {
    id: "chap8",
    title: "Data Management",
    subtitle: "Data groups and relationships",
    icon: Database,
    content: null,
  },
  {
    id: "chap9",
    title: "Interface & Modules",
    subtitle: "Portal pages and module descriptions",
    icon: Monitor,
    content: null,
  },
  {
    id: "chap10",
    title: "Admin Portal Guide",
    subtitle: "Admin modules and process details",
    icon: LayoutDashboard,
    content: null,
  },
  {
    id: "chap11",
    title: "Employee Portal Guide",
    subtitle: "Employee modules and feature details",
    icon: Users,
    content: null,
  },
  {
    id: "chap12",
    title: "Security",
    subtitle: "Access control and data protection",
    icon: Lock,
    content: null,
  },
  {
    id: "chap13",
    title: "Testing & QA",
    subtitle: "Test areas and expected results",
    icon: SearchCheck,
    content: null,
  },
];

export function SystemDocumentationHub() {
  const [activeChapter, setActiveChapter] = useState("doc-control");
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const filteredChapters = useMemo(() => {
    const value = search.toLowerCase().trim();
    if (!value) return chapters;
    return chapters.filter((chapter) =>
      `${chapter.title} ${chapter.subtitle}`.toLowerCase().includes(value)
    );
  }, [search]);

  const active = chapters.find((chapter) => chapter.id === activeChapter);
  const activeChapterIndex = chapters.findIndex((chapter) => chapter.id === activeChapter);

  const selectChapter = (id: string) => {
    setActiveChapter(id);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#F3F7FA] text-slate-800">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-content { margin: 0 !important; padding: 0 !important; }
          body { background: white !important; }
          .print-content * { break-inside: avoid; }
        }
      `}</style>

      {/* HEADER */}
      <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-[#092C50] text-white shadow-lg">
        <div className="flex h-[68px] items-center justify-between px-4 md:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
              aria-label="Toggle navigation"
            >
              {sidebarOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white font-black text-[#092C50]">
              SLT
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-wide">SLTMOBITEL</div>
              <div className="text-[10px] tracking-wider text-blue-200">
                QUARTERS MANAGEMENT SYSTEM
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <span className="rounded-full border border-white/20 px-3 py-1.5 text-xs text-blue-100">
              System Documentation
            </span>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-xl bg-[#00A878] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600"
            >
              <Printer size={15} /> Print
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px]">
        {/* MOBILE OVERLAY */}
        {sidebarOpen && (
          <button
            aria-label="Close navigation overlay"
            onClick={() => setSidebarOpen(false)}
            className="no-print fixed inset-0 z-30 bg-black/40 lg:hidden"
          />
        )}

        {/* SIDEBAR */}
        <aside className={`no-print fixed bottom-0 left-0 top-[68px] z-40 w-[290px] overflow-y-auto border-r border-slate-200 bg-white transition-transform duration-300 lg:sticky lg:top-[68px] lg:h-[calc(100vh-68px)] lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}>
          <div className="border-b border-slate-100 p-5">
            <div className="text-xs font-bold uppercase tracking-widest text-[#008B76]">
              Documentation
            </div>
            <h2 className="mt-1 text-lg font-extrabold text-[#092C50]">
              System Guide
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              SLTMOBITEL Quarters Management System
            </p>
          </div>

          <div className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chapters..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-[#0877B9]"
              />
            </div>
          </div>

          <nav className="px-3 pb-6">
            <div className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Documentation Chapters
            </div>

            {filteredChapters.map((chapter, index) => {
              const Icon = chapter.icon;
              const selected = activeChapter === chapter.id;

              return (
                <button
                  key={chapter.id}
                  onClick={() => selectChapter(chapter.id)}
                  className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                    selected
                      ? "bg-[#092C50] text-white shadow-md"
                      : "text-slate-600 hover:bg-blue-50 hover:text-[#092C50]"
                  }`}
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    selected ? "bg-white/15 text-white" : "bg-slate-100 text-[#0877B9]"
                  }`}>
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold">
                      {index === 0 ? chapter.title : `${chapter.title}`}
                    </div>
                    <div className={`mt-0.5 truncate text-[10px] ${
                      selected ? "text-blue-100" : "text-slate-400"
                    }`}>
                      {chapter.subtitle}
                    </div>
                  </div>
                  {selected && <ChevronRight size={16} />}
                </button>
              );
            })}

            {filteredChapters.length === 0 && (
              <div className="px-3 py-6 text-center text-xs text-slate-400">
                No matching chapters.
              </div>
            )}
          </nav>

          <div className="mx-4 mb-5 rounded-xl bg-gradient-to-br from-[#092C50] to-[#0877B9] p-4 text-white">
            <div className="mb-2 flex items-center gap-2">
              <BookOpen size={17} />
              <span className="text-xs font-bold">Documentation Guide</span>
            </div>
            <p className="text-[11px] leading-5 text-blue-100">
              Use the chapter navigation to explore system functions,
              requirements, workflows and technical information.
            </p>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="print-content min-w-0 flex-1 p-4 md:p-7 lg:p-9">
          <div className="mx-auto max-w-5xl">
            {/* BREADCRUMB */}
            <div className="no-print mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>Documentation</span>
              <ChevronRight size={13} />
              <span className="font-semibold text-[#0877B9]">
                {active?.title ?? "Chapter"}
              </span>
            </div>

            {/* PAGE HEADING */}
            <div className="mb-7 overflow-hidden rounded-2xl bg-gradient-to-r from-[#092C50] via-[#075B91] to-[#0877B9] p-6 text-white shadow-lg md:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-2xl">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                    SLTMOBITEL • SYSTEM DOCUMENTATION
                  </div>
                  <h1 className="text-2xl font-extrabold md:text-3xl">
                    Quarters Management System
                  </h1>
                  <p className="mt-2 text-sm leading-6 text-blue-100">
                    Functional, business and technical documentation for the
                    Employee Portal and Admin Portal.
                  </p>
                </div>
                <div className="hidden h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 md:flex">
                  <Building2 size={34} />
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <span className="rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-semibold">
                  Employee Portal
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-semibold">
                  Admin Portal
                </span>
                <span className="rounded-full bg-emerald-400/20 px-3 py-1.5 text-[10px] font-semibold text-emerald-100">
                  Report-based guide
                </span>
              </div>
            </div>

            {/* CHAPTER CONTENT */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-8">
              <ChapterContent id={activeChapter} />
            </div>

            {/* FOOTER NAVIGATION */}
            <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                disabled={chapters.findIndex((c) => c.id === activeChapter) === 0}
                onClick={() => {
                  const index = chapters.findIndex((c) => c.id === activeChapter);
                  if (index > 0) selectChapter(chapters[index - 1].id);
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous Chapter
              </button>

              <div className="text-xs text-slate-400">
                {activeChapterIndex === 0
                  ? "Document Control"
                  : `Chapter ${activeChapterIndex} of ${chapters.length - 1}`}
              </div>

              <button
                disabled={chapters.findIndex((c) => c.id === activeChapter) === chapters.length - 1}
                onClick={() => {
                  const index = chapters.findIndex((c) => c.id === activeChapter);
                  if (index < chapters.length - 1) selectChapter(chapters[index + 1].id);
                }}
                className="flex items-center gap-2 rounded-xl bg-[#092C50] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#0877B9] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next Chapter <ArrowRight size={14} />
              </button>
            </div>

            <div className="mt-7 border-t border-slate-200 pt-5 text-center text-[10px] leading-5 text-slate-400">
              SLTMOBITEL Quarters Management System • System Documentation
              <br />
              Reference: Sri Lanka Telecom Quarters Management System project report.
              Confirm live system behavior and policy with SLT.
            </div>
          </div>
        </main>
      </div>

      {/* MOBILE PRINT BUTTON */}
      <button
        onClick={() => window.print()}
        className="no-print fixed bottom-5 right-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#00A878] text-white shadow-xl sm:hidden"
        aria-label="Print documentation"
      >
        <Printer size={19} />
      </button>
    </div>
  );
}

export default SystemDocumentationHub;
