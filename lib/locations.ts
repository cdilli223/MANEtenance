import { getFloorPlan } from "./floorPlans.ts";

/**
 * Reportable Columbia University Morningside Campus buildings, shown as
 * interactive clickable shapes on the campus map (app/ReportMap.tsx).
 *
 * This list is the single source of truth for "where can facilities issues
 * happen and what can be reported there":
 *   - the interactive map renders each building with its footprint from
 *     lib/campusMapGeometry.ts,
 *   - /report/[id] is generated for each entry,
 *   - the report form's dropdown lists that entry's `appliances` (reportable
 *     facilities & equipment),
 *   - createReport() rejects any location/appliance not listed here.
 *
 * HOW TO ADD A LOCATION: append an object below and add matching SVG geometry
 * in lib/campusMapGeometry.ts. `id` appears in the URL (/report/<id>) and in
 * saved reports, so keep it lowercase-with-dashes and don't rename it once
 * reports exist.
 */

export type CampusZone = "North Campus" | "Mid Campus" | "South Campus";

export type BuildingCategory =
  | "Academic"
  | "Library"
  | "Residence Hall"
  | "Student Life"
  | "Athletics"
  | "Campus Landmark";

export type MapLocation = {
  /** URL-safe, stable identifier, e.g. "butler-library". */
  id: string;
  /** Full human-readable building name, e.g. "Butler Library". */
  name: string;
  /** Campus area grouping for filtering. */
  zone: CampusZone;
  /** Building type for filtering and badges. */
  category: BuildingCategory;
  /** Brief location note or primary purpose shown on the map inspector & form. */
  summary: string;
  /**
   * Approximate center on the campus map as a percentage of width (x) and
   * height (y) from top-left (0–100). Useful for markers, pins, and zooming.
   */
  x: number;
  y: number;
  /** Reportable facilities & equipment at this building (the form's dropdown options). */
  appliances: readonly string[];
};

const COMMON_ACADEMIC_FACILITIES = [
  "Restroom / Plumbing",
  "Elevator",
  "HVAC / Heating & AC",
  "Classroom AV / Projector",
  "Lighting / Electrical",
  "Power Outlets / Wi-Fi",
  "Water Fountain / Bottle Filler",
  "Door / CUID Card Access",
  "Accessibility / Ramp / Auto-Door",
] as const;

const COMMON_RESIDENCE_FACILITIES = [
  "Laundry Washer / Dryer",
  "Restroom / Shower / Plumbing",
  "Elevator",
  "HVAC / Radiator / AC",
  "Lounge / Kitchen Appliance",
  "Lighting / Electrical",
  "Water Fountain / Bottle Filler",
  "Door / CUID Card Access",
  "Wi-Fi / Ethernet Port",
] as const;

const COMMON_LIBRARY_FACILITIES = [
  "PawPrint Printer",
  "Restroom / Plumbing",
  "Elevator",
  "HVAC / Heating & AC",
  "Study Desk Power / Outlets",
  "Lighting / Desk Lamps",
  "Water Fountain / Bottle Filler",
  "Door / CUID Turnstile",
  "Scanner / Computer Workstation",
] as const;

const lernerResources = [...new Set(
  Array.from({ length: 8 }, (_, index) => index + 1).flatMap((floor) =>
    getFloorPlan("lerner-hall", floor)?.pins.map((pin) => pin.resourceName) ?? [],
  ),
)];

