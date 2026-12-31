import {
  LayoutDashboard, UserRound, Building2, Heart, Columns3, ShieldCheck,
  FilePlus2, ClipboardList, House, FileSignature, ArrowRightLeft, Wallet,
  Wrench, FolderOpen, CalendarDays, Bell, Megaphone, LifeBuoy, Settings,
  LogOut, BarChart3, FileText, Clock3, XCircle, AlertTriangle
} from 'lucide-react'

export const nav = [
  ['dashboard', 'Dashboard', LayoutDashboard],
  ['profile', 'My Profile', UserRound],
  ['quarters', 'Available Quarters', Building2],
  ['favourites', 'Favourite Quarters', Heart],
  ['compare', 'Compare Quarters', Columns3],
  ['eligibility', 'Eligibility & Rental Rules', ShieldCheck],
  ['apply', 'New Application', FilePlus2],
  ['applications', 'Application History', ClipboardList],
  ['approval-tracking', 'Approval Tracking', Clock3],
  ['waiting-list', 'Waiting List', Clock3],
  ['rejected-applications', 'Rejected Applications', XCircle],
  ['allocation', 'Current Accommodation', House],
  ['agreements', 'Agreements & Renewals', FileSignature],
  ['transfers', 'Transfer Requests', ArrowRightLeft],
  ['handover', 'Occupancy & Handover', House],
  ['payments', 'Rental Deductions', Wallet],
  // ['rental-info', 'Rental Category Rules', FileText],
  ['reports', 'Reports & Export', BarChart3],
  ['maintenance', 'Maintenance Requests', Wrench],
  ['renovations', 'Renovation Requests', Wrench],
  ['documents', 'My Documents', FolderOpen],
  ['calendar', 'Appointments & Calendar', CalendarDays],
  ['notifications', 'Notifications', Bell],
  ['announcements', 'Announcements', Megaphone],
  ['support', 'Help & Support', LifeBuoy],
  ['settings', 'Account Settings', Settings],
  ['logout', 'Logout', LogOut],
] as const

export type Page = typeof nav[number][0]
export type Go = (page: Page) => void

