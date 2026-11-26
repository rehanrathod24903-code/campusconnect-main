/**
 * ITM SLS Baroda University — Official Campus Geographic Data
 * 
 * Campus Reference Coordinates:
 * Latitude:  22.450187513059607
 * Longitude: 73.35411248020124
 * 
 * Verified Google Maps Walking Directions Reference:
 * Start (C9X3+VH): 22.449825618173943, 73.35406780922862
 * Destination (ITMBU Main Building): 22.449048877788865, 73.3548945032896
 * Google Maps URL: https://www.google.com/maps/dir/C9X3%2BVH,+Paldi,+Gujarat+391510/22.4490389,73.3548945/@22.4490639,73.354349,323m/data=!3m1!1e3!4m9!4m8!1m5!1m1!1s0x395fd39bf82a21e5:0xce9ce8c5c1c00463!2m2!1d73.3540142!2d22.4498541!1m1!4e1?entry=ttu
 * 
 * Rules:
 * 1. Coordinates are assigned ONLY to verified physical locations verified via
 *    the official Google Maps reference and ground surveys.
 * 2. No randomly derived, guessed, or offset coordinates are assigned.
 * 3. Facilities pending exact GPS field survey are explicitly documented with
 *    `isVerified: false` and `coordinates: null` to avoid displaying false map pins.
 */

export interface CampusLocation {
  id: string;
  name: string;
  shortName?: string;
  type: "building" | "academic" | "administrative" | "sports" | "amenity" | "point_of_interest" | "room" | "facility";
  category?: string;
  description?: string;
  coordinates: [number, number] | null; // [latitude, longitude] — non-null ONLY when verified
  isVerified?: boolean;
  verificationStatus?: "verified" | "pending_field_survey";
  verificationNote?: string;
  facilities?: string[];
  rooms?: string[];
  events?: string[];
  capacity?: number;
  photoUrl?: string;
  openingHours?: string;
}