export const LOCATIONS: readonly MapLocation[] = [
  {
    id: "main-building",
    name: "Main Building",
    zone: "Mid Campus",
    category: "Academic",
    summary: "Legacy location for existing reports.",
    x: 50,
    y: 50,
    appliances: ["1st floor printer", "2nd floor printer", "3rd floor printer"],
  },
  // ── North Campus ──────────────────────────────────────────────────────────
  {
    id: "northwest-corner",
    name: "Northwest Corner Building",
    zone: "North Campus",
    category: "Academic",
    summary: "Interdisciplinary science labs, Science & Engineering Library, and Joe Coffee.",
    x: 11.6,
    y: 11.7,
    appliances: [
      "Science & Engineering Library PawPrint Printer",
      "Lab Fume Hood / Ventilation",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "pupin",
    name: "Pupin Hall",
    zone: "North Campus",
    category: "Academic",
    summary: "Physics and Astronomy laboratories, classrooms, and Rutherfurd Observatory.",
    x: 27.5,
    y: 7.8,
    appliances: [
      "Lecture Hall Seating / Lighting",
      "PawPrint Printer",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "schapiro-cepsr",
    name: "Schapiro CEPSR",
    zone: "North Campus",
    category: "Academic",
    summary: "Center for Engineering and Physical Science Research & Davis Auditorium.",
    x: 50.0,
    y: 9.8,
    appliances: [
      "Davis Auditorium AV / Lighting",
      "PawPrint Printer",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "mudd",
    name: "Seeley W. Mudd Building",
    zone: "North Campus",
    category: "Academic",
    summary: "Fu Foundation School of Engineering and Applied Science (SEAS) headquarters.",
    x: 77.8,
    y: 8.3,
    appliances: [
      "Mudd Computer Lab / PawPrint Printer",
      "MakerSpace / Lab Equipment",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "dodge-gym",
    name: "Dodge Fitness Center",
    zone: "North Campus",
    category: "Athletics",
    summary: "Below-grade athletics complex: weight rooms, pool, courts, and locker rooms.",
    x: 26.7,
    y: 14.2,
    appliances: [
      "Cardio / Weight Machine",
      "Locker Room Shower / Plumbing",
      "Locker / Combination Lock",
      "Water Fountain / Bottle Filler",
      "HVAC / Ventilation",
      "Pool / Court Lighting",
      "Elevator",
      "CUID Turnstile / Access",
    ],
  },
  {
    id: "chandler",
    name: "Chandler Hall",
    zone: "North Campus",
    category: "Academic",
    summary: "Chemistry classrooms, teaching labs, and faculty offices.",
    x: 11.4,
    y: 21.5,
    appliances: [
      "Lab Sink / Safety Shower",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "havemeyer-extension",
    name: "Havemeyer Extension",
    zone: "North Campus",
    category: "Academic",
    summary: "Chemistry research annex adjoining Chandler and Havemeyer Hall.",
    x: 26.3,
    y: 22.4,
    appliances: [
      "Lab Ventilation / Utility",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "havemeyer",
    name: "Havemeyer Hall",
    zone: "North Campus",
    category: "Academic",
    summary: "Historic Chemistry building and iconic 309 Havemeyer lecture hall.",
    x: 19.1,
    y: 27.4,
    appliances: [
      "309 Havemeyer AV / Seating",
      "PawPrint Printer",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "computer-center",
    name: "Computer Center",
    zone: "North Campus",
    category: "Academic",
    summary: "CUIT computing facility and campus IT support between Havemeyer and Uris.",
    x: 34.2,
    y: 27.2,
    appliances: [
      "PawPrint Printer",
      "Computer Workstation",
      "HVAC / Cooling",
      "Power Outlets / Wi-Fi",
      "Lighting / Electrical",
      "Door / CUID Card Access",
    ],
  },
  {
    id: "university-hall",
    name: "University Hall",
    zone: "North Campus",
    category: "Athletics",
    summary: "Levien Gymnasium, athletics offices, and northern dome adjoining Uris.",
    x: 50.0,
    y: 18.8,
    appliances: [
      "Gymnasium Lighting / Scoreboard",
      "Restroom / Locker Plumbing",
      "HVAC / Heating & AC",
      "Water Fountain / Bottle Filler",
      "Elevator",
      "Door / CUID Card Access",
    ],
  },
  {
    id: "uris",
    name: "Uris Hall",
    zone: "North Campus",
    category: "Academic",
    summary: "Arts & Sciences classrooms, study lounges, and Deli/cafe space.",
    x: 50.0,
    y: 26.3,
    appliances: [
      "PawPrint Printer",
      "Study Room AV / Display",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "behavioral-lab",
    name: "Behavioral Lab",
    zone: "North Campus",
    category: "Academic",
    summary: "Psychology and behavioral research annex adjacent to Schermerhorn.",
    x: 66.3,
    y: 22.7,
    appliances: [
      "HVAC / Heating & AC",
      "Lighting / Electrical",
      "Restroom / Plumbing",
      "Power Outlets / Wi-Fi",
      "Door / CUID Card Access",
    ],
  },
  {
    id: "fairchild",
    name: "Fairchild Center",
    zone: "North Campus",
    category: "Academic",
    summary: "Sherman Fairchild Center for the Life Sciences and Biological Sciences.",
    x: 71.6,
    y: 16.3,
    appliances: [
      "Lab Utility / Ventilation",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "engineering-terrace",
    name: "Engineering Terrace",
    zone: "North Campus",
    category: "Academic",
    summary: "Connecting SEAS corridor and labs between Fairchild and Computer Science.",
    x: 81.4,
    y: 14.9,
    appliances: [
      "PawPrint Printer",
      "Study Area Outlets / Wi-Fi",
      "HVAC / Heating & AC",
      "Lighting / Electrical",
      "Door / CUID Card Access",
    ],
  },
  {
    id: "computer-science",
    name: "Computer Science Building",
    zone: "North Campus",
    category: "Academic",
    summary: "Department of Computer Science labs, TA rooms, and faculty offices.",
    x: 88.8,
    y: 14.8,
    appliances: [
      "CS Lounge / Lab Workstation",
      "PawPrint Printer",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "schermerhorn-extension",
    name: "Schermerhorn Extension",
    zone: "North Campus",
    category: "Academic",
    summary: "Ecology, Evolution & Environmental Biology, Earth Sciences, and labs.",
    x: 88.8,
    y: 21.8,
    appliances: [
      "Greenhouse / Lab Climate Control",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "schermerhorn",
    name: "Schermerhorn Hall",
    zone: "North Campus",
    category: "Academic",
    summary: "Art History, Archaeology, Psychology, and 501 Schermerhorn lecture hall.",
    x: 80.9,
    y: 27.4,
    appliances: [
      "501 Schermerhorn AV / Seating",
      "PawPrint Printer",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },

  // ── Mid Campus ────────────────────────────────────────────────────────────
  {
    id: "mathematics",
    name: "Mathematics Hall",
    zone: "Mid Campus",
    category: "Academic",
    summary: "Department of Mathematics classrooms, seminar rooms, and Math Library.",
    x: 11.3,
    y: 36.6,
    appliances: [
      "Math Library PawPrint Printer",
      "Chalkboard / Classroom Fixture",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "avery",
    name: "Avery Hall",
    zone: "Mid Campus",
    category: "Library",
    summary: "Graduate School of Architecture (GSAPP) studios and Avery Architectural Library.",
    x: 73.0,
    y: 36.6,
    appliances: [
      "Avery Library PawPrint / Plotter",
      "Studio Lighting / Outlets",
      ...COMMON_LIBRARY_FACILITIES,
    ],
  },
  {
    id: "fayerweather",
    name: "Fayerweather Hall",
    zone: "Mid Campus",
    category: "Academic",
    summary: "History, Sociology, and Urban Planning classrooms and seminar spaces.",
    x: 88.8,
    y: 36.6,
    appliances: [...COMMON_ACADEMIC_FACILITIES],
  },
  {
    id: "earl",
    name: "Earl Hall",
    zone: "Mid Campus",
    category: "Student Life",
    summary: "Center for Student Advising, Religious Life, and student event spaces.",
    x: 20.9,
    y: 44.3,
    appliances: [
      "Auditorium / Event AV",
      "Restroom / Plumbing",
      "Elevator",
      "HVAC / Heating & AC",
      "Lighting / Electrical",
      "Water Fountain / Bottle Filler",
      "Door / CUID Card Access",
    ],
  },
  {
    id: "low-library",
    name: "Low Memorial Library",
    zone: "Mid Campus",
    category: "Campus Landmark",
    summary: "Iconic rotunda, Visitors Center, university administration, and Low Steps.",
    x: 50.0,
    y: 44.3,
    appliances: [
      "Rotunda Lighting / Fixtures",
      "Restroom / Plumbing",
      "Elevator",
      "HVAC / Heating & AC",
      "Water Fountain / Bottle Filler",
      "Door / Accessibility Entrance",
      "Exterior Steps / Handrail",
    ],
  },
  {
    id: "st-pauls",
    name: "St. Paul's Chapel",
    zone: "Mid Campus",
    category: "Campus Landmark",
    summary: "Historic landmark chapel for services, concerts, and quiet reflection.",
    x: 80.9,
    y: 44.3,
    appliances: [
      "Chapel Lighting / Electrical",
      "Audio / Acoustic System",
      "HVAC / Heating & AC",
      "Restroom / Plumbing",
      "Door / Accessibility Entrance",
    ],
  },
  {
    id: "lewisohn",
    name: "Lewisohn Hall",
    zone: "Mid Campus",
    category: "Academic",
    summary: "School of General Studies and School of Professional Studies classrooms.",
    x: 11.3,
    y: 51.9,
    appliances: [
      "GS Lounge / PawPrint Printer",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "buell",
    name: "Buell Hall",
    zone: "Mid Campus",
    category: "Academic",
    summary: "Maison Française, architectural center, and East Gallery event space.",
    x: 70.9,
    y: 50.7,
    appliances: [
      "Gallery Lighting / AV",
      "Restroom / Plumbing",
      "HVAC / Heating & AC",
      "Door / Accessibility Entrance",
    ],
  },
  {
    id: "philosophy",
    name: "Philosophy Hall",
    zone: "Mid Campus",
    category: "Academic",
    summary: "English, Philosophy, and Comparative Literature classrooms and Graduate Lounge.",
    x: 88.8,
    y: 51.9,
    appliances: [
      "Graduate Lounge Appliance",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "dodge-miller",
    name: "Dodge Hall & Miller Theatre",
    zone: "Mid Campus",
    category: "Academic",
    summary: "School of the Arts, Music Library, practice rooms, and Miller Theatre.",
    x: 19.1,
    y: 59.8,
    appliances: [
      "Practice Room / Studio Equipment",
      "Music Library PawPrint Printer",
      "Theatre Lighting / Seating",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "kent",
    name: "Kent Hall",
    zone: "Mid Campus",
    category: "Library",
    summary: "C.V. Starr East Asian Library and East Asian Languages & Cultures.",
    x: 80.9,
    y: 59.8,
    appliances: [...COMMON_LIBRARY_FACILITIES],
  },

  // ── South Campus ──────────────────────────────────────────────────────────
  {
    id: "pulitzer",
    name: "Pulitzer Hall",
    zone: "South Campus",
    category: "Academic",
    summary: "Columbia Journalism School newsrooms, lecture hall, and journalism library.",
    x: 19.1,
    y: 69.7,
    appliances: [
      "Newsroom Workstation / PawPrint Printer",
      "Lecture Hall AV / Lighting",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "hamilton",
    name: "Hamilton Hall",
    zone: "South Campus",
    category: "Academic",
    summary: "Home of Columbia College, Core Curriculum seminar rooms, and advising.",
    x: 80.9,
    y: 69.7,
    appliances: [
      "PawPrint Printer",
      ...COMMON_ACADEMIC_FACILITIES,
    ],
  },
  {
    id: "furnald",
    name: "Furnald Hall",
    zone: "South Campus",
    category: "Residence Hall",
    summary: "First-year and sophomore residence hall on West South Field.",
    x: 11.3,
    y: 76.7,
    appliances: [
      "PawPrint Printer (Lobby)",
      ...COMMON_RESIDENCE_FACILITIES,
    ],
  },
  {
    id: "hartley",
    name: "Hartley Hall",
    zone: "South Campus",
    category: "Residence Hall",
    summary: "Living-Learning Center residence hall on Van Am Quad.",
    x: 88.8,
    y: 76.5,
    appliances: [
      "PawPrint Printer (Lobby)",
      ...COMMON_RESIDENCE_FACILITIES,
    ],
  },
  {
    id: "wallach",
    name: "Wallach Hall",
    zone: "South Campus",
    category: "Residence Hall",
    summary: "Living-Learning Center residence hall with lounges and music rooms.",
    x: 88.8,
    y: 85.8,
    appliances: [...COMMON_RESIDENCE_FACILITIES],
  },
  {
    id: "lerner-hall",
    name: "Lerner Hall & Bookstore",
    zone: "South Campus",
    category: "Student Life",
    summary: "Alfred Lerner Hall student center, ramps, Ferris Booth Commons, mail & Bookstore.",
    x: 19.1,
    y: 86.8,
    appliances: [
      ...lernerResources,
      "PawPrint Printer",
      "Ferris Booth / Dining Area Fixture",
      "Mail Center / Package Locker",
      "Restroom / Plumbing",
      "Elevator / Escalator",
      "HVAC / Heating & AC",
      "Lighting / Electrical",
      "Water Fountain / Bottle Filler",
      "Door / CUID Card Access",
    ],
  },
  {
    id: "carman",
    name: "Carman Hall",
    zone: "South Campus",
    category: "Residence Hall",
    summary: "First-year suite-style residence hall at 114th Street & Broadway.",
    x: 19.4,
    y: 92.8,
    appliances: [
      "PawPrint Printer (Lobby)",
      ...COMMON_RESIDENCE_FACILITIES,
    ],
  },
  {
    id: "butler-library",
    name: "Butler Library",
    zone: "South Campus",
    category: "Library",
    summary: "Columbia's flagship 24-hour humanities library, reading rooms, and Blue Java Cafe.",
    x: 50.0,
    y: 90.0,
    appliances: [
      "2nd Floor PawPrint Printer",
      "3rd Floor PawPrint Printer",
      "209 Reading Room Lighting / Outlets",
      ...COMMON_LIBRARY_FACILITIES,
    ],
  },
  {
    id: "john-jay",
    name: "John Jay Hall",
    zone: "South Campus",
    category: "Residence Hall",
    summary: "First-year residence hall, John Jay Dining Hall, JJ's Place, and Columbia Health.",
    x: 80.9,
    y: 92.7,
    appliances: [
      "Dining Hall / JJ's Place Fixture",
      "PawPrint Printer (Lobby)",
      ...COMMON_RESIDENCE_FACILITIES,
    ],
  },
];

/** Looks up a location by id. Returns undefined for unknown ids (e.g. a mistyped URL). */
export function getLocation(id: string): MapLocation | undefined {
  return LOCATIONS.find((l) => l.id === id);
}