export const shift = (days = 0) => { const d = new Date(); d.setDate(d.getDate() + days); return d }
export const date = (d: Date | string = new Date(), opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  (typeof d === 'string' ? new Date(`${d.slice(0, 10)}T12:00:00`) : d).toLocaleDateString('en-GB', opts)
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const money = (amount: number) => `LKR ${amount.toLocaleString('en-LK')}`
export const time = (when: Date) => when.toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit' })
export const image = `${import.meta.env.BASE_URL}quarters-banner.png`

export const profileSeed = {
  'Employee ID': 'SLT-10428',
  'Service Number': 'SLT-10428',
  'Full Name': 'Kasun Perera',
  'NIC Number': '199024501480',
  'Date of Birth': '1990-05-14',
  Gender: 'Male',
  'Email Address': 'kasun.perera@example.com',
  'Contact Number': '077 555 0142',
  'Residential Address': '12 Temple Road, Nugegoda, Colombo',
  Department: 'Network Operations & Infrastructure',
  Designation: 'Senior Network Engineer',
  'Employee Grade': 'Executive Grade 3 (E3)',
  'Employment Type': 'Permanent',
  'Date of Joining': '2018-06-18',
  'Regional Office': 'Colombo Regional Office (RTOM Colombo HQ)',
  'Workplace Location': 'Colombo Head Office (Lotus Road)',
  'Employee Category': 'Executive Staff',
  'Applicable Rental Category': 'Normal Category (10%)',
  'Rental Percentage': 10,
  'Employment Status': 'Active',
  'Marital Status': 'Married',
  'Number of Family Members': '3',
  Dependents: '1',
  'Emergency Contact Person': 'Nimali Perera',
  'Emergency Contact Number': '071 888 2390',
}
export type Profile = typeof profileSeed

export type Quarter = {
  id: string;
  name: string;
  reference?: string;
  district: string;
  region: string;
  address: string;
  building: string;
  floor: string;
  unit: string;
  rooms: number;
  beds: number;
  rental: number;
  rentalCategory: 'Non-popular area residence (5%)' | 'Normal (10%)' | 'Husband & Wife (12%)' | 'Normal Category (10%)';
  rentalPercentage: number;
  facilities: string[];
  status: 'Available' | 'Occupied' | 'Allocated' | 'Maintenance' | 'Under Maintenance' | 'Unfit for Occupation' | 'Reserved';
  lat: number;
  lng: number;
  photo?: string;
  photos?: string[];
  verified?: string;
  verifiedBy?: string;
  town?: string;
  rtom?: string;
  category?: string;
  floorArea?: string;
  condition?: string;
  unitsTotal?: number;
  unitsAvailable?: number;
  unitsOccupied?: number;
}

export const quarters: Quarter[] = [
  {
    id: 'SLT-Q-001',
    name: 'Colombo Executive Staff Quarters',
    reference: 'SLT-Q-001',
    district: 'Colombo',
    region: 'Western Region',
    town: 'Colombo 03',
    rtom: 'Colombo HQ',
    building: 'Lotus Road Executive Complex Block A',
    floor: 'Floor 02',
    unit: 'SLT-Q-001-U01',
    category: 'Category A Executive',
    rentalCategory: 'Normal Category (10%)',
    rentalPercentage: 10,
    floorArea: '1,450 sq.ft',
    condition: 'Good',
    address: 'Lotus Road, Colombo 03, Western Province',
    rooms: 4,
    beds: 3,
    rental: 28500,
    facilities: ['3-Phase Power', 'AC in Bedrooms', '24/7 Security Post', 'Covered Parking', 'Solar Hot Water', 'High-Speed Fiber'],
    status: 'Allocated',
    lat: 6.906,
    lng: 79.853,
    verified: '2025-02-15',
    verifiedBy: 'Anusha Rodrigo (RTOM)',
    unitsTotal: 24,
    unitsAvailable: 6,
    unitsOccupied: 15,
  },
  {
    id: 'SLT-Q-002',
    name: 'Negombo Regional Quarters',
    reference: 'SLT-Q-002',
    district: 'Gampaha',
    region: 'Western Region',
    town: 'Negombo',
    rtom: 'Negombo RTOM',
    building: 'SLT Negombo Residence Block B',
    floor: 'Floor 01',
    unit: 'SLT-Q-002-U04',
    category: 'Category B Senior Staff',
    rentalCategory: 'Normal Category (10%)',
    rentalPercentage: 10,
    floorArea: '1,100 sq.ft',
    condition: 'Good',
    address: 'Main Street, Negombo, Gampaha District',
    rooms: 4,
    beds: 3,
    rental: 20000,
    facilities: ['Parking', 'Garden', 'Security Post', 'Water Supply Tank'],
    status: 'Available',
    lat: 7.208,
    lng: 79.835,
    verified: '2025-02-20',
    verifiedBy: 'K. L. Perera (RTOM)',
    unitsTotal: 12,
    unitsAvailable: 4,
    unitsOccupied: 7,
  },
  {
    id: 'SLT-Q-003',
    name: 'Kandy Hillside Staff Quarters',
    reference: 'SLT-Q-003',
    district: 'Kandy',
    region: 'Central Region',
    town: 'Peradeniya',
    rtom: 'Kandy RTOM',
    building: 'Peradeniya Hillside Twin Bungalow',
    floor: 'Floor 01',
    unit: 'SLT-Q-003-U02',
    category: 'Category A Executive',
    rentalCategory: 'Non-popular area residence (5%)',
    rentalPercentage: 5,
    floorArea: '1,350 sq.ft',
    condition: 'Good',
    address: 'Peradeniya Road, Kandy, Central Province',
    rooms: 5,
    beds: 3,
    rental: 22500,
    facilities: ['Garden', 'Water Supply', 'Garage', 'Solar Hot Water', 'Scenic Mountain View'],
    status: 'Available',
    lat: 7.290,
    lng: 80.633,
    verified: '2025-02-01',
    verifiedBy: 'Kasun Jayasinghe (RTOM)',
    unitsTotal: 18,
    unitsAvailable: 3,
    unitsOccupied: 13,
  },
  {
    id: 'SLT-Q-004',
    name: 'Galle Fort View Staff Quarters',
    reference: 'SLT-Q-004',
    district: 'Galle',
    region: 'Southern Region',
    town: 'Galle Fort',
    rtom: 'Galle RTOM',
    building: 'SLT Galle Apartments Block 1',
    floor: 'Ground Floor',
    unit: 'SLT-Q-004-U03',
    category: 'Category C Staff Unit',
    rentalCategory: 'Normal Category (10%)',
    rentalPercentage: 10,
    floorArea: '920 sq.ft',
    condition: 'Needs Maintenance',
    address: 'Station Road, Galle, Southern Province',
    rooms: 3,
    beds: 2,
    rental: 16500,
    facilities: ['Parking', 'Water Supply', 'Balcony'],
    status: 'Under Maintenance',
    lat: 6.053,
    lng: 80.221,
    verified: '2025-01-15',
    verifiedBy: 'M. N. Ahamed (RTOM)',
    unitsTotal: 10,
    unitsAvailable: 2,
    unitsOccupied: 6,
  },
  {
    id: 'SLT-Q-005',
    name: 'Jaffna Town Staff Quarters',
    reference: 'SLT-Q-005',
    district: 'Jaffna',
    region: 'Northern Region',
    town: 'Nallur',
    rtom: 'Jaffna RTOM',
    building: 'Jaffna Residential Officers Complex',
    floor: 'Floor 01',
    unit: 'SLT-Q-005-U01',
    category: 'Category B Senior Staff',
    rentalCategory: 'Non-popular area residence (5%)',
    rentalPercentage: 5,
    floorArea: '1,050 sq.ft',
    condition: 'Good',
    address: 'Hospital Road, Jaffna, Northern Province',
    rooms: 4,
    beds: 3,
    rental: 21000,
    facilities: ['Parking', 'Overhead Water Tank', 'Garden', 'Fenced Compound'],
    status: 'Available',
    lat: 9.661,
    lng: 80.025,
    verified: '2025-02-18',
    verifiedBy: 'T. Thiruchelvam (RTOM)',
    unitsTotal: 14,
    unitsAvailable: 6,
    unitsOccupied: 7,
  },
  {
    id: 'SLT-Q-006',
    name: 'Kurunegala Lake Round Quarters',
    reference: 'SLT-Q-006',
    district: 'Kurunegala',
    region: 'North Western Region',
    town: 'Kurunegala',
    rtom: 'Kurunegala RTOM',
    building: 'Legacy Staff Housing Scheme',
    floor: 'Floor 02',
    unit: 'SLT-Q-006-U05',
    category: 'Category D Single Room',
    rentalCategory: 'Non-popular area residence (5%)',
    rentalPercentage: 5,
    floorArea: '850 sq.ft',
    condition: 'Unfit for Occupation',
    address: 'Lake Round Road, Kurunegala, North Western Province',
    rooms: 3,
    beds: 2,
    rental: 15000,
    facilities: ['Water Supply', 'Basic Parking'],
    status: 'Unfit for Occupation',
    lat: 7.486,
    lng: 80.364,
    verified: '2024-12-10',
    verifiedBy: 'S. Wickramasinghe (RTOM)',
    unitsTotal: 16,
    unitsAvailable: 0,
    unitsOccupied: 13,
  },
  {
    id: 'SLT-Q-007',
    name: 'Batticaloa Coast Quarters',
    reference: 'SLT-Q-007',
    district: 'Batticaloa',
    region: 'Eastern Region',
    town: 'Batticaloa',
    rtom: 'Batticaloa RTOM',
    building: 'Single Storey Staff Scheme',
    floor: 'Ground Floor',
    unit: 'SLT-Q-007-U02',
    category: 'Category C Staff Unit',
    rentalCategory: 'Non-popular area residence (5%)',
    rentalPercentage: 5,
    floorArea: '980 sq.ft',
    condition: 'Good',
    address: 'Bar Road, Batticaloa, Eastern Province',
    rooms: 3,
    beds: 2,
    rental: 17000,
    facilities: ['Water Supply', 'Coastal Verandah', 'Garden'],
    status: 'Reserved',
    lat: 7.710,
    lng: 81.692,
    verified: '2025-02-10',
    verifiedBy: 'F. Rizna Ismail (RTOM)',
    unitsTotal: 11,
    unitsAvailable: 3,
    unitsOccupied: 7,
  },
  {
    id: 'SLT-Q-008',
    name: 'Anuradhapura Heritage Quarters',
    reference: 'SLT-Q-008',
    district: 'Anuradhapura',
    region: 'North Central Region',
    town: 'Anuradhapura New Town',
    rtom: 'Anuradhapura RTOM',
    building: 'Staff Housing Scheme Block A',
    floor: 'Floor 02',
    unit: 'SLT-Q-008-U03',
    category: 'Category B Senior Staff',
    rentalCategory: 'Husband & Wife (12%)',
    rentalPercentage: 12,
    floorArea: '1,150 sq.ft',
    condition: 'Good',
    address: 'Maithripala Senanayake Mawatha, Anuradhapura',
    rooms: 4,
    beds: 3,
    rental: 18000,
    facilities: ['Garden', 'Water Supply', 'Solar Panel'],
    status: 'Available',
    lat: 8.311,
    lng: 80.403,
    verified: '2025-02-05',
    verifiedBy: 'W. Bandara (RTOM)',
    unitsTotal: 15,
    unitsAvailable: 5,
    unitsOccupied: 9,
  },
]

export function getQuarterMatchScore(q: Quarter, profile: Profile): number {
  let score = 72
  if (q.district.toLowerCase() === profile['Workplace Location'].toLowerCase() || q.district.toLowerCase() === 'colombo') score += 15
  if (q.beds >= Number(profile.Dependents || 1)) score += 8
  if (q.status === 'Available') score += 3
  return Math.min(98, score)
}

export function getQuarterCommuteInfo(q: Quarter) {
  const routes: Record<string, { distance: string; time: string; shuttle: string }> = {
    'SLT-Q-001': { distance: '1.2 km', time: '5 mins drive', shuttle: 'SLT HQ Walkthrough Route' },
    'SLT-Q-002': { distance: '34.5 km', time: '45 mins drive', shuttle: 'Gampaha - Colombo HQ Express Shuttle #02' },
    'SLT-Q-003': { distance: '7.0 km', time: '15 mins drive', shuttle: 'RTOM Kandy Regional Transit Line' },
    'SLT-Q-004': { distance: '5.8 km', time: '12 mins drive', shuttle: 'SLT Galle Coastal Transit Line' },
    'SLT-Q-005': { distance: '4.5 km', time: '10 mins drive', shuttle: 'RTOM Jaffna Town Shuttle' },
    'SLT-Q-006': { distance: '85.0 km', time: '1h 40m drive', shuttle: 'Inter-regional Express Bus' },
    'SLT-Q-007': { distance: '3.2 km', time: '8 mins drive', shuttle: 'Batticaloa RTOM Shuttle' },
    'SLT-Q-008': { distance: '4.0 km', time: '9 mins drive', shuttle: 'Anuradhapura New Town Bus' },
  }
  return routes[q.id] || { distance: '10.0 km', time: '20 mins drive', shuttle: 'SLT Staff Transit Line' }
}

export const current = quarters[0]
export const allocated = shift(-180), expiry = shift(185), due = shift(7)
export const agreementRef = 'AGR-SLT-Q001-U01'
export const unique = (values: string[]) => [...new Set(values)].sort()
export const districts = unique(quarters.map(q => q.district))
export const regions = unique(quarters.map(q => q.region))
export const buildings = unique(quarters.map(q => q.building))
export const floors = unique(quarters.map(q => q.floor))

export const appStatuses = [
  'Draft',
  'Submitted',
  'Document Verification',
  'Under Review',
  'Regional Review (RTOM)',
  'GM Review',
  'Pending Chief Approval',
  'Approved',
  'Rejected',
  'Returned for Correction',
  'Waiting List',
  'Cancelled'
]

export type RecordEvent = { status: string; day: string; note?: string; officer?: string }
export type RecordItem = {
  id: string;
  title: string;
  status: string;
  created: string;
  updated: string;
  fields: Record<string, string>;
  files?: File[];
  replies?: string[];
  quarter?: string;
  submitted?: string;
  history?: RecordEvent[];
  officerNote?: string;
  waitingPosition?: number;
  priorityScore?: string;
  rtomNotified?: boolean;
  rtomEmail?: string;
  approvalStage?: string;
  rejectionReason?: string;
  rejectionNoticeDoc?: string;
}

export const makeRecord = (prefix: string, title: string, fields: Record<string, string>, status = 'Submitted', files?: File[]): RecordItem => {
  const day = iso(shift())
  const rtomEmail = `rtom.${(fields['Preferred district'] || fields['District'] || 'colombo').toLowerCase().replace(/\s+/g, '')}@slt.lk`
  return {
    id: `${prefix}-2026-${crypto.randomUUID().slice(0, 5).toUpperCase()}`,
    title,
    status,
    created: day,
    updated: day,
    submitted: status === 'Draft' ? undefined : day,
    fields,
    files,
    rtomNotified: status !== 'Draft',
    rtomEmail,
    approvalStage: status === 'Submitted' ? 'Stage 3 - Regional / RTOM Review' : 'Stage 1 - Initial Draft',
    history: [
      { status: 'Stage 1: Application Submitted', day, note: 'Application lodged electronically via Employee Portal.', officer: 'Kasun Perera (Employee)' },
      { status: 'RTOM Email Dispatched', day, note: `Notification dispatched to RTOM Officer (${rtomEmail})`, officer: 'SLT System Notification Dispatcher' },
      { status: 'Stage 2: Document Check Passed', day, note: 'Service history and HR eligibility verified.', officer: 'HR Service Verification' },
    ]
  }
}

const seed = (id: string, title: string, status: string, days: number, fields: Record<string, string>, quarter?: string): RecordItem => ({
  id, title, status, created: iso(shift(days)), updated: iso(shift(days)), fields, quarter,
  rtomNotified: true,
  rtomEmail: `rtom.${(fields['Preferred District'] || 'colombo').toLowerCase().replace(/\s+/g, '')}@slt.lk`,
  approvalStage: status === 'Under Review' ? 'Stage 3 - Regional Review (RTOM)' : status === 'Waiting List' ? 'Pending Unit Vacancy Queue' : 'Stage 1 - Submitted Stage',
})

export const appSeed: RecordItem[] = [
  {
    ...seed('APP-2026-0142', quarters[1].name, 'Under Review', -6, {
      'Service Number': 'SLT-10428',
      'Designation': 'Senior Network Engineer',
      'Department': 'Network Operations',
      'Workstation': 'Colombo Head Office',
      'Employee Category': 'Executive Staff',
      'Preferred Quarters': quarters[1].name,
      'Preferred District': 'Gampaha',
      'Preferred Region': 'Western Region',
      'Building': quarters[1].building,
      'Floor': quarters[1].floor,
      'Unit': quarters[1].unit,
      'Requested Rental Category': quarters[1].rentalCategory,
      'Reason': 'Near Negombo Telecom Exchange and Regional Office for emergency call-out duty'
    }, quarters[1].id),
    submitted: iso(shift(-6)),
    updated: iso(shift(-2)),
    approvalStage: 'Stage 3 - Regional Review (RTOM Negombo)',
    history: [
      { status: 'Stage 1: Application Submitted', day: iso(shift(-6)), note: 'Application lodged electronically via Employee Portal.', officer: 'Kasun Perera (Employee)' },
      { status: 'RTOM Email Dispatched', day: iso(shift(-6)), note: 'Notification sent to rtom.negombo@slt.lk', officer: 'System Mailer' },
      { status: 'Stage 2: HR Service Verification', day: iso(shift(-4)), note: 'Service length (6.8 yrs) and E3 Executive Grade confirmed.', officer: 'HR Verification Officer' },
      { status: 'Stage 3: Regional Review (RTOM)', day: iso(shift(-2)), note: 'Under physical verification by RTOM Negombo Officer (K. L. Perera).', officer: 'RTOM Negombo Manager' },
    ]
  },
  {
    ...seed('APP-2026-0098', quarters[2].name, 'Submitted', -19, {
      'Service Number': 'SLT-10428',
      'Designation': 'Senior Network Engineer',
      'Department': 'Network Operations',
      'Workstation': 'Colombo Head Office',
      'Employee Category': 'Executive Staff',
      'Preferred Quarters': quarters[2].name,
      'Preferred District': 'Kandy',
      'Preferred Region': 'Central Region',
      'Building': quarters[2].building,
      'Floor': quarters[2].floor,
      'Unit': quarters[2].unit,
      'Requested Rental Category': quarters[2].rentalCategory,
      'Reason': 'Inter-regional transfer request to Kandy Regional Office'
    }, quarters[2].id),
    submitted: iso(shift(-19)),
    approvalStage: 'Stage 2 - Document Check',
    history: [
      { status: 'Stage 1: Application Submitted', day: iso(shift(-19)), note: 'Submitted by employee.', officer: 'Kasun Perera (Employee)' },
      { status: 'RTOM Email Dispatched', day: iso(shift(-19)), note: 'Notification sent to rtom.kandy@slt.lk', officer: 'System Mailer' },
    ]
  },
  {
    ...seed('APP-2026-0051', quarters[4].name, 'Waiting List', -23, {
      'Service Number': 'SLT-10428',
      'Designation': 'Senior Network Engineer',
      'Department': 'Network Operations',
      'Workstation': 'Colombo Head Office',
      'Employee Category': 'Executive Staff',
      'Preferred Quarters': quarters[4].name,
      'Preferred District': quarters[4].district,
      'Requested Rental Category': quarters[4].rentalCategory
    }, quarters[4].id),
    submitted: iso(shift(-23)),
    updated: iso(shift(-8)),
    waitingPosition: 1,
    priorityScore: '88/100',
    approvalStage: 'Waiting List Queue - Position #1',
    history: [
      { status: 'Stage 1: Application Submitted', day: iso(shift(-23)), note: 'Submitted by employee.', officer: 'Kasun Perera' },
      { status: 'Stage 2: HR Check', day: iso(shift(-20)), note: 'Verified by HR Operations.', officer: 'HR Operations' },
      { status: 'Stage 3: RTOM Review Completed', day: iso(shift(-15)), note: 'Recommended for priority allocation by RTOM Jaffna (T. Thiruchelvam).', officer: 'RTOM Jaffna' },
      { status: 'Stage 4: DGM Endorsement', day: iso(shift(-10)), note: 'Endorsed by DGM - ER & IR (Dilhan Wijesinghe).', officer: 'DGM - ER & IR' },
      { status: 'Stage 5: Waiting List Placement', day: iso(shift(-8)), note: 'Placed at Position #1 in Jaffna Category B queue awaiting unit vacancy.', officer: 'Chief Quarters Committee' },
    ]
  },
]

export const waitingListSeed: RecordItem[] = [
  {
    id: 'WL-01',
    title: 'Jaffna Town Staff Quarters (Category B)',
    status: 'Waiting List',
    created: iso(shift(-45)),
    updated: iso(shift(-2)),
    fields: {
      'Application Reference': 'APP-2026-0051',
      'Requested District': 'Jaffna',
      'Requested Category': 'Category B Senior Staff',
      'Priority Points': '88/100',
      'Current Position': '1',
      'Days Waiting': '45 days',
      'Priority Status': 'Priority 1 - Unit Match Pending',
    },
    waitingPosition: 1,
    priorityScore: '88/100',
  },
  {
    id: 'WL-02',
    title: 'Kandy Hillside Staff Quarters (Category A)',
    status: 'Waiting List',
    created: iso(shift(-60)),
    updated: iso(shift(-5)),
    fields: {
      'Application Reference': 'APP-2025-0891',
      'Requested District': 'Kandy',
      'Requested Category': 'Category A Executive',
      'Priority Points': '78/100',
      'Current Position': '2',
      'Days Waiting': '60 days',
      'Priority Status': 'Priority 2 - Under Queue Review',
    },
    waitingPosition: 2,
    priorityScore: '78/100',
  },
]

export const rejectedAppsSeed: RecordItem[] = [
  {
    id: 'APP-2025-0412',
    title: 'Galle Fort View Staff Quarters (Category C)',
    status: 'Rejected',
    created: iso(shift(-120)),
    updated: iso(shift(-110)),
    submitted: iso(shift(-120)),
    fields: {
      'Service Number': 'SLT-10428',
      'Requested District': 'Galle',
      'Requested Category': 'Category C',
      'Rejection Level': 'Stage 3 - Regional Review (RTOM Galle)',
      'Rejection Reason': 'Permanent residence distance from Galle RTOM office is below the 50km eligibility threshold.',
      'Rejection Date': iso(shift(-110)),
    },
    rejectionReason: 'Permanent residence distance from Galle RTOM office is below the 50km eligibility threshold.',
    rejectionNoticeDoc: 'REJ-NOTICE-APP-2025-0412.pdf',
    history: [
      { status: 'Application Submitted', day: iso(shift(-120)), note: 'Lodged by employee.', officer: 'Kasun Perera' },
      { status: 'RTOM Review - Rejected', day: iso(shift(-110)), note: 'Rejected due to distance policy criteria.', officer: 'M. N. Ahamed (RTOM Galle)' }
    ]
  }
]

export const transfersSeed: RecordItem[] = [
  {
    ...seed('TRF-2026-0045', 'Transfer to Nuwara Eliya Circuit Quarters', 'Under Review', -3, {
      'Current quarters': quarters[0].name,
      'Requested district': 'Nuwara Eliya',
      'Requested region': 'Central Region',
      'Preferred quarters': quarters[2].name,
      'Reason for transfer': 'Transfer due to reassignment to Nuwara Eliya Telecom Exchange.',
      'Additional remarks': 'Climatic suitability & family accommodation required.'
    }, quarters[2].id),
    submitted: iso(shift(-3)),
    updated: iso(shift(-1)),
    approvalStage: 'Stage 3 - Regional Review (RTOM Nuwara Eliya)',
    history: [
      { status: 'Transfer Request Submitted', day: iso(shift(-3)), note: 'Submitted via Employee Self-Service.', officer: 'Kasun Perera (Employee)' },
      { status: 'Under Regional Review', day: iso(shift(-1)), note: 'Forwarded to RTOM Nuwara Eliya for vacancy check.', officer: 'RTOM Nuwara Eliya' }
    ]
  },
  {
    ...seed('TRF-2026-0018', 'Transfer to Kandy Hillside Quarters', 'Under Review', -12, {
      'Current quarters': quarters[0].name,
      'Requested district': 'Kandy',
      'Requested region': 'Central Region',
      'Preferred quarters': quarters[2].name,
      'Reason for transfer': 'Transferred to Kandy Regional Office under inter-regional employee rotation program.',
      'Additional remarks': 'Family relocation requested.'
    }, quarters[2].id),
    submitted: iso(shift(-12)),
    updated: iso(shift(-4)),
    approvalStage: 'Stage 3 - Regional Review (RTOM Kandy)',
    history: [
      { status: 'Transfer Request Submitted', day: iso(shift(-12)), note: 'Submitted via Employee Self-Service.', officer: 'Kasun Perera (Employee)' },
      { status: 'Under Regional Review', day: iso(shift(-4)), note: 'Request reviewed by Kandy RTOM Office.', officer: 'RTOM Kandy' }
    ]
  },
  {
    ...seed('TRF-2026-0032', 'Transfer to Negombo Regional Quarters', 'Submitted', -5, {
      'Current quarters': quarters[0].name,
      'Requested district': 'Gampaha',
      'Requested region': 'Western Region',
      'Preferred quarters': quarters[1].name,
      'Reason for transfer': 'Workstation change to Negombo Telecom Exchange & RTOM Office.',
      'Additional remarks': 'Proximity to new site required.'
    }, quarters[1].id),
    submitted: iso(shift(-5)),
    updated: iso(shift(-5)),
    approvalStage: 'Stage 2 - Document Verification',
    history: [
      { status: 'Transfer Request Submitted', day: iso(shift(-5)), note: 'Submitted via Employee Self-Service.', officer: 'Kasun Perera (Employee)' }
    ]
  },
  {
    ...seed('TRF-2025-0889', 'Transfer to Jaffna Town Staff Quarters', 'Under Review', -28, {
      'Current quarters': quarters[0].name,
      'Requested district': 'Jaffna',
      'Requested region': 'Northern Region',
      'Preferred quarters': quarters[4].name,
      'Reason for transfer': 'Special assignment to Northern Fiber Network Expansion Project.',
      'Additional remarks': '6-month official deployment.'
    }, quarters[4].id),
    submitted: iso(shift(-28)),
    updated: iso(shift(-14)),
    approvalStage: 'Stage 3 - Regional Review (RTOM Jaffna)',
    history: [
      { status: 'Transfer Request Submitted', day: iso(shift(-28)), note: 'Submitted by employee.', officer: 'Kasun Perera' },
      { status: 'RTOM Jaffna Endorsement', day: iso(shift(-14)), note: 'Reviewed by RTOM Officer T. Thiruchelvam.', officer: 'RTOM Jaffna' }
    ]
  },
  {
    ...seed('TRF-2025-0512', 'Transfer to Kurunegala Lake Round Quarters', 'Approved', -45, {
      'Current quarters': quarters[0].name,
      'Requested district': 'Kurunegala',
      'Requested region': 'North Western Region',
      'Preferred quarters': quarters[3].name,
      'Reason for transfer': 'Promotion to Senior Engineer - North Western Province.',
      'Additional remarks': 'Official quarters allocation approved.'
    }, quarters[3].id),
    submitted: iso(shift(-45)),
    updated: iso(shift(-30)),
    approvalStage: 'Completed & Approved',
    history: [
      { status: 'Transfer Request Submitted', day: iso(shift(-45)), note: 'Submitted by employee.', officer: 'Kasun Perera' },
      { status: 'Approved by DGM HR', day: iso(shift(-30)), note: 'Transfer approved and quarters key handed over.', officer: 'DGM HR Operations' }
    ]
  },
  {
    ...seed('TRF-2025-0104', 'Transfer to Galle Fort View Quarters', 'Approved', -85, {
      'Current quarters': quarters[1].name,
      'Requested district': 'Galle',
      'Requested region': 'Southern Region',
      'Preferred quarters': quarters[3].name,
      'Reason for transfer': 'Official workstation transfer to Galle Regional Exchange.',
      'Additional remarks': 'Approved by HR Operations.'
    }, quarters[3].id),
    submitted: iso(shift(-85)),
    updated: iso(shift(-70)),
    approvalStage: 'Completed & Approved',
    history: [
      { status: 'Transfer Request Submitted', day: iso(shift(-85)), note: 'Submitted by employee.', officer: 'Kasun Perera' },
      { status: 'Approved by GM - Southern', day: iso(shift(-70)), note: 'Transfer approved and unit allocated.', officer: 'GM Southern Region' }
    ]
  }
]

export const supportSeed: RecordItem[] = [
  {
    ...seed('TKT-2026-0058', 'Solar Hot Water System Thermostat Calibration', 'In Progress', -1, {
      'Ticket category': 'Maintenance & Repairs',
      'Subject': 'Solar Hot Water System Thermostat Calibration',
      'Priority': 'High',
      'Description': 'Water heating unit in Block A requires temperature sensor recalibration.',
      'Contact information': '077 555 0142'
    }),
    submitted: iso(shift(-1)),
    updated: iso(shift(-1)),
    officerNote: 'Technician dispatched from Regional Power & Energy Division.',
    history: [
      { status: 'Ticket Opened', day: iso(shift(-1)), note: 'Created via Help & Support Portal.', officer: 'Kasun Perera' },
      { status: 'Assigned to Technician', day: iso(shift(-1)), note: 'Assigned to Officer W. Bandara.', officer: 'Power & AC Team' }
    ]
  },
  {
    ...seed('TKT-2026-0042', 'Water Pressure & Metering Inquiry (Block B)', 'Open', -2, {
      'Ticket category': 'Allocation Issues',
      'Subject': 'Water Pressure & Metering Inquiry (Block B)',
      'Priority': 'Normal',
      'Description': 'Requesting assistance regarding water pressure fluctuations during morning peak hours in Block B.',
      'Contact information': '077 555 0142'
    }),
    submitted: iso(shift(-2)),
    updated: iso(shift(-2)),
    officerNote: 'Ticket assigned to Regional Facility Management Team (Colombo HQ).',
    history: [
      { status: 'Ticket Opened', day: iso(shift(-2)), note: 'Created via Help & Support Portal.', officer: 'Kasun Perera' }
    ]
  },
  {
    ...seed('TKT-2026-0033', 'Fiber Broadband Extension in Staff Quarter B-04', 'Open', -6, {
      'Ticket category': 'Connectivity & IT',
      'Subject': 'Fiber Broadband Extension in Staff Quarter B-04',
      'Priority': 'Normal',
      'Description': 'Requesting corporate internal fiber broadband connection setup for resident remote access.',
      'Contact information': '077 555 0142'
    }),
    submitted: iso(shift(-6)),
    updated: iso(shift(-6)),
    officerNote: 'Forwarded to Regional Broadband Planning Team.',
    history: [
      { status: 'Ticket Opened', day: iso(shift(-6)), note: 'Created via Help & Support Portal.', officer: 'Kasun Perera' }
    ]
  },
  {
    ...seed('TKT-2026-0019', 'Payroll Deduction Receipt Discrepancy Query', 'In Progress', -10, {
      'Ticket category': 'Rental Payments',
      'Subject': 'Payroll Deduction Receipt Discrepancy Query',
      'Priority': 'High',
      'Description': 'Seeking clarification on the March 2025 payroll rental deduction breakdown statement.',
      'Contact information': '077 555 0142'
    }),
    submitted: iso(shift(-10)),
    updated: iso(shift(-3)),
    officerNote: 'Under verification by SLT Payroll & HR Accounts Division.',
    history: [
      { status: 'Ticket Opened', day: iso(shift(-10)), note: 'Created via Help & Support Portal.', officer: 'Kasun Perera' },
      { status: 'Under Finance Review', day: iso(shift(-3)), note: 'Referred to HR Finance Team.', officer: 'Accounts Officer' }
    ]
  },
  {
    ...seed('TKT-2025-0902', 'Reserved Resident Car Parking Bay Allocation', 'Resolved', -40, {
      'Ticket category': 'Allocation Issues',
      'Subject': 'Reserved Resident Car Parking Bay Allocation',
      'Priority': 'Normal',
      'Description': 'Requesting allocation of designated resident vehicle parking space #12.',
      'Contact information': '077 555 0142'
    }),
    submitted: iso(shift(-40)),
    updated: iso(shift(-35)),
    officerNote: 'Parking slot #12 assigned and gate permit issued.',
    history: [
      { status: 'Ticket Opened', day: iso(shift(-40)), note: 'Created via Help & Support Portal.', officer: 'Kasun Perera' },
      { status: 'Resolved & Closed', day: iso(shift(-35)), note: 'Parking permit issued.', officer: 'Estate Admin' }
    ]
  },
  {
    ...seed('TKT-2025-0780', 'Lease Extension & Agreement Renewal Inquiry', 'Resolved', -60, {
      'Ticket category': 'General Technical Support',
      'Subject': 'Lease Extension & Agreement Renewal Inquiry',
      'Priority': 'Normal',
      'Description': 'Inquiry regarding agreement auto-renewal guidelines for second-year tenure.',
      'Contact information': '077 555 0142'
    }),
    submitted: iso(shift(-60)),
    updated: iso(shift(-55)),
    officerNote: 'Renewal guidelines provided and agreement renewed.',
    history: [
      { status: 'Ticket Opened', day: iso(shift(-60)), note: 'Created via Help & Support Portal.', officer: 'Kasun Perera' },
      { status: 'Resolved', day: iso(shift(-55)), note: 'Information provided.', officer: 'Estates Dept' }
    ]
  }
]

export const maintenanceSeed = [
  seed('MNT-2026-0036', 'Kitchen tap & pipeline leakage', 'Assigned', -4, {
    'Property': quarters[0].name,
    'Unit Number': 'SLT-Q-001-U01',
    'Maintenance Category': 'Plumbing',
    'Priority': 'Normal',
    'Issue Description': 'A slow drip continues after closing the kitchen tap valve.',
    'Preferred appointment date': iso(shift(2)),
    'Contact information': '077 555 0142',
    'Assigned officer': 'Facility Management / Power & AC Division',
    'Estimated completion': iso(shift(4)),
  })
]

export const renovationsSeed: RecordItem[] = [
  {
    id: 'RNV-041',
    title: 'Water Line & Bathroom Fitting Replacement',
    status: 'In Progress',
    created: iso(shift(-15)),
    updated: iso(shift(-2)),
    fields: {
      'Quarter': quarters[0].name,
      'Unit': 'SLT-Q-001-U01',
      'Scope of Work': 'Replacement of worn balcony water valve and main bathroom fittings.',
      'BOQ Reference': 'BOQ-SLT-CMB-2025-01',
      'Estimated Cost': 'LKR 145,000',
      'Approved Cost': 'LKR 140,000',
      'Work Progress': '65%',
      'Monthly Recovery Offset': 'LKR 7,000 / month',
      'Remaining Balance': 'LKR 49,000',
      'Technical Approval': 'Approved by Power & AC Division',
    },
    history: [
      { status: 'Request Submitted', day: iso(shift(-15)), note: 'BOQ estimate attached by employee.', officer: 'Kasun Perera' },
      { status: 'Technical Signoff', day: iso(shift(-12)), note: 'Approved by Facility Manager.', officer: 'Power & AC Division' },
      { status: 'Work in Progress', day: iso(shift(-5)), note: '65% work completed on fittings.', officer: 'Civil Maintenance Crew' },
    ]
  }
]

export const handoversSeed: RecordItem[] = [
  {
    id: 'HND-012',
    title: 'Handover & Vacation for SLT-Q-001-U01',
    status: 'Scheduled',
    created: iso(shift(-10)),
    updated: iso(shift(-1)),
    fields: {
      'Current Quarters': quarters[0].name,
      'Unit Reference': 'SLT-Q-001-U01',
      'Notice Submission Date': iso(shift(-10)),
      'Preferred Vacation Date': iso(shift(15)),
      'Inspection Officer': 'Anusha Rodrigo (RTOM Colombo HQ)',
      'Fittings Checklist': '14/14 items verified OK',
      'Utility Clearance': 'Electricity & Water receipts cleared',
      'Key Return Status': 'Pending physical walk-through',
      'Handover Acceptance': 'Scheduled for 2025-04-15',
    },
    history: [
      { status: 'Vacation Notice Submitted', day: iso(shift(-10)), note: 'Employee lodged vacation notice.', officer: 'Kasun Perera' },
      { status: 'Inspection Scheduled', day: iso(shift(-5)), note: 'RTOM officer assigned for physical inspection.', officer: 'RTOM Colombo HQ' },
    ]
  }
]

export function employeeAppointments(records: RecordItem[]) {
  return records.flatMap(record => {
    const preferred = record.fields['Preferred appointment date']
    if (!preferred || ['Draft', 'Rejected', 'Cancelled'].includes(record.status)) return []
    const day = new Date(`${preferred}T12:00:00`)
    if (!Number.isFinite(+day)) return []
    return [{ id: `appointment-${record.id}`, title: `Preferred maintenance visit: ${record.title}`, day, page: 'maintenance' as const, reference: record.id, status: record.status }]
  })
}

export type DocumentItem = { id: string; title: string; category: string; status: string; created: string; expiry?: string; text?: string; remarks?: string; file?: File }
export const documentCategories = [
  'Employee Documents',
  'Application Documents',
  'Approval Letters',
  'Offer Letters',
  'Quarters Agreements',
  'Allocation Documents',
  'Handover Documents',
  'Rental Statements',
  'Rejection Notices',
  'Maintenance Documents',
  'Renovation Documents',
  'Other Supporting Documents'
]

export const docSeed: DocumentItem[] = [
  {
    id: 'letter',
    title: 'Official Quarters Allocation Letter',
    category: 'Allocation Documents',
    status: 'Verified',
    created: iso(allocated),
    text: `SRI LANKA TELECOM PLC\nQuarters & Accommodation Division\n\nOFFICIAL ALLOCATION LETTER\nRef: ALC-SLT-Q001-024\n\nEmployee Name: Kasun Perera (SLT-10428)\nAllocated Property: Colombo Executive Staff Quarters (SLT-Q-001)\nAllocated Unit: SLT-Q-001-U01 (Floor 02)\nEffective Allocation Date: ${date(allocated)}\n\nThis allocation is governed by official SLTMOBITEL accommodation rules. Monthly rental deduction of LKR 28,500 (10% Category Rate) shall be automatically processed via SLT Payroll.`
  },
  {
    id: 'agreement',
    title: 'Executive Staff Accommodation Agreement',
    category: 'Quarters Agreements',
    status: 'Active',
    created: iso(allocated),
    expiry: iso(expiry),
    text: `SRI LANKA TELECOM PLC\nAgreement Ref: ${agreementRef}\n\nTENANCY AGREEMENT FOR SLT QUARTERS\n\nTenant: Kasun Perera (Senior Network Engineer, E3)\nProperty: ${quarters[0].name}, Unit SLT-Q-001-U01\nTenancy Period: ${date(allocated)} to ${date(expiry)}\nMonthly Rental Rate: ${money(quarters[0].rental)} (10% Executive Normal Category Rate)\n\nTerms & Conditions:\n1. The tenant agrees to maintain the property in clean and good condition.\n2. Utility bills (Electricity and Water) are paid directly by the tenant.\n3. Modification of structural fittings requires prior written approval from Facility Management.`
  },
  {
    id: 'statement-march',
    title: 'March 2025 Rental Deduction Statement',
    category: 'Rental Statements',
    status: 'Posted',
    created: iso(shift(-15)),
    text: `SRI LANKA TELECOM PLC - PAYROLL DEDUCTION ADVICE\nPeriod: March 2025\nReference: OB-EXEC-202503-091\n\nEmployee: Kasun Perera (SLT-10428)\nQuarters ID: SLT-Q-001-U01\nBase Rental: LKR 28,500\nPayroll Status: Posted & Reconciled`
  },
  {
    id: 'boq-renovation',
    title: 'Balcony Water Valve Renovation BOQ Specification',
    category: 'Renovation Documents',
    status: 'Approved',
    created: iso(shift(-15)),
    text: `BOQ Specification: BOQ-SLT-CMB-2025-01\nProperty: SLT-Q-001-U01\nApproved Cost: LKR 140,000\nMonthly Offset: LKR 7,000 / month`
  }
]

export type Notice = { id: string; title: string; text: string; category: string; when: Date; read: boolean; page: Page }
export const noticeCategories = [
  'Application Updates',
  'Waiting List Updates',
  'Quarter Availability',
  'Allocation Notifications',
  'Payment Reminders',
  'Payroll Updates',
  'Agreement Expiry',
  'Maintenance Updates',
  'Renovation Updates',
  'Document Verification',
  'Transfer Requests',
  'Renewal Requests',
  'Handover Updates',
  'Profile Corrections',
  'General Announcements'
]

export const noticeSeed: Notice[] = [
  { id: '1', title: 'Upcoming monthly rental deduction', text: `Payroll period: ${date(due)} · ${money(current.rental)} (10% Normal Category Rate).`, category: 'Payment Reminders', when: shift(-1), read: false, page: 'payments' },
  { id: '2', title: 'Application under RTOM Review', text: 'Your application APP-2026-0142 for Negombo Regional Quarters is being reviewed by RTOM Negombo.', category: 'Application Updates', when: shift(-2), read: false, page: 'applications' },
  { id: '3', title: 'Maintenance request assigned', text: 'Your kitchen tap request (MNT-2026-0036) was assigned to Facility Management / Power & AC Division.', category: 'Maintenance Updates', when: shift(-3), read: false, page: 'maintenance' },
  { id: '4', title: 'Agreement expiry notice', text: `Your current quarters agreement expires on ${date(expiry)}. Initiate renewal if required.`, category: 'Agreement Expiry', when: shift(-5), read: true, page: 'agreements' },
  { id: '5', title: 'Waiting list position update', text: `${quarters[4].name} · You are currently Position #1 in the waiting list queue.`, category: 'Waiting List Updates', when: shift(-8), read: true, page: 'waiting-list' },
]

export const payments = [
  { id: 'PAY-2025-03', month: shift(-15), base: 28500, adjustment: 0, refund: 0, status: 'Posted & Reconciled', ref: 'OB-EXEC-202503-091' },
  { id: 'PAY-2025-02', month: shift(-45), base: 28500, adjustment: 0, refund: 0, status: 'Posted & Reconciled', ref: 'OB-EXEC-202502-088' },
  { id: 'PAY-2025-01', month: shift(-75), base: 28500, adjustment: -500, refund: 0, status: 'Posted & Reconciled', ref: 'OB-EXEC-202501-054' },
  { id: 'PAY-2024-12', month: shift(-105), base: 28500, adjustment: 0, refund: 0, status: 'Posted & Reconciled', ref: 'OB-EXEC-202412-033' },
  { id: 'PAY-2024-11', month: shift(-135), base: 28500, adjustment: 0, refund: 250, status: 'Posted & Reconciled', ref: 'OB-EXEC-202411-012' },
]

export const deductionTotal = ({ base, adjustment, refund }: Pick<typeof payments[number], 'base' | 'adjustment' | 'refund'>) => base + adjustment - refund
