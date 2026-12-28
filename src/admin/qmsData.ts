export type QuarterCategory = "Category A" | "Category B" | "Category C" | "Category D";
export type QuarterStatus = "Available" | "Occupied" | "Under Maintenance" | "Unfit for Occupation" | "Reserved" | "Pending Handover";

export const categoryColors: Record<QuarterCategory, string> = {
  "Category A": "#2563EB",
  "Category B": "#10B981",
  "Category C": "#F97316",
  "Category D": "#8B5CF6",
};

export const statusBorderColors: Record<QuarterStatus, string> = {
  Available: "#059669",
  Occupied: "#1D4ED8",
  "Under Maintenance": "#D97706",
  "Unfit for Occupation": "#DC2626",
  Reserved: "#7C3AED",
  "Pending Handover": "#0D9488",
};

export type Quarter = {
  id: number;
  name: string;
  reference: string;
  district: string;
  region: string;
  rtom: string;
  address: string;
  units: number;
  available: number;
  occupied: number;
  category: QuarterCategory;
  status: QuarterStatus;
  condition: "Good" | "Needs Maintenance" | "Under Renovation" | "Unfit for Occupation";
  verified: string;
  verifiedBy?: string;
  verificationStatus: "Verified" | "Pending Verification" | "Overdue";
  lat: number;
  lng: number;
  propertyType?: string;
  ownership?: "SLT Owned" | "Rented" | "Official Lease";
  notes?: string;
  floorAreaSqFt?: number;
  constructionYear?: number;
};

export type Row = Record<string, string> & { id: string };

export const localDate = (offset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Colombo" }).format(date);
};

