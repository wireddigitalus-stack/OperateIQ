// Pre-populated 35-unit mixed portfolio dataset (24 Apartments + 6 Commercial Suites + 5 Residential Homes/Duplexes)
// Powers both the compact Homepage Hero Preview (/) and the full-screen Interactive Test Drive (/test-drive).
// All interactions stay 100% client-side — zero login, zero API calls, instant reset.

export type SandboxTab = "overview" | "maintenance" | "cleaning" | "parking" | "rent";
export type AssetType = "apartments" | "commercial" | "residential";
export type PortfolioFilter = "all" | AssetType;

const VALID_SANDBOX_TABS: SandboxTab[] = ["overview", "maintenance", "cleaning", "parking", "rent"];

export function parseSandboxTab(raw?: string | null): SandboxTab {
  if (raw && VALID_SANDBOX_TABS.includes(raw as SandboxTab)) return raw as SandboxTab;
  return "overview";
}

export type UnitStatus = "occupied" | "turnover" | "ready";
export type RentStatus = "paid" | "due" | "late" | "vacant";
export type PaymentMethod = "Zelle" | "Check" | "ACH" | "Venmo" | "Cash" | "—";

export interface SandboxProperty {
  id: string;
  name: string;
  shortName: string;
  assetType: AssetType;
  address: string;
  unitCount: number;
  summary: string;
}

export interface SandboxUnit {
  unit: string;
  propertyName: string;
  assetType: AssetType;
  groupLabel: string; // e.g. "Floor 1", "Floor 2", "Commercial Suites", "Homes & Duplexes"
  layout: string;
  sqft: number;
  tenant: string | null;
  phone: string | null;
  monthlyRent: number;
  status: UnitStatus;
  rentStatus: RentStatus;
  paymentMethod: PaymentMethod;
  leaseEnd: string | null;
  parkingStall: string | null;
}

export type TicketPriority = "urgent" | "high" | "medium" | "low";
export type TicketStatus = "open" | "in_progress" | "completed";

export interface SandboxTicket {
  id: string;
  unit: string;
  propertyName: string;
  assetType: AssetType;
  title: string;
  category: "Plumbing" | "HVAC" | "Electrical" | "Turnover" | "Appliance" | "Preventive";
  priority: TicketPriority;
  status: TicketStatus;
  assignedTo: string;
  reportedAgo: string;
  estCost: number;
  notes: string;
}

export type CleaningStatus = "scheduled" | "in_progress" | "done";

export interface CleaningChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface SandboxCleaningTask {
  id: string;
  target: string;
  propertyName: string;
  assetType: AssetType;
  unit?: string;
  type: "turnover" | "common";
  day: string;
  timeWindow: string;
  cleaner: string;
  status: CleaningStatus;
  moveInDate?: string;
  checklist: CleaningChecklistItem[];
}

export type StallZone = "covered" | "surface" | "commercial" | "ev" | "visitor";
export type StallStatus = "assigned" | "open" | "visitor" | "violation";

export interface SandboxParkingStall {
  id: string;
  zone: StallZone;
  assetType: AssetType;
  status: StallStatus;
  unit: string | null;
  holderName: string | null;
  vehicle: string | null;
  plate: string | null;
  permitNo: string | null;
  monthlyFee: number;
  note?: string;
}

export const SANDBOX_PROPERTIES: SandboxProperty[] = [
  {
    id: "maple-ridge",
    name: "Maple Ridge Apartments",
    shortName: "Maple Ridge Apts",
    assetType: "apartments",
    address: "420 Maple Ridge Dr · 2-Story Walk-Up",
    unitCount: 24,
    summary: "24 apartment units · Covered & surface parking · Make-ready turnovers",
  },
  {
    id: "main-st-plaza",
    name: "Main Street Commercial Plaza",
    shortName: "Main St. Plaza",
    assetType: "commercial",
    address: "110 E Main St · Retail, Office & Flex",
    unitCount: 6,
    summary: "6 commercial suites · Optional CAM/NNN · Reserved tenant & customer bays",
  },
  {
    id: "oak-hollow",
    name: "Oak Hollow Residential",
    shortName: "Oak Hollow Homes",
    assetType: "residential",
    address: "Oak Ln & Creek Rd · Houses & Duplexes",
    unitCount: 5,
    summary: "5 residential rentals · Check/Zelle/Cash rent · Handyman dispatch",
  },
];

