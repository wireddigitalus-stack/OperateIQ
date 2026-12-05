// Pre-populated 35-unit residential apartment building dataset for the no-signup Interactive Sandbox.
// All interactions stay 100% client-side — zero login, zero API calls, instant reset.

export type SandboxTab = "overview" | "maintenance" | "cleaning" | "parking" | "rent";

const VALID_SANDBOX_TABS: SandboxTab[] = ["overview", "maintenance", "cleaning", "parking", "rent"];

export function parseSandboxTab(raw?: string | null): SandboxTab {
  if (raw && VALID_SANDBOX_TABS.includes(raw as SandboxTab)) return raw as SandboxTab;
  return "overview";
}

export type UnitStatus = "occupied" | "turnover" | "ready";
export type RentStatus = "paid" | "due" | "late" | "vacant";
export type PaymentMethod = "Zelle" | "Check" | "ACH" | "Venmo" | "Cash" | "—";

export interface SandboxUnit {
  unit: string;
  floor: 1 | 2 | 3;
  layout: "Studio" | "1BR / 1BA" | "2BR / 1BA" | "2BR / 2BA";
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
  target: string; // e.g. "Unit 104" or "Main Lobby & Mailroom"
  unit?: string; // linked unit for turnover tasks
  type: "turnover" | "common";
  day: string;
  timeWindow: string;
  cleaner: string;
  status: CleaningStatus;
  moveInDate?: string;
  checklist: CleaningChecklistItem[];
}

export type StallZone = "covered" | "surface" | "ev" | "ada" | "visitor";
export type StallStatus = "assigned" | "open" | "visitor" | "violation";

export interface SandboxParkingStall {
  id: string; // e.g. "A-01"
  zone: StallZone;
  status: StallStatus;
  unit: string | null;
  holderName: string | null;
  vehicle: string | null;
  plate: string | null;
  permitNo: string | null;
  monthlyFee: number;
  note?: string;
}

export const SANDBOX_BUILDING = {
  name: "Maple Ridge Apartments",
  address: "420 Maple Ridge Dr · 3-Story Walk-Up",
  totalUnits: 35,
  totalStalls: 38,
  crewMembers: ["Mike R. (Lead Tech)", "Carlos M. (HVAC/Plumb)", "Hannah K. (General)"],
  cleaners: ["Elena V.", "Rosa G.", "Marcus T."],
} as const;