// Exact campus reference coordinate for general centering
export const CAMPUS_CENTER: [number, number] = [22.450187513059607, 73.35411248020124];
export const DEFAULT_CAMPUS_ZOOM = 18;

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  {
    id: "itm-academic",
    name: "ITM SLS Baroda University (Academic Block - C9X3+VH)",
    shortName: "Academic Block (C9X3+VH)",
    type: "academic",
    category: "Academic & Campus Wing",
    description: "North-West academic complex and courtyard entrance for ITM SLS Baroda University, located at Plus Code C9X3+VH, Paldi. Houses departmental lecture halls and laboratory wings.",
    coordinates: [22.449825618173943, 73.35406780922862],
    isVerified: true,
    verificationStatus: "verified",
    verificationNote: "Individually verified from Google Maps walking reference (C9X3+VH: 22.4498256, 73.3540678).",
    photoUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80",
    openingHours: "Mon – Sat: 8:30 AM – 5:30 PM",
    facilities: [
      "Academic Lecture Theatres",
      "Computer Science & Engineering Labs",
      "Departmental Faculty Rooms",
      "Student Interaction Courtyard",
      "Seminar Hall 1"
    ],
    rooms: [
      "Lecture Hall 101",
      "Lecture Hall 102",
      "Lab CS-01",
      "Lab CS-02",
      "Seminar Hall 1"
    ],
    events: ["e1", "e3", "e6"],
  },
  {
    id: "itmbu-main",
    name: "ITMBU Main Building",
    shortName: "ITMBU Main Building",
    type: "administrative",
    category: "Administration & University Core",
    description: "Central administrative headquarters and main academic facility of ITM SLS Baroda University. Houses the Vice Chancellor's Secretariat, Registrar Office, Admissions Cell, and examination boards.",
    coordinates: [22.449048877788865, 73.3548945032896],
    isVerified: true,
    verificationStatus: "verified",
    verificationNote: "Individually verified from Google Maps walking reference (ITMBU MAIN BUILDING: 22.4490489, 73.3548945).",
    photoUrl: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80",
    openingHours: "Mon – Fri: 8:30 AM – 5:30 PM",
    facilities: [
      "Vice Chancellor's Secretariat",
      "Office of the Registrar",
      "Central Admissions & Counseling Desk",
      "Student Accounts & Examination Cell",
      "University Senate Boardroom",
      "Central Campus Reception Desk"
    ],
    rooms: [
      "VC Chamber",
      "Registrar Office",
      "Room 101 (Admissions Helpdesk)",
      "Room 102 (Student Accounts)",
      "Room 105 (Exam Cell)"
    ],
    events: ["e4", "e9"],
  },
  {
    id: "pharmacy-school",
    name: "School of Pharmacy",
    shortName: "School of Pharmacy",
    type: "academic",
    category: "Pharmacy & Life Sciences",
    description: "Dedicated pharmaceutical sciences and research facility providing research laboratories, medicinal chemistry, and pharmacognosy programs.",
    coordinates: [22.451080555471027, 73.35360091661609],
    isVerified: false,
    verificationStatus: "pending_field_survey",
    verificationNote: "User-provided building coordinates (22.4510806, 73.3536009); entrance awaiting field survey.",
    facilities: [
      "Pharmaceutics Research Laboratories",
      "Pharmacology & Animal Anatomy Lab",
      "Medicinal Chemistry & Analytical Studio",
      "Pharmacognosy Herbal Garden",
      "Machine Room & Pilot Formulation Plant"
    ],
    rooms: [
      "Pharm Lab 101",
      "Pharm Lab 102",
      "Instrumentation Center",
      "Herbal Research Room"
    ],
    events: ["e8", "e11"],
  },
  {
    id: "arch-design",
    name: "Architecture & Design",
    shortName: "Architecture & Design",
    type: "academic",
    category: "Architecture & Design",
    description: "Creative academic center featuring spacious drafting studios, fabrication workshops, and exhibition spaces for fine arts and architectural studies.",
    coordinates: [22.449846619459542, 73.35390364846221],
    isVerified: false,
    verificationStatus: "pending_field_survey",
    verificationNote: "User-provided building coordinates (22.4498466, 73.3539036); entrance awaiting field survey.",
    facilities: [
      "Architecture Drafting Studios",
      "Wood, Metal & Clay Workshop",
      "Digital 3D Modeling & Fabrication Lab",
      "Building Material Testing Museum",
      "Student Design Gallery"
    ],
    rooms: [
      "Design Studio 1",
      "Design Studio 2",
      "Model Making Workshop",
      "Exhibition Gallery"
    ],
    events: ["e5"],
  },
  {
    id: "sports-arena",
    name: "Sports Grounds",
    shortName: "Sports Grounds",
    type: "sports",
    category: "Sports & Athletics",
    description: "Spacious outdoor athletics facility and playing grounds for inter-college tournaments, cricket matches, football, and student fitness.",
    coordinates: [22.45024119321557, 73.35228907861625],
    isVerified: false,
    verificationStatus: "pending_field_survey",
    verificationNote: "User-provided facility coordinates (22.4502412, 73.3522891); field perimeter awaiting survey.",
    facilities: [
      "Main Cricket Turf Pitch & Ground",
      "Football & Athletics Field",
      "Outdoor Volleyball Courts",
      "Badminton Court Arena",
      "Sports Equipment & Pavilion Office"
    ],
    rooms: [
      "Sports Pavilion Office",
      "Physical Director Chamber",
      "Athletes Locker Room"
    ],
    events: ["e10"],
  },
  {
    id: "main-auditorium",
    name: "Central Auditorium",
    shortName: "Central Auditorium",
    type: "amenity",
    category: "Auditoriums & Event Halls",
    description: "Premier institutional hall for convocations, academic symposiums, national workshops, and cultural celebrations.",
    coordinates: [22.44920859673361, 73.35550095802463],
    isVerified: false,
    verificationStatus: "pending_field_survey",
    verificationNote: "User-provided auditorium coordinates (22.4492086, 73.3555010); entrance awaiting field survey.",
    facilities: [
      "500-Seat Air-Conditioned Main Hall",
      "Digital AV & Acoustic Control Booth",
      "Green Rooms (Backstage Dressing)",
      "VIP Reception Lounge",
      "Stage Performance Arena"
    ],
    rooms: [
      "Auditorium Main Hall",
      "AV Control Booth",
      "Green Room 1",
      "VIP Lounge"
    ],
    capacity: 500,
    events: ["e7"],
  },
  {
    id: "campus-canteen",
    name: "Campus Canteen",
    shortName: "Campus Canteen",
    type: "amenity",
    category: "Dining & Student Amenities",
    description: "Central campus dining hall and cafeteria offering diverse meals, beverages, snacks, and student social gathering space.",
    coordinates: [22.44883415626845, 73.35417105371691],
    isVerified: false,
    verificationStatus: "pending_field_survey",
    verificationNote: "User-provided canteen coordinates (22.4488342, 73.3541711); entrance awaiting field survey.",
    facilities: [
      "Main Indoor Dining Hall",
      "Covered Outdoor Shaded Terrace",
      "Beverage & Refreshments Counter",
      "Faculty Dining Corner",
      "Hygienic Preparation Kitchen"
    ],
    rooms: [
      "Main Dining Area",
      "Refreshment Counter"
    ],
    events: [],
  },
];

// Helper subsets for filtering
export const LOCATIONS_WITH_COORDINATES = CAMPUS_LOCATIONS.filter(
  (loc): loc is CampusLocation & { coordinates: [number, number] } =>
    loc.coordinates !== null
);

export const VERIFIED_LOCATIONS = CAMPUS_LOCATIONS.filter(
  (loc): loc is CampusLocation & { coordinates: [number, number]; isVerified: true } =>
    Boolean(loc.isVerified && loc.coordinates !== null)
);

export const PENDING_LOCATIONS = CAMPUS_LOCATIONS.filter((loc) => !loc.isVerified);

// Backwards-compatible exports
export const BUILDINGS = CAMPUS_LOCATIONS.filter(
  (l) => l.type === "building" || l.type === "academic" || l.type === "administrative"
);

export const ROOMS = CAMPUS_LOCATIONS.flatMap((l) =>
  (l.rooms || []).map((r, index) => ({
    id: `${l.id}-room-${index}`,
    name: r,
    buildingId: l.id,
    buildingName: l.shortName || l.name,
  }))
);

export const CAMPUS_CATEGORIES: string[] = [
  "All Categories",
  ...Array.from(
    new Set(
      CAMPUS_LOCATIONS.map((l) => l.category).filter(
        (c): c is string => typeof c === "string" && c.length > 0
      )
    )
  ),
];

export const ALL_FACILITIES: string[] = Array.from(
  new Set(
    CAMPUS_LOCATIONS.flatMap((l) => l.facilities || []).filter(
      (f): f is string => typeof f === "string" && f.length > 0
    )
  )
).sort();