export const SANDBOX_BUILDING = {
  name: "Regional Mixed Portfolio",
  address: "3 Properties · 24 Apartments · 6 Commercial Suites · 5 Residential Homes",
  totalUnits: 35,
  totalStalls: 38,
  crewMembers: ["Mike R. (Lead Tech)", "Carlos M. (HVAC/Plumb)", "Hannah K. (General)"],
  cleaners: ["Elena V.", "Rosa G.", "Marcus T."],
} as const;

export const INITIAL_UNITS: SandboxUnit[] = [
  // ── Maple Ridge Apartments: Floor 1 (12 units: 101–112) ──
  { unit: "101", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 1", layout: "2BR / 1BA", sqft: 890, tenant: "Jordan & Maya Alvarez", phone: "(555) 201-4410", monthlyRent: 1475, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Aug 31, 2027", parkingStall: "A-01" },
  { unit: "102", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 1", layout: "1BR / 1BA", sqft: 680, tenant: "Evelyn Brooks", phone: "(555) 201-4412", monthlyRent: 1240, status: "occupied", rentStatus: "paid", paymentMethod: "Check", leaseEnd: "May 31, 2027", parkingStall: "A-02" },
  { unit: "103", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 1", layout: "1BR / 1BA", sqft: 680, tenant: "Devon Carter", phone: "(555) 201-4419", monthlyRent: 1250, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Nov 30, 2026", parkingStall: "A-03" },
  { unit: "104", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 1", layout: "2BR / 1BA", sqft: 890, tenant: null, phone: null, monthlyRent: 1495, status: "turnover", rentStatus: "vacant", paymentMethod: "—", leaseEnd: null, parkingStall: null },
  { unit: "105", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 1", layout: "Studio", sqft: 510, tenant: "Priya Nair", phone: "(555) 201-4425", monthlyRent: 1050, status: "occupied", rentStatus: "paid", paymentMethod: "Venmo", leaseEnd: "Mar 31, 2027", parkingStall: "B-01" },
  { unit: "106", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 1", layout: "1BR / 1BA", sqft: 680, tenant: "Samuel Okafor", phone: "(555) 201-4428", monthlyRent: 1265, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Sep 30, 2027", parkingStall: "EV-01" },
  { unit: "107", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 1", layout: "2BR / 2BA", sqft: 980, tenant: "Hannah & Ben Kowalski", phone: "(555) 201-4431", monthlyRent: 1625, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Jul 31, 2027", parkingStall: "A-04" },
  { unit: "108", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 1", layout: "1BR / 1BA", sqft: 680, tenant: "Trevor Lawson", phone: "(555) 201-4435", monthlyRent: 1250, status: "occupied", rentStatus: "late", paymentMethod: "—", leaseEnd: "Feb 28, 2027", parkingStall: "B-02" },
  { unit: "109", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 1", layout: "1BR / 1BA", sqft: 680, tenant: "Carmen Delgado", phone: "(555) 201-4439", monthlyRent: 1245, status: "occupied", rentStatus: "paid", paymentMethod: "Check", leaseEnd: "Jun 30, 2027", parkingStall: "A-05" },
  { unit: "110", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 1", layout: "Studio", sqft: 510, tenant: "Liam Gallagher", phone: "(555) 201-4442", monthlyRent: 1060, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Apr 30, 2027", parkingStall: "B-03" },
  { unit: "111", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 1", layout: "2BR / 1BA", sqft: 890, tenant: "Nadia Benali", phone: "(555) 201-4446", monthlyRent: 1480, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Oct 31, 2027", parkingStall: "A-06" },
  { unit: "112", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 1", layout: "2BR / 2BA", sqft: 980, tenant: "Walter & Jean Miller", phone: "(555) 201-4450", monthlyRent: 1610, status: "occupied", rentStatus: "paid", paymentMethod: "Check", leaseEnd: "Dec 31, 2026", parkingStall: "B-04" },

  // ── Maple Ridge Apartments: Floor 2 (12 units: 201–212) ──
  { unit: "201", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 2", layout: "2BR / 1BA", sqft: 890, tenant: "Ashley Morales", phone: "(555) 201-4501", monthlyRent: 1490, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Aug 31, 2027", parkingStall: "A-08" },
  { unit: "202", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 2", layout: "1BR / 1BA", sqft: 680, tenant: "Gavin Cho", phone: "(555) 201-4504", monthlyRent: 1275, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Jul 31, 2027", parkingStall: "EV-02" },
  { unit: "203", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 2", layout: "1BR / 1BA", sqft: 680, tenant: "Rachel Simmons", phone: "(555) 201-4508", monthlyRent: 1260, status: "occupied", rentStatus: "paid", paymentMethod: "Venmo", leaseEnd: "Sep 30, 2027", parkingStall: "B-06" },
  { unit: "204", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 2", layout: "2BR / 1BA", sqft: 890, tenant: "Marcus & Kayla Reed", phone: "(555) 201-4511", monthlyRent: 1510, status: "occupied", rentStatus: "due", paymentMethod: "—", leaseEnd: "May 31, 2027", parkingStall: null },
  { unit: "205", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 2", layout: "Studio", sqft: 510, tenant: "Owen McAllister", phone: "(555) 201-4515", monthlyRent: 1075, status: "occupied", rentStatus: "paid", paymentMethod: "Cash", leaseEnd: "Jan 31, 2027", parkingStall: "B-07" },
  { unit: "206", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 2", layout: "1BR / 1BA", sqft: 680, tenant: "Brianna Foster", phone: "(555) 201-4518", monthlyRent: 1280, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Jun 30, 2027", parkingStall: "A-10" },
  { unit: "207", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 2", layout: "2BR / 2BA", sqft: 980, tenant: "Derek & Chloe Tan", phone: "(555) 201-4522", monthlyRent: 1640, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Nov 30, 2027", parkingStall: "B-08" },
  { unit: "208", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 2", layout: "2BR / 2BA", sqft: 980, tenant: null, phone: null, monthlyRent: 1650, status: "turnover", rentStatus: "vacant", paymentMethod: "—", leaseEnd: null, parkingStall: null },
  { unit: "209", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 2", layout: "1BR / 1BA", sqft: 680, tenant: "Isaac Mendoza", phone: "(555) 201-4530", monthlyRent: 1270, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Apr 30, 2027", parkingStall: "B-10" },
  { unit: "210", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 2", layout: "Studio", sqft: 510, tenant: "Chloe Zimmerman", phone: "(555) 201-4533", monthlyRent: 1065, status: "occupied", rentStatus: "paid", paymentMethod: "Venmo", leaseEnd: "Aug 31, 2027", parkingStall: null },
  { unit: "211", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 2", layout: "2BR / 1BA", sqft: 890, tenant: "Caleb & Nina Park", phone: "(555) 201-4538", monthlyRent: 1500, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Dec 31, 2026", parkingStall: "A-12" },
  { unit: "212", propertyName: "Maple Ridge Apartments", assetType: "apartments", groupLabel: "Maple Ridge · Floor 2", layout: "2BR / 2BA", sqft: 980, tenant: "Victor & Elena Popov", phone: "(555) 201-4541", monthlyRent: 1650, status: "occupied", rentStatus: "paid", paymentMethod: "Check", leaseEnd: "Oct 31, 2027", parkingStall: "B-11" },

  // ── Main Street Commercial Plaza (6 commercial suites: Ste A – Ste F) ──
  { unit: "Ste A", propertyName: "Main Street Commercial Plaza", assetType: "commercial", groupLabel: "Main St. Plaza · Commercial Suites", layout: "Retail · Café", sqft: 1450, tenant: "Cornerstone Roasters", phone: "(555) 301-1101", monthlyRent: 2850, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Dec 31, 2028", parkingStall: "C-01" },
  { unit: "Ste B", propertyName: "Main Street Commercial Plaza", assetType: "commercial", groupLabel: "Main St. Plaza · Commercial Suites", layout: "Medical · Office", sqft: 2100, tenant: "Valley Family Dental", phone: "(555) 301-1102", monthlyRent: 4200, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Jun 30, 2029", parkingStall: "C-02" },
  { unit: "Ste C", propertyName: "Main Street Commercial Plaza", assetType: "commercial", groupLabel: "Main St. Plaza · Commercial Suites", layout: "Office · NNN", sqft: 1200, tenant: "Summit Tax & CPA", phone: "(555) 301-1103", monthlyRent: 2350, status: "occupied", rentStatus: "due", paymentMethod: "—", leaseEnd: "Sep 30, 2027", parkingStall: "C-03" },
  { unit: "Ste D", propertyName: "Main Street Commercial Plaza", assetType: "commercial", groupLabel: "Main St. Plaza · Commercial Suites", layout: "Retail · Clinic", sqft: 1800, tenant: "Blue Ridge Physical Therapy", phone: "(555) 301-1104", monthlyRent: 3400, status: "occupied", rentStatus: "paid", paymentMethod: "Check", leaseEnd: "Mar 31, 2028", parkingStall: "C-04" },
  { unit: "Ste E", propertyName: "Main Street Commercial Plaza", assetType: "commercial", groupLabel: "Main St. Plaza · Commercial Suites", layout: "Flex · Warehouse", sqft: 2400, tenant: "Highland Electric Supply", phone: "(555) 301-1105", monthlyRent: 2950, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Nov 30, 2027", parkingStall: "C-05" },
  { unit: "Ste F", propertyName: "Main Street Commercial Plaza", assetType: "commercial", groupLabel: "Main St. Plaza · Commercial Suites", layout: "Studio · Retail", sqft: 950, tenant: "Loom & Frame Print Co.", phone: "(555) 301-1106", monthlyRent: 1750, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Aug 31, 2027", parkingStall: "EV-03" },

  // ── Oak Hollow Residential Rentals (5 houses & duplex units) ──
  { unit: "114 Oak", propertyName: "Oak Hollow Residential", assetType: "residential", groupLabel: "Oak Hollow · Homes & Duplexes", layout: "3BR / 2BA House", sqft: 1580, tenant: "Travis & Haley Boone", phone: "(555) 401-2214", monthlyRent: 1850, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Jul 31, 2027", parkingStall: null },
  { unit: "118-A", propertyName: "Oak Hollow Residential", assetType: "residential", groupLabel: "Oak Hollow · Homes & Duplexes", layout: "2BR / 1BA Duplex", sqft: 940, tenant: "Darius Wright", phone: "(555) 401-2218", monthlyRent: 1295, status: "occupied", rentStatus: "due", paymentMethod: "—", leaseEnd: "Apr 30, 2027", parkingStall: null },
  { unit: "118-B", propertyName: "Oak Hollow Residential", assetType: "residential", groupLabel: "Oak Hollow · Homes & Duplexes", layout: "2BR / 1BA Duplex", sqft: 940, tenant: "Paula Ramirez", phone: "(555) 401-2219", monthlyRent: 1295, status: "occupied", rentStatus: "paid", paymentMethod: "Cash", leaseEnd: "Oct 31, 2027", parkingStall: null },
  { unit: "205 Creek", propertyName: "Oak Hollow Residential", assetType: "residential", groupLabel: "Oak Hollow · Homes & Duplexes", layout: "2BR Cottage", sqft: 1120, tenant: "Ethan Cole", phone: "(555) 401-2205", monthlyRent: 1425, status: "occupied", rentStatus: "paid", paymentMethod: "Check", leaseEnd: "Nov 30, 2027", parkingStall: null },
  { unit: "310 Pine", propertyName: "Oak Hollow Residential", assetType: "residential", groupLabel: "Oak Hollow · Homes & Duplexes", layout: "3BR / 2BA Ranch", sqft: 1640, tenant: "Claire & Tom Hughes", phone: "(555) 401-2310", monthlyRent: 1925, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Sep 30, 2027", parkingStall: null },
];

export const INITIAL_TICKETS: SandboxTicket[] = [
  {
    id: "TKT-412",
    unit: "204",
    propertyName: "Maple Ridge Apartments",
    assetType: "apartments",
    title: "Kitchen sink P-trap leaking under cabinet",
    category: "Plumbing",
    priority: "urgent",
    status: "open",
    assignedTo: "Mike R. (Lead Tech)",
    reportedAgo: "24m ago",
    estCost: 135,
    notes: "Tenant placed bucket under trap; permission to enter granted.",
  },
  {
    id: "TKT-411",
    unit: "Ste B",
    propertyName: "Main Street Commercial Plaza",
    assetType: "commercial",
    title: "Rooftop RTU-2 economizer damper & MERV-13 filter",
    category: "HVAC",
    priority: "high",
    status: "in_progress",
    assignedTo: "Carlos M. (HVAC/Plumb)",
    reportedAgo: "2h ago",
    estCost: 310,
    notes: "Clinic suite requested morning access before 9 AM patients.",
  },
  {
    id: "TKT-410",
    unit: "114 Oak",
    propertyName: "Oak Hollow Residential",
    assetType: "residential",
    title: "Exterior porch GFCI & driveway floodlight sensor",
    category: "Electrical",
    priority: "medium",
    status: "open",
    assignedTo: "Hannah K. (General)",
    reportedAgo: "3h ago",
    estCost: 95,
    notes: "Tenant texted photo; replacement fixture already in truck.",
  },
  {
    id: "TKT-409",
    unit: "104",
    propertyName: "Maple Ridge Apartments",
    assetType: "apartments",
    title: "Turnover drywall patch & bedroom repaint",
    category: "Turnover",
    priority: "high",
    status: "in_progress",
    assignedTo: "Hannah K. (General)",
    reportedAgo: "4h ago",
    estCost: 340,
    notes: "Must finish before Elena's deep clean tomorrow at 10:00 AM.",
  },
  {
    id: "TKT-408",
    unit: "Ste E",
    propertyName: "Main Street Commercial Plaza",
    assetType: "commercial",
    title: "Roll-up loading bay door weather seal replacement",
    category: "Preventive",
    priority: "low",
    status: "open",
    assignedTo: "Mike R. (Lead Tech)",
    reportedAgo: "1d ago",
    estCost: 185,
    notes: "12ft commercial bottom rubber gasket ordered & on site.",
  },
  {
    id: "TKT-407",
    unit: "205 Creek",
    propertyName: "Oak Hollow Residential",
    assetType: "residential",
    title: "Pre-winter well pressure tank & pipe heat tape check",
    category: "Preventive",
    priority: "medium",
    status: "completed",
    assignedTo: "Carlos M. (HVAC/Plumb)",
    reportedAgo: "Yesterday",
    estCost: 110,
    notes: "Completed & photo logged via Crew PIN app.",
  },
  {
    id: "TKT-406",
    unit: "111",
    propertyName: "Maple Ridge Apartments",
    assetType: "apartments",
    title: "Dishwasher drain hose clamp replacement",
    category: "Appliance",
    priority: "low",
    status: "completed",
    assignedTo: "Mike R. (Lead Tech)",
    reportedAgo: "2d ago",
    estCost: 65,
    notes: "Tested full cycle; zero leaks.",
  },
];

export const INITIAL_CLEANING_TASKS: SandboxCleaningTask[] = [
  {
    id: "CLN-104",
    target: "Unit 104 · Full Turnover Clean",
    propertyName: "Maple Ridge Apartments",
    assetType: "apartments",
    unit: "104",
    type: "turnover",
    day: "Today",
    timeWindow: "10:00 AM – 1:30 PM",
    cleaner: "Elena V.",
    status: "in_progress",
    moveInDate: "Dec 12",
    checklist: [
      { id: "c1", label: "Kitchen cabinets, oven & fridge degreaser", done: true },
      { id: "c2", label: "Bathroom tile, vanity & grout sanitize", done: true },
      { id: "c3", label: "LVP floors mopped & baseboards wiped", done: true },
      { id: "c4", label: "Interior windows, sills & blinds", done: false },
      { id: "c5", label: "Final manager photo walkthrough & keys", done: false },
    ],
  },
  {
    id: "CLN-208",
    target: "Unit 208 · Move-Out Deep Clean",
    propertyName: "Maple Ridge Apartments",
    assetType: "apartments",
    unit: "208",
    type: "turnover",
    day: "Tomorrow",
    timeWindow: "9:00 AM – 12:30 PM",
    cleaner: "Rosa G.",
    status: "scheduled",
    moveInDate: "Dec 15",
    checklist: [
      { id: "c1", label: "Kitchen cabinets, oven & fridge degreaser", done: true },
      { id: "c2", label: "Bathroom tile, vanity & grout sanitize", done: false },
      { id: "c3", label: "Carpet steam extraction (2 bedrooms)", done: false },
      { id: "c4", label: "Interior windows, sills & balcony glass", done: false },
      { id: "c5", label: "Final manager photo walkthrough & keys", done: false },
    ],
  },
  {
    id: "CLN-PLAZA",
    target: "Main St. Plaza · Common Restrooms & Storefront Glass",
    propertyName: "Main Street Commercial Plaza",
    assetType: "commercial",
    type: "common",
    day: "Today",
    timeWindow: "6:30 AM – 8:00 AM",
    cleaner: "Marcus T.",
    status: "done",
    checklist: [
      { id: "c1", label: "Clean all 6 storefront entry doors & sidelights", done: true },
      { id: "c2", label: "Sanitize shared commercial corridor restrooms", done: true },
      { id: "c3", label: "Sweep sidewalk apron & empty plaza bins", done: true },
    ],
  },
  {
    id: "CLN-STAIRS",
    target: "Maple Ridge · Hallways, Mailroom & Laundry",
    propertyName: "Maple Ridge Apartments",
    assetType: "apartments",
    type: "common",
    day: "Today",
    timeWindow: "2:00 PM – 4:00 PM",
    cleaner: "Marcus T.",
    status: "scheduled",
    checklist: [
      { id: "c1", label: "Vacuum runner carpets (Floors 1–2)", done: false },
      { id: "c2", label: "Sanitize stair handrails & mail kiosk", done: false },
      { id: "c3", label: "Clear laundry lint traps & mop floor", done: false },
    ],
  },
  {
    id: "CLN-OAK",
    target: "118-A/B Duplex · Yard Curb Appeal & Gutter Check",
    propertyName: "Oak Hollow Residential",
    assetType: "residential",
    type: "common",
    day: "Fri",
    timeWindow: "9:00 AM – 10:30 AM",
    cleaner: "Elena V.",
    status: "scheduled",
    checklist: [
      { id: "c1", label: "Blow leaves off shared driveway & walkways", done: false },
      { id: "c2", label: "Inspect exterior trash bin pad & gate latch", done: false },
      { id: "c3", label: "Upload curb-appeal verification photo", done: false },
    ],
  },
];

export const INITIAL_PARKING_STALLS: SandboxParkingStall[] = [
  // North Row — Covered Apartment Resident (12 stalls: A-01 to A-12)
  { id: "A-01", zone: "covered", assetType: "apartments", status: "assigned", unit: "101", holderName: "Jordan Alvarez", vehicle: "2023 Subaru Outback", plate: "KMR-4821", permitNo: "MR-101", monthlyFee: 65 },
  { id: "A-02", zone: "covered", assetType: "apartments", status: "assigned", unit: "102", holderName: "Evelyn Brooks", vehicle: "2022 Subaru Forester", plate: "EVB-1022", permitNo: "MR-102", monthlyFee: 65 },
  { id: "A-03", zone: "covered", assetType: "apartments", status: "assigned", unit: "103", holderName: "Devon Carter", vehicle: "2021 Honda CR-V", plate: "TPL-9034", permitNo: "MR-103", monthlyFee: 65 },
  { id: "A-04", zone: "covered", assetType: "apartments", status: "assigned", unit: "107", holderName: "Hannah Kowalski", vehicle: "2022 Toyota RAV4", plate: "WND-2190", permitNo: "MR-107", monthlyFee: 65 },
  { id: "A-05", zone: "covered", assetType: "apartments", status: "assigned", unit: "109", holderName: "Carmen Delgado", vehicle: "2020 Mazda CX-5", plate: "BGH-6120", permitNo: "MR-109", monthlyFee: 65 },
  { id: "A-06", zone: "covered", assetType: "apartments", status: "assigned", unit: "111", holderName: "Nadia Benali", vehicle: "2024 Hyundai Tucson", plate: "NVD-3318", permitNo: "MR-111", monthlyFee: 65 },
  { id: "A-07", zone: "covered", assetType: "apartments", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 65, note: "Ready to assign ($65/mo covered)" },
  { id: "A-08", zone: "covered", assetType: "apartments", status: "assigned", unit: "201", holderName: "Ashley Morales", vehicle: "2022 Ford Bronco Sport", plate: "RJT-5509", permitNo: "MR-201", monthlyFee: 65 },
  { id: "A-09", zone: "covered", assetType: "apartments", status: "violation", unit: null, holderName: "Unregistered Vehicle", vehicle: "Silver Honda Civic", plate: "X99-41B", permitNo: "NONE", monthlyFee: 65, note: "24-hr tow warning placed at 8:15 AM" },
  { id: "A-10", zone: "covered", assetType: "apartments", status: "assigned", unit: "206", holderName: "Brianna Foster", vehicle: "2021 VW Tiguan", plate: "FTR-8842", permitNo: "MR-206", monthlyFee: 65 },
  { id: "A-11", zone: "covered", assetType: "apartments", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 65, note: "Open after Unit 104 move-out" },
  { id: "A-12", zone: "covered", assetType: "apartments", status: "assigned", unit: "211", holderName: "Caleb Park", vehicle: "2023 Kia Telluride", plate: "PRK-7714", permitNo: "MR-211", monthlyFee: 65 },

  // South Row — Surface Apartment Resident (12 stalls: B-01 to B-12)
  { id: "B-01", zone: "surface", assetType: "apartments", status: "assigned", unit: "105", holderName: "Priya Nair", vehicle: "2021 Toyota Corolla", plate: "PNR-2041", permitNo: "MR-105", monthlyFee: 45 },
  { id: "B-02", zone: "surface", assetType: "apartments", status: "assigned", unit: "108", holderName: "Trevor Lawson", vehicle: "2019 Ford F-150", plate: "TRV-8801", permitNo: "MR-108", monthlyFee: 45 },
  { id: "B-03", zone: "surface", assetType: "apartments", status: "assigned", unit: "110", holderName: "Liam Gallagher", vehicle: "2020 Subaru Crosstrek", plate: "LMG-5012", permitNo: "MR-110", monthlyFee: 45 },
  { id: "B-04", zone: "surface", assetType: "apartments", status: "assigned", unit: "112", holderName: "Walter Miller", vehicle: "2021 Buick Encore", plate: "WML-1120", permitNo: "MR-112", monthlyFee: 45 },
  { id: "B-05", zone: "surface", assetType: "apartments", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 45, note: "Available surface stall ($45/mo)" },
  { id: "B-06", zone: "surface", assetType: "apartments", status: "assigned", unit: "203", holderName: "Rachel Simmons", vehicle: "2022 Honda Civic", plate: "RSM-6490", permitNo: "MR-203", monthlyFee: 45 },
  { id: "B-07", zone: "surface", assetType: "apartments", status: "assigned", unit: "205", holderName: "Owen McAllister", vehicle: "2018 Chevy Colorado", plate: "OMC-3177", permitNo: "MR-205", monthlyFee: 45 },
  { id: "B-08", zone: "surface", assetType: "apartments", status: "assigned", unit: "207", holderName: "Derek Tan", vehicle: "2024 Rivian R1S", plate: "DTN-6620", permitNo: "MR-207", monthlyFee: 45 },
  { id: "B-09", zone: "surface", assetType: "apartments", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 45, note: "Available surface stall ($45/mo)" },
  { id: "B-10", zone: "surface", assetType: "apartments", status: "assigned", unit: "209", holderName: "Isaac Mendoza", vehicle: "2021 Toyota Tacoma", plate: "IMZ-4419", permitNo: "MR-209", monthlyFee: 45 },
  { id: "B-11", zone: "surface", assetType: "apartments", status: "assigned", unit: "212", holderName: "Victor Popov", vehicle: "2022 Jeep Grand Cherokee", plate: "VPV-1102", permitNo: "MR-212", monthlyFee: 45 },
  { id: "B-12", zone: "surface", assetType: "apartments", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 45, note: "Available surface stall ($45/mo)" },

  // Commercial Plaza Tenant Reserved Bays (6 stalls: C-01 to C-06)
  { id: "C-01", zone: "commercial", assetType: "commercial", status: "assigned", unit: "Ste A", holderName: "Cornerstone Roasters", vehicle: "Delivery Sprinter Van", plate: "COM-401", permitNo: "PLZ-A", monthlyFee: 75 },
  { id: "C-02", zone: "commercial", assetType: "commercial", status: "assigned", unit: "Ste B", holderName: "Valley Family Dental", vehicle: "Dr. Patel · Lexus RX", plate: "COM-402", permitNo: "PLZ-B", monthlyFee: 75 },
  { id: "C-03", zone: "commercial", assetType: "commercial", status: "assigned", unit: "Ste C", holderName: "Summit Tax & CPA", vehicle: "2023 Audi Q5", plate: "COM-403", permitNo: "PLZ-C", monthlyFee: 75 },
  { id: "C-04", zone: "commercial", assetType: "commercial", status: "assigned", unit: "Ste D", holderName: "Blue Ridge PT", vehicle: "Patient Shuttle SUV", plate: "COM-404", permitNo: "PLZ-D", monthlyFee: 75 },
  { id: "C-05", zone: "commercial", assetType: "commercial", status: "assigned", unit: "Ste E", holderName: "Highland Electric", vehicle: "Ford Transit Fleet #2", plate: "COM-405", permitNo: "PLZ-E", monthlyFee: 75 },
  { id: "C-06", zone: "commercial", assetType: "commercial", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 75, note: "Reserved commercial bay open ($75/mo)" },

  // Shared EV Charging Row (4 stalls: EV-01 to EV-04)
  { id: "EV-01", zone: "ev", assetType: "apartments", status: "assigned", unit: "106", holderName: "Samuel Okafor", vehicle: "2024 Tesla Model Y", plate: "EV-8492", permitNo: "EV-106", monthlyFee: 85 },
  { id: "EV-02", zone: "ev", assetType: "apartments", status: "assigned", unit: "202", holderName: "Gavin Cho", vehicle: "2023 Hyundai Ioniq 5", plate: "EV-3104", permitNo: "EV-202", monthlyFee: 85 },
  { id: "EV-03", zone: "ev", assetType: "commercial", status: "assigned", unit: "Ste F", holderName: "Loom & Frame Print", vehicle: "2024 Ford Mustang Mach-E", plate: "EV-5510", permitNo: "EV-PLZ", monthlyFee: 85 },
  { id: "EV-04", zone: "ev", assetType: "apartments", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 85, note: "Level-2 48A charger open ($85/mo)" },

  // Visitor & Commercial Delivery Bays (4 stalls: V-01 to V-04)
  { id: "V-01", zone: "visitor", assetType: "apartments", status: "visitor", unit: "101", holderName: "Guest of Unit 101", vehicle: "Blue Toyota Camry", plate: "GST-441", permitNo: "TMP-09", monthlyFee: 0, note: "Valid through 10:00 PM today" },
  { id: "V-02", zone: "visitor", assetType: "commercial", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 0, note: "Plaza 30-min customer & delivery bay" },
  { id: "V-03", zone: "visitor", assetType: "apartments", status: "violation", unit: null, holderName: "Expired Visitor Pass", vehicle: "Black Dodge Charger", plate: "VLT-772", permitNo: "TMP-02 (EXP)", monthlyFee: 0, note: "Pass expired 48h ago — click to resolve" },
  { id: "V-04", zone: "visitor", assetType: "residential", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 0, note: "Overflow contractor / guest stall" },
];

export interface CashFlowPoint {
  month: string;
  fullMonth: string;
  inflow: number;
  expenses: number;
  net: number;
  isLive?: boolean;
}

interface HistoricalMonthSeed {
  month: string;
  fullMonth: string;
  apartments: { inflow: number; expenses: number };
  commercial: { inflow: number; expenses: number };
  residential: { inflow: number; expenses: number };
}

const HISTORICAL_CASH_FLOW: HistoricalMonthSeed[] = [
  {
    month: "Jul",
    fullMonth: "July",
    apartments: { inflow: 21400, expenses: 9200 },
    commercial: { inflow: 11850, expenses: 3950 },
    residential: { inflow: 5150, expenses: 1950 },
  },
  {
    month: "Aug",
    fullMonth: "August",
    apartments: { inflow: 22100, expenses: 10650 },
    commercial: { inflow: 12050, expenses: 4450 },
    residential: { inflow: 5050, expenses: 2300 },
  },
  {
    month: "Sep",
    fullMonth: "September",
    apartments: { inflow: 25600, expenses: 8500 },
    commercial: { inflow: 14100, expenses: 3700 },
    residential: { inflow: 6100, expenses: 1900 },
  },
  {
    month: "Oct",
    fullMonth: "October",
    apartments: { inflow: 26900, expenses: 8250 },
    commercial: { inflow: 14900, expenses: 3550 },
    residential: { inflow: 6300, expenses: 1800 },
  },
  {
    month: "Nov",
    fullMonth: "November",
    apartments: { inflow: 26400, expenses: 9100 },
    commercial: { inflow: 14750, expenses: 3950 },
    residential: { inflow: 6250, expenses: 1850 },
  },
];

const CURRENT_MONTH_BASE_EXPENSES: Record<AssetType, number> = {
  apartments: 8190,
  commercial: 3520,
  residential: 1690,
};

/**
 * Builds a 6-month Cash Flow series (Jul–Nov historical + live Dec) scoped to the
 * active asset-mix filter, reacting in real time to logged rent payments & parking assignments.
 */
export function buildCashFlowSeries(
  filter: PortfolioFilter,
  liveCollectedRent: number,
  liveParkingRevenue: number
): CashFlowPoint[] {
  const historical: CashFlowPoint[] = HISTORICAL_CASH_FLOW.map((row) => {
    const inflow =
      filter === "all"
        ? row.apartments.inflow + row.commercial.inflow + row.residential.inflow
        : row[filter].inflow;
    const expenses =
      filter === "all"
        ? row.apartments.expenses + row.commercial.expenses + row.residential.expenses
        : row[filter].expenses;
    return {
      month: row.month,
      fullMonth: row.fullMonth,
      inflow,
      expenses,
      net: inflow - expenses,
    };
  });

  const liveInflow = liveCollectedRent + liveParkingRevenue;
  const liveExpenses =
    filter === "all"
      ? CURRENT_MONTH_BASE_EXPENSES.apartments +
        CURRENT_MONTH_BASE_EXPENSES.commercial +
        CURRENT_MONTH_BASE_EXPENSES.residential
      : CURRENT_MONTH_BASE_EXPENSES[filter];

  historical.push({
    month: "Dec",
    fullMonth: "December (Live)",
    inflow: liveInflow,
    expenses: liveExpenses,
    net: liveInflow - liveExpenses,
    isLive: true,
  });

  return historical;
}