export const INITIAL_UNITS: SandboxUnit[] = [
  // Floor 1 (12 units: 101–112)
  { unit: "101", floor: 1, layout: "2BR / 1BA", sqft: 890, tenant: "Jordan & Maya Alvarez", phone: "(555) 201-4410", monthlyRent: 1475, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Aug 31, 2027", parkingStall: "A-01" },
  { unit: "102", floor: 1, layout: "1BR / 1BA", sqft: 680, tenant: "Evelyn Brooks", phone: "(555) 201-4412", monthlyRent: 1240, status: "occupied", rentStatus: "paid", paymentMethod: "Check", leaseEnd: "May 31, 2027", parkingStall: "ADA-01" },
  { unit: "103", floor: 1, layout: "1BR / 1BA", sqft: 680, tenant: "Devon Carter", phone: "(555) 201-4419", monthlyRent: 1250, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Nov 30, 2026", parkingStall: "A-02" },
  { unit: "104", floor: 1, layout: "2BR / 1BA", sqft: 890, tenant: null, phone: null, monthlyRent: 1495, status: "turnover", rentStatus: "vacant", paymentMethod: "—", leaseEnd: null, parkingStall: null },
  { unit: "105", floor: 1, layout: "Studio", sqft: 510, tenant: "Priya Nair", phone: "(555) 201-4425", monthlyRent: 1050, status: "occupied", rentStatus: "paid", paymentMethod: "Venmo", leaseEnd: "Mar 31, 2027", parkingStall: "B-01" },
  { unit: "106", floor: 1, layout: "1BR / 1BA", sqft: 680, tenant: "Samuel Okafor", phone: "(555) 201-4428", monthlyRent: 1265, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Sep 30, 2027", parkingStall: "EV-01" },
  { unit: "107", floor: 1, layout: "2BR / 2BA", sqft: 980, tenant: "Hannah & Ben Kowalski", phone: "(555) 201-4431", monthlyRent: 1625, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Jul 31, 2027", parkingStall: "A-03" },
  { unit: "108", floor: 1, layout: "1BR / 1BA", sqft: 680, tenant: "Trevor Lawson", phone: "(555) 201-4435", monthlyRent: 1250, status: "occupied", rentStatus: "late", paymentMethod: "—", leaseEnd: "Feb 28, 2027", parkingStall: "B-02" },
  { unit: "109", floor: 1, layout: "1BR / 1BA", sqft: 680, tenant: "Carmen Delgado", phone: "(555) 201-4439", monthlyRent: 1245, status: "occupied", rentStatus: "paid", paymentMethod: "Check", leaseEnd: "Jun 30, 2027", parkingStall: "A-04" },
  { unit: "110", floor: 1, layout: "Studio", sqft: 510, tenant: "Liam Gallagher", phone: "(555) 201-4442", monthlyRent: 1060, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Apr 30, 2027", parkingStall: "B-03" },
  { unit: "111", floor: 1, layout: "2BR / 1BA", sqft: 890, tenant: "Nadia Benali", phone: "(555) 201-4446", monthlyRent: 1480, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Oct 31, 2027", parkingStall: "A-05" },
  { unit: "112", floor: 1, layout: "2BR / 2BA", sqft: 980, tenant: "Walter & Jean Miller", phone: "(555) 201-4450", monthlyRent: 1610, status: "occupied", rentStatus: "paid", paymentMethod: "Check", leaseEnd: "Dec 31, 2026", parkingStall: "ADA-02" },

  // Floor 2 (12 units: 201–212)
  { unit: "201", floor: 2, layout: "2BR / 1BA", sqft: 890, tenant: "Ashley Morales", phone: "(555) 201-4501", monthlyRent: 1490, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Aug 31, 2027", parkingStall: "A-06" },
  { unit: "202", floor: 2, layout: "1BR / 1BA", sqft: 680, tenant: "Gavin Cho", phone: "(555) 201-4504", monthlyRent: 1275, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Jul 31, 2027", parkingStall: "EV-02" },
  { unit: "203", floor: 2, layout: "1BR / 1BA", sqft: 680, tenant: "Rachel Simmons", phone: "(555) 201-4508", monthlyRent: 1260, status: "occupied", rentStatus: "paid", paymentMethod: "Venmo", leaseEnd: "Sep 30, 2027", parkingStall: "B-04" },
  { unit: "204", floor: 2, layout: "2BR / 1BA", sqft: 890, tenant: "Marcus & Kayla Reed", phone: "(555) 201-4511", monthlyRent: 1510, status: "occupied", rentStatus: "due", paymentMethod: "—", leaseEnd: "May 31, 2027", parkingStall: null },
  { unit: "205", floor: 2, layout: "Studio", sqft: 510, tenant: "Owen McAllister", phone: "(555) 201-4515", monthlyRent: 1075, status: "occupied", rentStatus: "paid", paymentMethod: "Cash", leaseEnd: "Jan 31, 2027", parkingStall: "B-06" },
  { unit: "206", floor: 2, layout: "1BR / 1BA", sqft: 680, tenant: "Brianna Foster", phone: "(555) 201-4518", monthlyRent: 1280, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Jun 30, 2027", parkingStall: "A-08" },
  { unit: "207", floor: 2, layout: "2BR / 2BA", sqft: 980, tenant: "Derek & Chloe Tan", phone: "(555) 201-4522", monthlyRent: 1640, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Nov 30, 2027", parkingStall: "EV-03" },
  { unit: "208", floor: 2, layout: "1BR / 1BA", sqft: 680, tenant: "Tessa Whitaker", phone: "(555) 201-4527", monthlyRent: 1265, status: "occupied", rentStatus: "paid", paymentMethod: "Check", leaseEnd: "Mar 31, 2027", parkingStall: "B-07" },
  { unit: "209", floor: 2, layout: "1BR / 1BA", sqft: 680, tenant: "Isaac Mendoza", phone: "(555) 201-4530", monthlyRent: 1270, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Apr 30, 2027", parkingStall: "B-08" },
  { unit: "210", floor: 2, layout: "Studio", sqft: 510, tenant: "Chloe Zimmerman", phone: "(555) 201-4533", monthlyRent: 1065, status: "occupied", rentStatus: "paid", paymentMethod: "Venmo", leaseEnd: "Aug 31, 2027", parkingStall: null },
  { unit: "211", floor: 2, layout: "2BR / 1BA", sqft: 890, tenant: "Caleb & Nina Park", phone: "(555) 201-4538", monthlyRent: 1500, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Dec 31, 2026", parkingStall: "A-10" },
  { unit: "212", floor: 2, layout: "2BR / 2BA", sqft: 980, tenant: "Victor & Elena Popov", phone: "(555) 201-4541", monthlyRent: 1650, status: "occupied", rentStatus: "paid", paymentMethod: "Check", leaseEnd: "Oct 31, 2027", parkingStall: "A-12" },

  // Floor 3 (11 units: 301–311)
  { unit: "301", floor: 3, layout: "2BR / 2BA", sqft: 980, tenant: "Sophia Lindqvist", phone: "(555) 201-4601", monthlyRent: 1665, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Sep 30, 2027", parkingStall: "B-10" },
  { unit: "302", floor: 3, layout: "1BR / 1BA", sqft: 680, tenant: "Malik Henderson", phone: "(555) 201-4605", monthlyRent: 1290, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Jul 31, 2027", parkingStall: "B-11" },
  { unit: "303", floor: 3, layout: "1BR / 1BA", sqft: 680, tenant: "Grace & Noah Ellis", phone: "(555) 201-4609", monthlyRent: 1285, status: "occupied", rentStatus: "paid", paymentMethod: "Check", leaseEnd: "May 31, 2027", parkingStall: null },
  { unit: "304", floor: 3, layout: "2BR / 1BA", sqft: 890, tenant: "Kendra Vance", phone: "(555) 201-4614", monthlyRent: 1525, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Aug 31, 2027", parkingStall: null },
  { unit: "305", floor: 3, layout: "Studio", sqft: 510, tenant: "Austin Bell", phone: "(555) 201-4618", monthlyRent: 1090, status: "occupied", rentStatus: "paid", paymentMethod: "Venmo", leaseEnd: "Feb 28, 2027", parkingStall: null },
  { unit: "306", floor: 3, layout: "1BR / 1BA", sqft: 680, tenant: "Megan O'Connor", phone: "(555) 201-4622", monthlyRent: 1295, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Jun 30, 2027", parkingStall: null },
  { unit: "307", floor: 3, layout: "2BR / 1BA", sqft: 890, tenant: "Darius Wright", phone: "(555) 201-4626", monthlyRent: 1520, status: "occupied", rentStatus: "due", paymentMethod: "—", leaseEnd: "Apr 30, 2027", parkingStall: null },
  { unit: "308", floor: 3, layout: "1BR / 1BA", sqft: 680, tenant: "Paula Ramirez", phone: "(555) 201-4631", monthlyRent: 1290, status: "occupied", rentStatus: "paid", paymentMethod: "Cash", leaseEnd: "Oct 31, 2027", parkingStall: null },
  { unit: "309", floor: 3, layout: "2BR / 2BA", sqft: 980, tenant: null, phone: null, monthlyRent: 1675, status: "turnover", rentStatus: "vacant", paymentMethod: "—", leaseEnd: null, parkingStall: null },
  { unit: "310", floor: 3, layout: "1BR / 1BA", sqft: 680, tenant: "Ethan Cole", phone: "(555) 201-4637", monthlyRent: 1295, status: "occupied", rentStatus: "paid", paymentMethod: "Zelle", leaseEnd: "Nov 30, 2027", parkingStall: null },
  { unit: "311", floor: 3, layout: "2BR / 2BA", sqft: 980, tenant: "Claire & Tom Hughes", phone: "(555) 201-4640", monthlyRent: 1680, status: "occupied", rentStatus: "paid", paymentMethod: "ACH", leaseEnd: "Sep 30, 2027", parkingStall: null },
];

export const INITIAL_TICKETS: SandboxTicket[] = [
  {
    id: "TKT-412",
    unit: "204",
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
    unit: "108",
    title: "Heat pump blowing cool air in living room",
    category: "HVAC",
    priority: "high",
    status: "in_progress",
    assignedTo: "Carlos M. (HVAC/Plumb)",
    reportedAgo: "2h ago",
    estCost: 220,
    notes: "Capacitor + thermostat diagnostic underway on Floor 1 condenser.",
  },
  {
    id: "TKT-410",
    unit: "104",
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
    id: "TKT-409",
    unit: "309",
    title: "Replace bathroom exhaust fan & LED vanity",
    category: "Electrical",
    priority: "medium",
    status: "open",
    assignedTo: "Mike R. (Lead Tech)",
    reportedAgo: "6h ago",
    estCost: 165,
    notes: "Turnover punch-list item ahead of Dec 15 move-in.",
  },
  {
    id: "TKT-408",
    unit: "Common",
    title: "Quarterly MERV-11 HVAC filter swap (Floors 1–3)",
    category: "Preventive",
    priority: "low",
    status: "open",
    assignedTo: "Carlos M. (HVAC/Plumb)",
    reportedAgo: "1d ago",
    estCost: 180,
    notes: "12 filters stocked in utility closet B.",
  },
  {
    id: "TKT-407",
    unit: "111",
    title: "Dishwasher drain hose clamp replacement",
    category: "Appliance",
    priority: "medium",
    status: "completed",
    assignedTo: "Mike R. (Lead Tech)",
    reportedAgo: "Yesterday",
    estCost: 65,
    notes: "Completed & photo logged via Crew PIN app.",
  },
  {
    id: "TKT-406",
    unit: "209",
    title: "GFCI bathroom outlet reset & replacement",
    category: "Electrical",
    priority: "low",
    status: "completed",
    assignedTo: "Hannah K. (General)",
    reportedAgo: "2d ago",
    estCost: 48,
    notes: "Tested 20A GFCI; resident confirmed working.",
  },
];

export const INITIAL_CLEANING_TASKS: SandboxCleaningTask[] = [
  {
    id: "CLN-104",
    target: "Unit 104 · Full Turnover Clean",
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
    id: "CLN-309",
    target: "Unit 309 · Move-Out Deep Clean",
    unit: "309",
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
    id: "CLN-LOBBY",
    target: "Main Lobby, Mailroom & Entry Glass",
    type: "common",
    day: "Today",
    timeWindow: "7:30 AM – 9:00 AM",
    cleaner: "Marcus T.",
    status: "done",
    checklist: [
      { id: "c1", label: "Glass vestibule doors & brass handles", done: true },
      { id: "c2", label: "Mail kiosk wipe-down & recycling clear", done: true },
      { id: "c3", label: "Sweep & damp-mop entry tile", done: true },
    ],
  },
  {
    id: "CLN-STAIRS",
    target: "Floors 1–3 Hallways & North/South Stairwells",
    type: "common",
    day: "Today",
    timeWindow: "2:00 PM – 4:00 PM",
    cleaner: "Marcus T.",
    status: "scheduled",
    checklist: [
      { id: "c1", label: "Vacuum runner carpets (Floors 1–3)", done: false },
      { id: "c2", label: "Sanitize stair handrails & exit signs", done: false },
      { id: "c3", label: "Check hallway sconce bulbs", done: false },
    ],
  },
  {
    id: "CLN-LAUNDRY",
    target: "Shared Laundry Room & Trash Chute Alcoves",
    type: "common",
    day: "Fri",
    timeWindow: "8:00 AM – 9:30 AM",
    cleaner: "Elena V.",
    status: "scheduled",
    checklist: [
      { id: "c1", label: "Clear lint traps & wipe folding tables", done: false },
      { id: "c2", label: "Disinfect trash alcove doors & mop floor", done: false },
      { id: "c3", label: "Restock supply checklist photo", done: false },
    ],
  },
];

export const INITIAL_PARKING_STALLS: SandboxParkingStall[] = [
  // North Row — Covered Resident (12 stalls: A-01 to A-12)
  { id: "A-01", zone: "covered", status: "assigned", unit: "101", holderName: "Jordan Alvarez", vehicle: "2023 Subaru Outback", plate: "KMR-4821", permitNo: "MR-101", monthlyFee: 65 },
  { id: "A-02", zone: "covered", status: "assigned", unit: "103", holderName: "Devon Carter", vehicle: "2021 Honda CR-V", plate: "TPL-9034", permitNo: "MR-103", monthlyFee: 65 },
  { id: "A-03", zone: "covered", status: "assigned", unit: "107", holderName: "Hannah Kowalski", vehicle: "2022 Toyota RAV4", plate: "WND-2190", permitNo: "MR-107", monthlyFee: 65 },
  { id: "A-04", zone: "covered", status: "assigned", unit: "109", holderName: "Carmen Delgado", vehicle: "2020 Mazda CX-5", plate: "BGH-6120", permitNo: "MR-109", monthlyFee: 65 },
  { id: "A-05", zone: "covered", status: "assigned", unit: "111", holderName: "Nadia Benali", vehicle: "2024 Hyundai Tucson", plate: "NVD-3318", permitNo: "MR-111", monthlyFee: 65 },
  { id: "A-06", zone: "covered", status: "assigned", unit: "201", holderName: "Ashley Morales", vehicle: "2022 Ford Bronco Sport", plate: "RJT-5509", permitNo: "MR-201", monthlyFee: 65 },
  { id: "A-07", zone: "covered", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 65, note: "Ready to assign ($65/mo covered)" },
  { id: "A-08", zone: "covered", status: "assigned", unit: "206", holderName: "Brianna Foster", vehicle: "2021 VW Tiguan", plate: "FTR-8842", permitNo: "MR-206", monthlyFee: 65 },
  { id: "A-09", zone: "covered", status: "violation", unit: null, holderName: "Unregistered Vehicle", vehicle: "Silver Honda Civic", plate: "X99-41B", permitNo: "NONE", monthlyFee: 65, note: "24-hr tow warning placed at 8:15 AM" },
  { id: "A-10", zone: "covered", status: "assigned", unit: "211", holderName: "Caleb Park", vehicle: "2023 Kia Telluride", plate: "PRK-7714", permitNo: "MR-211", monthlyFee: 65 },
  { id: "A-11", zone: "covered", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 65, note: "Open after Unit 104 move-out" },
  { id: "A-12", zone: "covered", status: "assigned", unit: "212", holderName: "Victor Popov", vehicle: "2022 Jeep Grand Cherokee", plate: "VPV-1102", permitNo: "MR-212", monthlyFee: 65 },

  // South Row — Open Surface Resident (12 stalls: B-01 to B-12)
  { id: "B-01", zone: "surface", status: "assigned", unit: "105", holderName: "Priya Nair", vehicle: "2021 Toyota Corolla", plate: "PNR-2041", permitNo: "MR-105", monthlyFee: 45 },
  { id: "B-02", zone: "surface", status: "assigned", unit: "108", holderName: "Trevor Lawson", vehicle: "2019 Ford F-150", plate: "TRV-8801", permitNo: "MR-108", monthlyFee: 45 },
  { id: "B-03", zone: "surface", status: "assigned", unit: "110", holderName: "Liam Gallagher", vehicle: "2020 Subaru Crosstrek", plate: "LMG-5012", permitNo: "MR-110", monthlyFee: 45 },
  { id: "B-04", zone: "surface", status: "assigned", unit: "203", holderName: "Rachel Simmons", vehicle: "2022 Honda Civic", plate: "RSM-6490", permitNo: "MR-203", monthlyFee: 45 },
  { id: "B-05", zone: "surface", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 45, note: "Available surface stall ($45/mo)" },
  { id: "B-06", zone: "surface", status: "assigned", unit: "205", holderName: "Owen McAllister", vehicle: "2018 Chevy Colorado", plate: "OMC-3177", permitNo: "MR-205", monthlyFee: 45 },
  { id: "B-07", zone: "surface", status: "assigned", unit: "208", holderName: "Tessa Whitaker", vehicle: "2023 Nissan Rogue", plate: "TSW-9045", permitNo: "MR-208", monthlyFee: 45 },
  { id: "B-08", zone: "surface", status: "assigned", unit: "209", holderName: "Isaac Mendoza", vehicle: "2021 Toyota Tacoma", plate: "IMZ-4419", permitNo: "MR-209", monthlyFee: 45 },
  { id: "B-09", zone: "surface", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 45, note: "Available surface stall ($45/mo)" },
  { id: "B-10", zone: "surface", status: "assigned", unit: "301", holderName: "Sophia Lindqvist", vehicle: "2023 Volvo XC40", plate: "SLQ-7820", permitNo: "MR-301", monthlyFee: 45 },
  { id: "B-11", zone: "surface", status: "assigned", unit: "302", holderName: "Malik Henderson", vehicle: "2020 Honda Accord", plate: "MHN-1298", permitNo: "MR-302", monthlyFee: 45 },
  { id: "B-12", zone: "surface", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 45, note: "Available surface stall ($45/mo)" },

  // EV Charging Row (4 stalls: EV-01 to EV-04)
  { id: "EV-01", zone: "ev", status: "assigned", unit: "106", holderName: "Samuel Okafor", vehicle: "2024 Tesla Model Y", plate: "EV-8492", permitNo: "EV-106", monthlyFee: 85 },
  { id: "EV-02", zone: "ev", status: "assigned", unit: "202", holderName: "Gavin Cho", vehicle: "2023 Hyundai Ioniq 5", plate: "EV-3104", permitNo: "EV-202", monthlyFee: 85 },
  { id: "EV-03", zone: "ev", status: "assigned", unit: "207", holderName: "Derek Tan", vehicle: "2024 Rivian R1S", plate: "EV-6620", permitNo: "EV-207", monthlyFee: 85 },
  { id: "EV-04", zone: "ev", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 85, note: "Level-2 48A charger open ($85/mo)" },

  // ADA Accessible (2 stalls: ADA-01 to ADA-02)
  { id: "ADA-01", zone: "ada", status: "assigned", unit: "102", holderName: "Evelyn Brooks", vehicle: "2022 Subaru Forester", plate: "ADA-102", permitNo: "ADA-01", monthlyFee: 0, note: "Reserved Ground-Floor Entry" },
  { id: "ADA-02", zone: "ada", status: "assigned", unit: "112", holderName: "Walter Miller", vehicle: "2021 Buick Encore", plate: "ADA-112", permitNo: "ADA-02", monthlyFee: 0, note: "Reserved Ground-Floor Entry" },

  // Visitor / Permit Row (8 stalls: V-01 to V-08)
  { id: "V-01", zone: "visitor", status: "visitor", unit: "101", holderName: "Guest of Unit 101", vehicle: "Blue Toyota Camry", plate: "GST-441", permitNo: "TMP-09", monthlyFee: 0, note: "Valid through 10:00 PM today" },
  { id: "V-02", zone: "visitor", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 0 },
  { id: "V-03", zone: "visitor", status: "visitor", unit: "207", holderName: "Guest of Unit 207", vehicle: "White Ford Escape", plate: "GST-812", permitNo: "TMP-10", monthlyFee: 0, note: "Valid through Tomorrow 9:00 AM" },
  { id: "V-04", zone: "visitor", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 0 },
  { id: "V-05", zone: "visitor", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 0 },
  { id: "V-06", zone: "visitor", status: "violation", unit: null, holderName: "Expired Visitor Pass", vehicle: "Black Dodge Charger", plate: "VLT-772", permitNo: "TMP-02 (EXP)", monthlyFee: 0, note: "Pass expired 48h ago — click to resolve" },
  { id: "V-07", zone: "visitor", status: "visitor", unit: "311", holderName: "Guest of Unit 311", vehicle: "Gray Mazda 3", plate: "GST-194", permitNo: "TMP-11", monthlyFee: 0, note: "Valid through Tonight 11:00 PM" },
  { id: "V-08", zone: "visitor", status: "open", unit: null, holderName: null, vehicle: null, plate: null, permitNo: null, monthlyFee: 0 },
];