export const dateLabel = (value: string) =>
  value && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`))
    : value;

export const money = (amount: number) =>
  new Intl.NumberFormat("en-LK", { currency: "LKR", style: "currency", maximumFractionDigits: 0 }).format(amount);

export const initialQuarters: Quarter[] = [
  {
    id: 1, name: "Colombo Executive Staff Quarters", reference: "SLT-Q-001",
    district: "Colombo", region: "Western", rtom: "Colombo HQ",
    address: "Lotus Road, Colombo 03, Western Province", units: 24,
    available: 6, occupied: 15, category: "Category A", status: "Occupied",
    condition: "Good", verified: localDate(-12), verifiedBy: "Anusha Rodrigo (RTOM)", verificationStatus: "Verified",
    lat: 6.906, lng: 79.853, propertyType: "Multi-Storey Quarters Complex", ownership: "SLT Owned",
    floorAreaSqFt: 1450, constructionYear: 2014, notes: "Central Executive Quarters for Senior Staff & Management."
  },
  {
    id: 2, name: "Negombo Regional Quarters", reference: "SLT-Q-002",
    district: "Gampaha", region: "Western", rtom: "Negombo",
    address: "Main Street, Negombo, Gampaha District", units: 12,
    available: 4, occupied: 7, category: "Category B", status: "Available",
    condition: "Good", verified: localDate(-8), verifiedBy: "K. L. Perera (RTOM)", verificationStatus: "Verified",
    lat: 7.208, lng: 79.835, propertyType: "Residential Building", ownership: "SLT Owned",
    floorAreaSqFt: 1100, constructionYear: 2017, notes: "Near Negombo Telecom Exchange and Regional Office."
  },
  {
    id: 3, name: "Kandy Hillside Staff Quarters", reference: "SLT-Q-003",
    district: "Kandy", region: "Central", rtom: "Kandy",
    address: "Peradeniya Road, Kandy, Central Province", units: 18,
    available: 3, occupied: 13, category: "Category A", status: "Occupied",
    condition: "Good", verified: localDate(-25), verifiedBy: "Kasun Jayasinghe (RTOM)", verificationStatus: "Verified",
    lat: 7.290, lng: 80.633, propertyType: "Twin Bungalow Quarters", ownership: "SLT Owned",
    floorAreaSqFt: 1350, constructionYear: 2012, notes: "Accommodates Central Regional engineering staff."
  },
  {
    id: 4, name: "Galle Fort View Staff Quarters", reference: "SLT-Q-004",
    district: "Galle", region: "Southern", rtom: "Galle",
    address: "Station Road, Galle, Southern Province", units: 10,
    available: 2, occupied: 6, category: "Category C", status: "Under Maintenance",
    condition: "Needs Maintenance", verified: localDate(-45), verifiedBy: "M. N. Ahamed", verificationStatus: "Pending Verification",
    lat: 6.053, lng: 80.221, propertyType: "Staff Apartments", ownership: "SLT Owned",
    floorAreaSqFt: 920, constructionYear: 2008, notes: "Water supply line overhaul under execution."
  },
  {
    id: 5, name: "Jaffna Town Staff Quarters", reference: "SLT-Q-005",
    district: "Jaffna", region: "Northern", rtom: "Jaffna",
    address: "Hospital Road, Jaffna, Northern Province", units: 14,
    available: 6, occupied: 7, category: "Category B", status: "Available",
    condition: "Good", verified: localDate(-5), verifiedBy: "T. Thiruchelvam", verificationStatus: "Verified",
    lat: 9.661, lng: 80.025, propertyType: "Residential Complex", ownership: "SLT Owned",
    floorAreaSqFt: 1050, constructionYear: 2019, notes: "Newly renovated post-transmission project upgrade."
  },
  {
    id: 6, name: "Kurunegala Lake Round Quarters", reference: "SLT-Q-006",
    district: "Kurunegala", region: "North Western", rtom: "Kurunegala",
    address: "Lake Round Road, Kurunegala, North Western Province", units: 16,
    available: 0, occupied: 13, category: "Category D", status: "Unfit for Occupation",
    condition: "Unfit for Occupation", verified: localDate(-65), verifiedBy: "S. Wickramasinghe", verificationStatus: "Overdue",
    lat: 7.486, lng: 80.364, propertyType: "Legacy Staff Quarters", ownership: "SLT Owned",
    floorAreaSqFt: 850, constructionYear: 1998, notes: "Structural integrity assessment required before re-allocation."
  },
  {
    id: 7, name: "Batticaloa Coast Quarters", reference: "SLT-Q-007",
    district: "Batticaloa", region: "Eastern", rtom: "Batticaloa",
    address: "Bar Road, Batticaloa, Eastern Province", units: 11,
    available: 3, occupied: 7, category: "Category C", status: "Reserved",
    condition: "Good", verified: localDate(-14), verifiedBy: "F. Rizna Ismail", verificationStatus: "Verified",
    lat: 7.710, lng: 81.692, propertyType: "Single Storey Units", ownership: "SLT Owned",
    floorAreaSqFt: 980, constructionYear: 2016, notes: "Two units reserved for upcoming fiber rollout team."
  },
  {
    id: 8, name: "Anuradhapura Heritage Quarters", reference: "SLT-Q-008",
    district: "Anuradhapura", region: "North Central", rtom: "Anuradhapura",
    address: "Maithripala Senanayake Mawatha, Anuradhapura", units: 15,
    available: 5, occupied: 9, category: "Category B", status: "Available",
    condition: "Good", verified: localDate(-18), verifiedBy: "W. Bandara", verificationStatus: "Verified",
    lat: 8.311, lng: 80.403, propertyType: "Staff Housing Scheme", ownership: "SLT Owned",
    floorAreaSqFt: 1150, constructionYear: 2015, notes: "Regional Operations staff housing."
  },
];

const employees: Row[] = [
  { id: "SLT-10452", name: "Nadeesha Perera", designation: "Network Engineer", department: "Network Operations", region: "Western", rtom: "Colombo HQ", grade: "Executive", payrollGroup: "Executive Payroll", nic: "882341098V", phone: "071-2345678", email: "nadeesha.p@slt.lk", status: "Accommodated", facilityType: "SLT Quarters", allocatedUnit: "SLT-Q-001-U01" },
  { id: "SLT-11830", name: "Kasun Jayasinghe", designation: "Regional Technical Officer", department: "Field Operations", region: "Central", rtom: "Kandy", grade: "Non-Executive", payrollGroup: "Non-Executive Payroll", nic: "914563821V", phone: "077-3456789", email: "kasun.j@slt.lk", status: "Accommodated", facilityType: "SLT Quarters", allocatedUnit: "SLT-Q-003-U02" },
  { id: "SLT-12674", name: "Tharushi Fernando", designation: "Customer Service Executive", department: "Customer Experience", region: "Southern", rtom: "Galle", grade: "Non-Executive", payrollGroup: "Non-Executive Payroll", nic: "945678123V", phone: "071-9876543", email: "tharushi.f@slt.lk", status: "Awaiting allocation", facilityType: "Rent Allowance", allocatedUnit: "None" },
  { id: "SLT-10911", name: "Arun Sivakumar", designation: "Transmission Technician", department: "Network Operations", region: "Northern", rtom: "Jaffna", grade: "Non-Executive", payrollGroup: "Non-Executive Payroll", nic: "891234567V", phone: "076-5432109", email: "arun.s@slt.lk", status: "Accommodated", facilityType: "SLT Quarters", allocatedUnit: "SLT-Q-005-U01" },
  { id: "SLT-13126", name: "Fathima Rizna Ismail", designation: "Planning Officer", department: "Regional Planning", region: "Eastern", rtom: "Batticaloa", grade: "Executive", payrollGroup: "Executive Payroll", nic: "936789012V", phone: "077-8901234", email: "rizna.i@slt.lk", status: "Awaiting allocation", facilityType: "Rented House", allocatedUnit: "None" },
  { id: "SLT-14210", name: "Dinesh Chandimal", designation: "Senior Manager - Transmission", department: "Core Network", region: "Western", rtom: "Colombo HQ", grade: "Executive", payrollGroup: "Executive Payroll", nic: "841209876V", phone: "071-1122334", email: "dinesh.c@slt.lk", status: "Accommodated", facilityType: "SLT Quarters", allocatedUnit: "SLT-Q-001-U03" },
  { id: "SLT-15004", name: "Anil Gunawardena", designation: "DGM - Enterprise Solutions", department: "Enterprise Business", region: "Western", rtom: "Colombo HQ", grade: "Executive", payrollGroup: "Executive Payroll", nic: "790123456V", phone: "077-2233445", email: "anil.g@slt.lk", status: "Accommodated", facilityType: "SLT Quarters", allocatedUnit: "SLT-Q-001-U05" },
];

export function seed(quarters: Quarter[]) {
  const units: Row[] = quarters.flatMap((q) =>
    Array.from({ length: q.units }, (_, k) => {
      const uNo = String(k + 1).padStart(2, "0");
      const isOccupied = k < q.occupied;
      const isAvailable = !isOccupied && k < q.occupied + q.available;
      const uStatus = isOccupied ? "Occupied" : isAvailable ? "Available" : q.status === "Reserved" ? "Reserved" : "Under Maintenance";
      return {
        id: `${q.reference}-U${uNo}`,
        property: q.name,
        propertyId: q.reference,
        region: q.region,
        rtom: q.rtom,
        district: q.district,
        category: q.category,
        floor: k < 3 ? "Ground Floor" : k < 7 ? "First Floor" : `Floor ${Math.ceil((k - 2) / 4)}`,
        type: q.category === "Category A" ? "Three-bedroom Suite" : q.category === "Category B" ? "Two-bedroom Apartment" : "Single Room Unit",
        status: uStatus,
        condition: isAvailable ? "Good" : q.condition,
        floorAreaSqFt: String(q.category === "Category A" ? 1200 : q.category === "Category B" ? 900 : 650),
        beds: q.category === "Category A" ? "3" : "2",
        chairs: "4",
        tables: "2",
        cupboards: "2",
        fans: "3",
        equipment: "AC, LED Lights, Water Heater, Refrigerator",
        lastVerified: q.verified,
      };
    })
  );

  const allocations: Row[] = [
    { id: "AL-101", employee: employees[0].name, employeeId: employees[0].id, region: employees[0].region, property: quarters[0].name, unit: "SLT-Q-001-U01", date: localDate(-180), status: "Current", end: "", agreementId: "AGR-058" },
    { id: "AL-102", employee: employees[1].name, employeeId: employees[1].id, region: employees[1].region, property: quarters[2].name, unit: "SLT-Q-003-U02", date: localDate(-120), status: "Current", end: "", agreementId: "AGR-059" },
    { id: "AL-103", employee: employees[3].name, employeeId: employees[3].id, region: employees[3].region, property: quarters[4].name, unit: "SLT-Q-005-U01", date: localDate(-90), status: "Current", end: "", agreementId: "AGR-060" },
    { id: "AL-104", employee: employees[5].name, employeeId: employees[5].id, region: employees[5].region, property: quarters[0].name, unit: "SLT-Q-001-U03", date: localDate(-300), status: "Current", end: "", agreementId: "AGR-061" },
    { id: "AL-098", employee: "Chaminda Silva", employeeId: "SLT-09845", region: "Western", property: quarters[1].name, unit: "SLT-Q-002-U02", date: localDate(-450), end: localDate(-30), status: "Ended", agreementId: "AGR-052" },
  ];

  const agreements: Row[] = [
    { id: "AGR-058", employee: employees[0].name, employeeId: employees[0].id, property: quarters[0].name, unit: "SLT-Q-001-U01", date: localDate(-180), end: localDate(185), status: "Active", document: "AGR-SLT-Q001-U01.pdf", renewalStatus: "Not Due", terms: "Standard SLT Executive Accommodation Agreement. 10% monthly payroll deduction." },
    { id: "AGR-059", employee: employees[1].name, employeeId: employees[1].id, property: quarters[2].name, unit: "SLT-Q-003-U02", date: localDate(-120), end: localDate(15), status: "Expiring", document: "AGR-SLT-Q003-U02.pdf", renewalStatus: "Renewal Pending", terms: "Standard Non-Executive Quarters Lease. 12% salary deduction." },
    { id: "AGR-060", employee: employees[3].name, employeeId: employees[3].id, property: quarters[4].name, unit: "SLT-Q-005-U01", date: localDate(-90), end: localDate(275), status: "Active", document: "AGR-SLT-Q005-U01.pdf", renewalStatus: "Not Due", terms: "Technical Staff Accommodated Unit." },
    { id: "AGR-061", employee: employees[5].name, employeeId: employees[5].id, property: quarters[0].name, unit: "SLT-Q-001-U03", date: localDate(-300), end: localDate(65), status: "Active", document: "AGR-SLT-Q001-U03.pdf", renewalStatus: "Under Review", terms: "Senior Executive Housing Agreement." },
  ];

  const applications: Row[] = [
    { id: "APP-245", employee: employees[2].name, employeeId: employees[2].id, region: "Southern", rtom: "Galle", requestedCategory: "Category C", requestedLocation: "Galle", date: localDate(-3), priorityScore: "84/100", serviceYears: "6.5", transferReason: "Inter-regional Transfer", distanceKm: "125", familyMembers: "3", currentStage: "Supervisor Recommendation", currentApprover: "Immediate Supervisor (Galle)", recommendation: "Recommended for Priority 1 Allocation", status: "Under Review", notes: "Officer transferred from Matara due to network expansion." },
    { id: "APP-244", employee: employees[4].name, employeeId: employees[4].id, region: "Eastern", rtom: "Batticaloa", requestedCategory: "Category B", requestedLocation: "Batticaloa", date: localDate(-7), priorityScore: "78/100", serviceYears: "4.0", transferReason: "On-Call Emergency Duty", distanceKm: "90", familyMembers: "2", currentStage: "DGM Approval", currentApprover: "DGM - ER & IR", recommendation: "Recommended by RTOM Batticaloa", status: "Pending Approval", notes: "Emergency duty requirement for regional fiber monitoring." },
    { id: "APP-243", employee: "Nuwan Kaluarachchi", employeeId: "SLT-13980", region: "Western", rtom: "Colombo HQ", requestedCategory: "Category A", requestedLocation: "Colombo", date: localDate(-12), priorityScore: "92/100", serviceYears: "11.0", transferReason: "Executive Promotion", distanceKm: "160", familyMembers: "4", currentStage: "Allocation Pending", currentApprover: "ER & IR Business Owner", recommendation: "Approved by DGM & ER Owner", status: "Approved", notes: "Eligible for Category A Executive Quarters in Colombo." },
    { id: "APP-242", employee: "S. Mahendran", employeeId: "SLT-11420", region: "Northern", rtom: "Jaffna", requestedCategory: "Category B", requestedLocation: "Jaffna", date: localDate(-20), priorityScore: "65/100", serviceYears: "3.2", transferReason: "Personal Request", distanceKm: "45", familyMembers: "1", currentStage: "Returned for Information", currentApprover: "Immediate Supervisor", recommendation: "Return for supporting proof of permanent residence", status: "Returned for Correction", notes: "Missing proof of distance from permanent residence." },
  ];

  const approvalMatrix: Row[] = [
    { id: "AM-01", role: "Immediate Supervisor", scope: "Initial Application Review", delegatedAuthority: "Verify Details & Recommend", SLAHours: "48", status: "Active" },
    { id: "AM-02", role: "RTOM / Regional Officer", scope: "Regional Quarters Inventory & Eligibility", delegatedAuthority: "Recommend Regional Allocation", SLAHours: "72", status: "Active" },
    { id: "AM-03", role: "ER & IR - Business Owner", scope: "Central Priority Assessment & Waiting List", delegatedAuthority: "Approve Allocation & Issue Offer", SLAHours: "96", status: "Active" },
    { id: "AM-04", role: "DGM - ER & IR", scope: "Executive & Exceptional Quarters Allocations", delegatedAuthority: "Final Authority for Grade A/B Exceptions", SLAHours: "120", status: "Active" },
    { id: "AM-05", role: "GM / Chief Officer / COO", scope: "Policy Overrides & Executive Requests", delegatedAuthority: "Executive Committee Level Approvals", SLAHours: "144", status: "Active" },
  ];

  const delegations: Row[] = [
    { id: "DEL-01", primaryApprover: "Anusha Rodrigo (ER Owner)", delegatedApprover: "Dilhan Wijesinghe (Manager ER)", startDate: localDate(-5), endDate: localDate(10), reason: "Official Duty Travel to Kandy Regional Office", scope: "Western Region Approvals", status: "Active" },
    { id: "DEL-02", primaryApprover: "Kasun Jayasinghe (RTOM Kandy)", delegatedApprover: "T. Wickremesinghe (Deputy RTOM)", startDate: localDate(-20), endDate: localDate(-2), reason: "Annual Leave", scope: "Central Region Inspections", status: "Completed" },
  ];

  const waitingList: Row[] = [
    { id: "WL-01", employee: employees[2].name, employeeId: employees[2].id, requestedDistrict: "Galle", requestedCategory: "Category C", priorityPoints: "84", waitingDurationDays: "24", currentPosition: "1", status: "Priority 1 - Unit Match Pending" },
    { id: "WL-02", employee: employees[4].name, employeeId: employees[4].id, requestedDistrict: "Batticaloa", requestedCategory: "Category B", priorityPoints: "78", waitingDurationDays: "45", currentPosition: "2", status: "Priority 2 - Under Review" },
    { id: "WL-03", employee: "Kamal Wickramasinghe", employeeId: "SLT-14520", requestedDistrict: "Kandy", requestedCategory: "Category B", priorityPoints: "71", waitingDurationDays: "60", currentPosition: "3", status: "Priority 3 - Waiting Unit Vacancy" },
  ];

  const handovers: Row[] = [
    { id: "HND-012", employee: "Chaminda Silva", employeeId: "SLT-09845", quarter: quarters[1].name, unit: "SLT-Q-002-U02", vacationNoticeDate: localDate(-45), actualVacationDate: localDate(-30), inspectionOfficer: "K. L. Perera (RTOM Negombo)", fittingsChecklist: "All 14 items verified OK", utilityBillsCleared: "Yes (Electricity & Water receipts submitted)", damageAssessmentLKR: "0", keyReturned: "Yes", possessionAccepted: "Yes", unitStatusAfterHandover: "Available", status: "Completed & Verified" },
    { id: "HND-013", employee: "Nimal Siripala", employeeId: "SLT-08912", quarter: quarters[3].name, unit: "SLT-Q-004-U04", vacationNoticeDate: localDate(-10), actualVacationDate: localDate(5), inspectionOfficer: "M. N. Ahamed (RTOM Galle)", fittingsChecklist: "Pending Physical Walkthrough", utilityBillsCleared: "Pending Final Receipt", damageAssessmentLKR: "Est. LKR 12,500 (Balcony Lock Repair)", keyReturned: "Pending", possessionAccepted: "No", unitStatusAfterHandover: "Pending Handover", status: "Inspection Scheduled" },
  ];

  const rentalCalculations: Row[] = [
    { id: "RC-101", employee: employees[0].name, employeeId: employees[0].id, grade: "Executive", grossSalary: "285,000", approvedRatePct: "10%", calculatedRentLKR: "28,500", calculationBasis: "Approved SLT Policy - 10% of Basic", effectiveDate: localDate(-180), status: "Active Rate" },
    { id: "RC-102", employee: employees[1].name, employeeId: employees[1].id, grade: "Non-Executive", grossSalary: "145,000", approvedRatePct: "12%", calculatedRentLKR: "17,400", calculationBasis: "Approved SLT Policy - 12% Non-Exec Rate", effectiveDate: localDate(-120), status: "Active Rate" },
    { id: "RC-103", employee: employees[3].name, employeeId: employees[3].id, grade: "Non-Executive", grossSalary: "120,000", approvedRatePct: "12%", calculatedRentLKR: "14,400", calculationBasis: "Approved SLT Policy - 12% Non-Exec Rate", effectiveDate: localDate(-90), status: "Active Rate" },
  ];

  const deductionLedger: Row[] = [
    { id: "DED-2025-03-01", employee: employees[0].name, employeeId: employees[0].id, payrollGroup: "Executive Payroll", period: "2025-03", expectedDeduction: "28,500", submittedDeduction: "28,500", postedDeduction: "28,500", actualDeduction: "28,500", variance: "0", obReference: "OB-EXEC-202503-091", postingStatus: "Posted & Reconciled", date: localDate(-15) },
    { id: "DED-2025-03-02", employee: employees[1].name, employeeId: employees[1].id, payrollGroup: "Non-Executive Payroll", period: "2025-03", expectedDeduction: "17,400", submittedDeduction: "17,400", postedDeduction: "17,400", actualDeduction: "17,400", variance: "0", obReference: "OB-NEXEC-202503-142", postingStatus: "Posted & Reconciled", date: localDate(-15) },
    { id: "DED-2025-03-03", employee: employees[3].name, employeeId: employees[3].id, payrollGroup: "Non-Executive Payroll", period: "2025-03", expectedDeduction: "14,400", submittedDeduction: "14,400", postedDeduction: "14,400", actualDeduction: "14,400", variance: "0", obReference: "OB-NEXEC-202503-143", postingStatus: "Posted & Reconciled", date: localDate(-15) },
    { id: "DED-2025-03-04", employee: employees[5].name, employeeId: employees[5].id, payrollGroup: "Executive Payroll", period: "2025-03", expectedDeduction: "32,000", submittedDeduction: "32,000", postedDeduction: "0", actualDeduction: "0", variance: "32,000", obReference: "OB-EXEC-202503-094", postingStatus: "Rejected by Payroll (Code 402: Account Mismatch)", date: localDate(-15) },
  ];

  const payrollReconciliation: Row[] = [
    { id: "REC-2025-03", period: "March 2025", payrollGroup: "Executive Payroll", totalExpectedLKR: "185,000", totalPostedLKR: "153,000", rejectedCount: "1", varianceLKR: "32,000", responsibleOfficer: "Executive Payroll Accountant", status: "Action Required" },
    { id: "REC-2025-03-NE", period: "March 2025", payrollGroup: "Non-Executive Payroll", totalExpectedLKR: "420,500", totalPostedLKR: "420,500", rejectedCount: "0", varianceLKR: "0", responsibleOfficer: "Non-Executive Payroll Officer", status: "Fully Reconciled" },
  ];

  const hrEvents: Row[] = [
    { id: "HRE-089", employee: employees[2].name, employeeId: employees[2].id, eventType: "Inter-regional Transfer", effectiveDate: localDate(-10), previousWorkstation: "Matara Regional Office", newWorkstation: "Galle Regional Office", accommodationReviewTask: "Review Galle Accommodation Application APP-245", taskStatus: "Under Review" },
    { id: "HRE-090", employee: employees[5].name, employeeId: employees[5].id, eventType: "Promotion to Senior Manager", effectiveDate: localDate(-30), previousWorkstation: "Colombo HQ", newWorkstation: "Colombo HQ", accommodationReviewTask: "Recalculate Rental Deduction Rate to Grade A", taskStatus: "Completed" },
    { id: "HRE-091", employee: "Sunil Wickremesinghe", employeeId: "SLT-07412", eventType: "Retirement", effectiveDate: localDate(45), previousWorkstation: "Kandy RTOM", newWorkstation: "Retired", accommodationReviewTask: "Issue Vacation Notice & Handover Schedule for Unit SLT-Q-003-U05", taskStatus: "Pending Notification" },
  ];

  const renovations: Row[] = [
    { id: "RNV-041", quarter: quarters[3].name, unit: "SLT-Q-004-U07", requestType: "Water Line & Bathroom Fitting Replacement", BOQReference: "BOQ-SLT-GALLE-2025-02", estimatedCostLKR: "145,000", approvedCostLKR: "140,000", technicalApproval: "Approved by Power & AC Division", workProgressPct: "65%", expenseRecoveryOffsetMonthly: "LKR 7,000", remainingBalanceLKR: "49,000", status: "Work in Progress" },
    { id: "RNV-038", quarter: quarters[0].name, unit: "SLT-Q-001-U08", requestType: "Electrical Wiring & DB Box Upgrade", BOQReference: "BOQ-SLT-CMB-2025-01", estimatedCostLKR: "95,000", approvedCostLKR: "95,000", technicalApproval: "Approved by Facility Management", workProgressPct: "100%", expenseRecoveryOffsetMonthly: "LKR 9,500", remainingBalanceLKR: "0", status: "Completed & Verified" },
  ];

  const maintenance: Row[] = [
    { id: "MNT-284", property: quarters[3].name, unit: "SLT-Q-004-U07", issue: "Plumbing & Leakage", priority: "High", date: localDate(-8), status: "In Progress", condition: "Needs Maintenance", inspector: "Power & AC Engineer", notes: "Repair shared water supply line and inspect pipe pressure." },
    { id: "MNT-291", property: quarters[5].name, unit: "SLT-Q-006-U14", issue: "Structural Staircase Cracks", priority: "Urgent", date: localDate(-3), status: "Inspection Required", condition: "Unfit for Occupation", inspector: "Civil Structural Team", notes: "Cracks reported on stair landing. Keep access restricted until structural sign-off." },
    { id: "MNT-265", property: quarters[0].name, unit: "SLT-Q-001-U05", issue: "Electrical DB Switchgear", priority: "Normal", date: localDate(-25), status: "Completed", condition: "Good", inspector: "Internal FM Officer", notes: "Replaced faulty capacitor and tested circuit breaker." },
    { id: "MNT-295", property: quarters[2].name, unit: "SLT-Q-003-U13", issue: "Balcony Door Lock Replacement", priority: "Normal", date: localDate(-1), status: "Submitted", condition: "Good", inspector: "RTOM Kandy", notes: "Replace worn entrance lock on service balcony." },
  ];

  const documents: Row[] = [
    { id: "DOC-501", title: "Galle Quarters Water Line BOQ Specification", category: "Renovation & BOQ", relatedEntity: "RNV-041 (SLT-Q-004)", fileSize: "2.4 MB", uploadDate: localDate(-15), uploadedBy: "Facility Management", accessLevel: "Public Admin" },
    { id: "DOC-502", title: "Executive Lease Agreement - N. Perera", category: "Agreements", relatedEntity: "AGR-058 (SLT-Q-001-U01)", fileSize: "1.1 MB", uploadDate: localDate(-180), uploadedBy: "ER & IR Owner", accessLevel: "Restricted RBAC" },
    { id: "DOC-503", title: "March 2025 Executive Payroll Deduction Advice", category: "Payroll Evidence", relatedEntity: "OB-EXEC-202503", fileSize: "3.8 MB", uploadDate: localDate(-15), uploadedBy: "Executive Payroll", accessLevel: "Finance Only" },
    { id: "DOC-504", title: "Negombo Quarter Handover Physical Inspection Report", category: "Handover Documents", relatedEntity: "HND-012 (SLT-Q-002-U02)", fileSize: "4.2 MB", uploadDate: localDate(-30), uploadedBy: "RTOM Negombo", accessLevel: "Public Admin" },
  ];

  const notifications: Row[] = [
    { id: "NTF-01", name: "New Application APP-245 Submitted for Review", source: "Applications", priority: "High", date: localDate(), status: "Unread", notes: "Tharushi Fernando submitted application for Galle Quarters.", target: "Applications" },
    { id: "NTF-02", name: "Payroll Rejection Warning for Exec Deduction OB-EXEC-094", source: "Finance & Payroll", priority: "Urgent", date: localDate(-1), status: "Unread", notes: "Deduction for D. Chandimal rejected by payroll engine.", target: "Payroll Integration" },
    { id: "NTF-03", name: "Agreement Renewal Due for AGR-059 (Kandy Quarters)", source: "Agreements", priority: "Medium", date: localDate(-2), status: "Read", notes: "Lease expires in 15 days. Initiate renewal workflow.", target: "Agreements" },
    { id: "NTF-04", name: "Inventory Verification Due for Kurunegala Quarters", source: "Property Management", priority: "High", date: localDate(-3), status: "Unread", notes: "Inspection cycle overdue by 65 days.", target: "Inventory Verification" },
  ];

  const users: Row[] = [
    { id: "USR-01", name: "Anusha Rodrigo", email: "anusha.rodrigo@slt.lk", role: "ER & IR - Business Owner", region: "All Regions", rtom: "All RTOMs", status: "Active", lastLogin: localDate() + " 08:45" },
    { id: "USR-02", name: "Kasun Jayasinghe", email: "kasun.j@slt.lk", role: "RTOM / Regional Officer", region: "Central", rtom: "Kandy RTOM", status: "Active", lastLogin: localDate(-1) + " 16:30" },
    { id: "USR-03", name: "Dilhan Wijesinghe", email: "dilhan.w@slt.lk", role: "DGM - ER & IR", region: "All Regions", rtom: "All RTOMs", status: "Active", lastLogin: localDate(-2) + " 10:15" },
    { id: "USR-04", name: "Fathima Rizna", email: "rizna.f@slt.lk", role: "Finance Officer", region: "All Regions", rtom: "All RTOMs", status: "Active", lastLogin: localDate() + " 09:10" },
    { id: "USR-05", name: "K. Thiruchelvam", email: "t.kumar@slt.lk", role: "Facility Management", region: "Northern", rtom: "Jaffna RTOM", status: "Active", lastLogin: localDate(-4) + " 14:00" },
    { id: "USR-06", name: "System Admin", email: "admin.qms@slt.lk", role: "System Administrator", region: "All Regions", rtom: "All RTOMs", status: "Active", lastLogin: localDate() + " 08:00" },
  ];

  const roles: Row[] = [
    { id: "ROLE-01", name: "ER & IR - Business Owner", description: "Manage quarters policies, applications, waiting lists, allocations & agreements.", assignedUsers: "3", scope: "All Regions", permissions: "View, Create, Edit, Recommend, Approve, Allocate, Export" },
    { id: "ROLE-02", name: "Immediate Supervisor", description: "Review subordinate staff accommodation applications and supply initial recommendations.", assignedUsers: "42", scope: "Assigned Department", permissions: "View, Recommend, Return for Correction" },
    { id: "ROLE-03", name: "RTOM / Regional Officer", description: "Manage regional quarters inventory, perform condition sign-offs and local inspections.", assignedUsers: "24", scope: "Assigned Region & RTOM", permissions: "View, Edit, Verify, Inspect, Recommend" },
    { id: "ROLE-04", name: "DGM - ER & IR", description: "Executive level approval authority for Grade A/B applications and policy exceptions.", assignedUsers: "2", scope: "All Regions", permissions: "View, Recommend, Approve, Reject, Export" },
    { id: "ROLE-05", name: "GM / Chief Officer / COO", description: "Highest administrative approval authority for policy overrides & executive allocations.", assignedUsers: "3", scope: "All Regions", permissions: "View, Approve, Reject, Override" },
    { id: "ROLE-06", name: "HR Operations", description: "Monitor employee workstation transfers, promotions, retirements and accommodation events.", assignedUsers: "8", scope: "All Regions", permissions: "View, Edit HR Events, Sync Records" },
    { id: "ROLE-07", name: "Finance", description: "Review rental calculation rules, deduction ledgers, adjustments and expense recovery.", assignedUsers: "5", scope: "All Regions", permissions: "View, Edit Deductions, Export Financials" },
    { id: "ROLE-08", name: "Executive Payroll", description: "Process approved Executive payroll deductions, submit OB files and reconcile results.", assignedUsers: "3", scope: "Executive Payroll Group", permissions: "View, Submit Payroll, Reconcile" },
    { id: "ROLE-09", name: "Non-Executive Payroll", description: "Process Non-Executive payroll deduction workflows and handle posting exceptions.", assignedUsers: "4", scope: "Non-Executive Payroll Group", permissions: "View, Submit Payroll, Reconcile" },
    { id: "ROLE-10", name: "Facility Management / Power & AC", description: "Review technical maintenance requests, BOQ estimates and renovation progress.", assignedUsers: "6", scope: "All Regions", permissions: "View, Inspect, Technical Sign-Off" },
    { id: "ROLE-11", name: "Internal Audit", description: "Read-only access to all business records, historical audit logs and deduction evidence.", assignedUsers: "4", scope: "All Regions (Read-Only)", permissions: "View, Export Audit Logs" },
    { id: "ROLE-12", name: "System Administrator", description: "Technical user management, RBAC configuration, integration settings & health monitoring.", assignedUsers: "2", scope: "System Level (No Business Approval)", permissions: "Configure, Manage Users, System Settings" },
  ];

  const categories: Row[] = [
    { id: "CAT-A", code: "Category A", name: "Executive Suite / Twin Bungalow", floorAreaRange: "1,200 - 1,800 sq ft", eligibilityGrade: "Executive Grades 1-3 / Senior Management", mapMarkerColor: "Blue (#2563EB)", status: "Active" },
    { id: "CAT-B", code: "Category B", name: "Senior Staff Apartment", floorAreaRange: "950 - 1,200 sq ft", eligibilityGrade: "Technical Officers / Engineers / Managers", mapMarkerColor: "Green (#10B981)", status: "Active" },
    { id: "CAT-C", code: "Category C", name: "General Staff Housing", floorAreaRange: "750 - 950 sq ft", eligibilityGrade: "General Staff / Technicians / Officers", mapMarkerColor: "Orange (#F97316)", status: "Active" },
    { id: "CAT-D", code: "Category D", name: "Single Room Quarters", floorAreaRange: "450 - 750 sq ft", eligibilityGrade: "Field Staff / Shift Technicians", mapMarkerColor: "Purple (#8B5CF6)", status: "Active" },
  ];

  const regions: Row[] = [
    { id: "REG-01", name: "Western", rtomList: "Colombo HQ, Negombo, Gampaha, Kalutara", office: "Lotus Road, Colombo 03", cycle: "60", status: "Active" },
    { id: "REG-02", name: "Central", rtomList: "Kandy, Nuwara Eliya, Matale", office: "Peradeniya Road, Kandy", cycle: "90", status: "Active" },
    { id: "REG-03", name: "Southern", rtomList: "Galle, Matara, Hambantota", office: "Station Road, Galle", cycle: "90", status: "Active" },
    { id: "REG-04", name: "Northern", rtomList: "Jaffna, Kilinochchi, Vavuniya", office: "Hospital Road, Jaffna", cycle: "90", status: "Active" },
    { id: "REG-05", name: "Eastern", rtomList: "Batticaloa, Trincomalee, Ampara", office: "Bar Road, Batticaloa", cycle: "90", status: "Active" },
    { id: "REG-06", name: "North Western", rtomList: "Kurunegala, Puttalam", office: "Lake Round Road, Kurunegala", cycle: "60", status: "Active" },
    { id: "REG-07", name: "North Central", rtomList: "Anuradhapura, Polonnaruwa", office: "Maithripala Senanayake Mawatha", cycle: "90", status: "Active" },
  ];

  const migrationData: Row[] = [
    { id: "MIG-101", sourceSheet: "Legacy_Western_Quarters_2024.xlsx", totalRows: "145", mappedProperties: "24", mappedUnits: "145", validationErrors: "2", status: "Requires Review", details: "Row 42: Duplicate Unit ID 'SLT-Q001-U04' detected. Row 88: Invalid Lat/Lng coordinates." },
    { id: "MIG-102", sourceSheet: "Legacy_Central_Quarters_2024.xlsx", totalRows: "88", mappedProperties: "18", mappedUnits: "88", validationErrors: "0", status: "Ready for Migration", details: "All columns successfully mapped to QMS DB schema." },
  ];

  const audit: Row[] = [
    { id: "LOG-905", user: "Anusha Rodrigo", role: "ER & IR - Business Owner", actionType: "APPROVE", action: "Approved Application APP-243", module: "Applications", category: "Approval Workflow", date: localDate(), time: "11:42", ip: "192.168.1.104", browser: "Chrome 131", location: "Colombo HQ / Western", details: "Approved Category A allocation for Nuwan Kaluarachchi." },
    { id: "LOG-904", user: "System Admin", role: "System Administrator", actionType: "UPDATE", action: "Updated RBAC Permission Matrix for RTOM Officer", module: "Role Management", category: "Security Audit", date: localDate(), time: "10:15", ip: "192.168.1.5", browser: "Chrome 131", location: "Colombo HQ / Western", details: "Added Inspection Sign-Off permission to RTOM role." },
    { id: "LOG-903", user: "Fathima Rizna", role: "Finance Officer", actionType: "SUBMIT", action: "Submitted March 2025 Executive Payroll File", module: "Finance & Payroll", category: "Payroll Audit", date: localDate(-1), time: "16:20", ip: "192.168.1.88", browser: "Edge 131", location: "Colombo HQ / Western", details: "OB file OB-EXEC-202503 containing 4 records transmitted." },
    { id: "LOG-902", user: "Kasun Jayasinghe", role: "RTOM / Regional Officer", actionType: "VERIFY", action: "Verified Quarters Availability SLT-Q-003", module: "Property Management", category: "Inventory Verification", date: localDate(-2), time: "09:30", ip: "192.168.2.14", browser: "Firefox 132", location: "Kandy Regional Office", details: "Completed 90-day physical inspection for Kandy Hillside Quarters." },
    { id: "LOG-901", user: "Dilhan Wijesinghe", role: "DGM - ER & IR", actionType: "APPROVE", action: "Endorsed Emergency Allocation EMG-01", module: "Emergency Allocations", category: "Emergency Operations", date: localDate(-3), time: "14:10", ip: "192.168.1.102", browser: "Chrome 131", location: "Colombo HQ / Western", details: "Authorized emergency priority housing for flood recovery crew." },
  ];

  const utilityBills: Row[] = [
    { id: "UTIL-001", unit: "SLT-Q-001-U01", property: quarters[0].name, tenant: employees[0].name, period: "2025-03", waterUsageM3: "18", electricityKWh: "340", waterBillLKR: "2,400", elecBillLKR: "8,500", rentLKR: "28,500", totalDeductionLKR: "39,400", leakAlert: "Normal", syncStatus: "Synced to Payroll" },
    { id: "UTIL-002", unit: "SLT-Q-003-U02", property: quarters[2].name, tenant: employees[1].name, period: "2025-03", waterUsageM3: "48", electricityKWh: "290", waterBillLKR: "7,200", elecBillLKR: "7,250", rentLKR: "17,400", totalDeductionLKR: "31,850", leakAlert: "⚠️ HIGH WATER LEAK ALERT (185%)", syncStatus: "Synced to Payroll" },
    { id: "UTIL-003", unit: "SLT-Q-005-U01", property: quarters[4].name, tenant: employees[3].name, period: "2025-03", waterUsageM3: "12", electricityKWh: "185", waterBillLKR: "1,600", elecBillLKR: "4,200", rentLKR: "14,400", totalDeductionLKR: "20,200", leakAlert: "Normal", syncStatus: "Synced to Payroll" },
  ];

  const kanbanTickets: Row[] = [
    { id: "KNB-101", property: quarters[3].name, unit: "SLT-Q-004-U07", issue: "Plumbing Line Leaks", priority: "High", kanbanStage: "Work in Progress", slaHoursRemaining: "6h 30m", assignedInspector: "Power & AC Division", notes: "Replacing valve fittings." },
    { id: "KNB-102", property: quarters[5].name, unit: "SLT-Q-006-U14", issue: "Structural Staircase Cracks", priority: "Urgent", kanbanStage: "Pending Inspection", slaHoursRemaining: "OVERDUE (-3h)", assignedInspector: "Civil Structural Team", notes: "Safety audit pending." },
    { id: "KNB-103", property: quarters[0].name, unit: "SLT-Q-001-U05", issue: "Electrical DB Switchgear", priority: "Normal", kanbanStage: "Completed", slaHoursRemaining: "0h", assignedInspector: "Facility Management", notes: "Breaker tested." },
    { id: "KNB-104", property: quarters[2].name, unit: "SLT-Q-003-U13", issue: "Balcony Door Lock Replacement", priority: "Normal", kanbanStage: "Approved", slaHoursRemaining: "42h", assignedInspector: "RTOM Kandy", notes: "Hardware ordered." },
  ];

  const tenantFeedback: Row[] = [
    { id: "FDB-01", property: quarters[0].name, unit: "SLT-Q-001-U01", tenantName: employees[0].name, ratingStars: "5", category: "Overall Experience", comment: "Excellent facilities and responsive maintenance team at Lotus Road.", date: localDate(-10) },
    { id: "FDB-02", property: quarters[3].name, unit: "SLT-Q-004-U07", tenantName: "Vacating Tenant", ratingStars: "2", category: "Maintenance Speed", comment: "Water line repair took longer than expected due to pipe parts delay.", date: localDate(-15) },
    { id: "FDB-03", property: quarters[2].name, unit: "SLT-Q-003-U02", tenantName: employees[1].name, ratingStars: "4", category: "Cleanliness & Environment", comment: "Peaceful environment, very close to Peradeniya RTOM office.", date: localDate(-5) },
  ];

  const emergencyAllocations: Row[] = [
    { id: "EMG-01", eventTitle: "Southern Province Flood Emergency Restoration", location: "Galle & Matara RTOM", affectedCrew: "12 Fiber Repair Technicians", unitsAssigned: "3 Units (SLT-Q-004)", priorityOverride: "ENABLED (Emergency Priority)", status: "Active Allocation" },
    { id: "EMG-02", eventTitle: "Northern Transmission Tower Upgrade Crew", location: "Jaffna Regional Exchange", affectedCrew: "6 Core Engineers", unitsAssigned: "2 Units (SLT-Q-005)", priorityOverride: "ENABLED (Emergency Priority)", status: "Active Allocation" },
  ];

  const simulations: Row[] = [
    { id: "SIM-01", scenarioName: "Increase Executive Rent Deduction to 12%", proposedRule: "Executive Rate 10% -> 12%", affectedRecordsCount: "15 Executive Quarters", estimatedFinancialImpact: "+ LKR 420,000 / month", status: "Simulated Only (Unsaved)" },
    { id: "SIM-02", scenarioName: "Reduce Permanent Residence Distance Threshold to 30km", proposedRule: "Eligibility Distance 50km -> 30km", affectedRecordsCount: "28 Waiting Applications", estimatedFinancialImpact: "+18% Queue Volume", status: "Simulated Only (Unsaved)" },
  ];

  const dataQualityIssues: Row[] = [
    { id: "DQ-101", entityType: "Property", entityId: "SLT-Q-006", issueType: "Overdue Inspection", severity: "Critical", status: "Unresolved", assignedOfficer: "Kurunegala RTOM", description: "Inspection overdue by 65 days." },
    { id: "DQ-102", entityType: "Unit", entityId: "SLT-Q-001-U04", issueType: "Missing GPS Pin", severity: "Medium", status: "In Review", assignedOfficer: "Colombo HQ", description: "GPS pinpoint accuracy needs re-verification." },
  ];

  return {
    employees,
    units,
    allocations,
    agreements,
    applications,
    approvalMatrix,
    delegations,
    waitingList,
    handovers,
    rentalCalculations,
    deductionLedger,
    payrollReconciliation,
    hrEvents,
    renovations,
    maintenance,
    documents,
    notifications,
    users,
    roles,
    categories,
    regions,
    migrationData,
    audit,
    utilityBills,
    kanbanTickets,
    tenantFeedback,
    emergencyAllocations,
    simulations,
    dataQualityIssues,
  } satisfies Record<string, Row[]>;
}

export type Data = ReturnType<typeof seed>;
export type Dataset = keyof Data;
