/**
 * Architectural SVG footprint geometry for Columbia University's Morningside
 * Campus map (viewBox: 0 0 640 1200).
 *
 * Every key matches a building `id` in lib/locations.ts. Footprints,
 * proportions, lawns, plazas, and labels mirror the official Morningside
 * Campus map from W 120th Street down to W 114th Street, between Broadway and
 * Amsterdam Avenue.
 */

export type BuildingShape = {
  /** Building id from lib/locations.ts. */
  id: string;
  /** SVG path data for the building's architectural footprint. */
  path: string;
  /** Label lines rendered on the building. */
  label: readonly string[];
  /** Label anchor coordinates in viewBox space. */
  labelX: number;
  labelY: number;
  /** Optional vertical rotation (-90) for tall narrow buildings along Broadway / Amsterdam. */
  rotate?: number;
  /** Optional font size override in SVG units (default 12). */
  fontSize?: number;
  /** True for subterranean buildings like Dodge Gym (rendered with dashed outline). */
  subterranean?: boolean;
  /** Secondary tag rendered inside the building (e.g. "Bookstore" inside Lerner Hall). */
  subTag?: { text: string; x: number; y: number };
};

export const MAP_VIEWBOX_WIDTH = 640;
export const MAP_VIEWBOX_HEIGHT = 1200;

export const BUILDING_SHAPES: readonly BuildingShape[] = [
  // ── North Campus ──────────────────────────────────────────────────────────
  {
    id: "northwest-corner",
    path: "M 48 66 H 110 V 116 H 98 V 214 H 48 Z",
    label: ["Northwest Corner", "Building"],
    labelX: 73,
    labelY: 141,
    rotate: -90,
    fontSize: 10.5,
  },
  {
    id: "pupin",
    path: "M 110 66 H 240 V 116 H 194 V 126 H 164 V 116 H 110 Z",
    label: ["Pupin"],
    labelX: 175,
    labelY: 94,
    fontSize: 13,
  },
  {
    id: "schapiro-cepsr",
    path: "M 268 74 H 372 V 86 H 384 V 148 H 372 V 160 H 268 V 148 H 256 V 86 H 268 Z",
    label: ["Schapiro", "CEPSR"],
    labelX: 320,
    labelY: 114,
    fontSize: 13,
  },
  {
    id: "mudd",
    path: "M 404 68 H 592 V 130 H 404 Z",
    label: ["Mudd"],
    labelX: 498,
    labelY: 103,
    fontSize: 14,
  },
  {
    id: "dodge-gym",
    path: "M 114 138 Q 114 132 120 132 H 222 Q 228 132 228 138 V 202 Q 228 208 222 208 H 120 Q 114 208 114 202 Z",
    label: ["Dodge Gym", "(below)"],
    labelX: 171,
    labelY: 168,
    fontSize: 11,
    subterranean: true,
  },
  {
    id: "chandler",
    path: "M 48 220 H 98 V 296 H 48 Z",
    label: ["Chandler"],
    labelX: 73,
    labelY: 258,
    rotate: -90,
    fontSize: 12,
  },
  {
    id: "havemeyer-extension",
    path: "M 140 240 H 196 V 296 H 140 Z",
    label: ["Havemeyer", "Ext."],
    labelX: 168,
    labelY: 268,
    rotate: -90,
    fontSize: 9.5,
  },
  {
    id: "havemeyer",
    path: "M 48 296 H 98 A 21 20 0 0 1 140 296 H 196 V 362 H 166 V 356 H 78 V 362 H 48 Z",
    label: ["Havemeyer"],
    labelX: 122,
    labelY: 332,
    fontSize: 13,
  },
  {
    id: "computer-center",
    path: "M 204 300 H 232 V 352 H 204 Z",
    label: ["Comp.", "Ctr."],
    labelX: 218,
    labelY: 323,
    fontSize: 8.5,
  },
  {
    id: "university-hall",
    path: "M 254 258 V 238 A 66 64 0 0 1 386 238 V 258 Z",
    label: ["University", "Hall"],
    labelX: 320,
    labelY: 218,
    fontSize: 12.5,
  },
  {
    id: "uris",
    path: "M 240 258 H 400 V 358 H 370 V 370 H 270 V 358 H 240 Z",
    label: ["Uris"],
    labelX: 320,
    labelY: 315,
    fontSize: 15,
  },
  {
    id: "behavioral-lab",
    path: "M 408 248 H 436 V 296 H 408 Z",
    label: ["Behav.", "Lab"],
    labelX: 422,
    labelY: 272,
    rotate: -90,
    fontSize: 8.5,
  },
  {
    id: "fairchild",
    path: "M 412 130 H 498 V 260 H 412 V 230 H 424 V 150 H 412 Z",
    label: ["Fairchild"],
    labelX: 458,
    labelY: 195,
    rotate: -90,
    fontSize: 13,
  },
  {
    id: "engineering-terrace",
    path: "M 498 162 H 544 V 196 H 498 Z",
    label: ["Eng.", "Terr."],
    labelX: 521,
    labelY: 176,
    fontSize: 9.5,
  },
  {
    id: "computer-science",
    path: "M 544 130 H 592 V 226 H 544 Z",
    label: ["Computer", "Science"],
    labelX: 568,
    labelY: 178,
    rotate: -90,
    fontSize: 11,
  },
  {
    id: "schermerhorn-extension",
    path: "M 544 226 H 592 V 296 H 544 Z",
    label: ["Schermerhorn", "Ext."],
    labelX: 568,
    labelY: 261,
    rotate: -90,
    fontSize: 9,
  },
  {
    id: "schermerhorn",
    path: "M 444 296 H 502 A 21 20 0 0 1 544 296 H 592 V 362 H 562 V 356 H 474 V 362 H 444 Z",
    label: ["Schermerhorn"],
    labelX: 518,
    labelY: 332,
    fontSize: 12.5,
  },

  // ── Mid Campus ────────────────────────────────────────────────────────────
  {
    id: "mathematics",
    path: "M 48 384 H 96 V 494 H 48 Z",
    label: ["Mathematics"],
    labelX: 72,
    labelY: 439,
    rotate: -90,
    fontSize: 12,
  },
  {
    id: "avery",
    path: "M 440 384 H 494 V 494 H 440 Z",
    label: ["Avery"],
    labelX: 467,
    labelY: 443,
    fontSize: 13,
  },
  {
    id: "fayerweather",
    path: "M 544 384 H 592 V 494 H 544 Z",
    label: ["Fayerweather"],
    labelX: 568,
    labelY: 439,
    rotate: -90,
    fontSize: 11.5,
  },
  {
    id: "earl",
    path: "M 98 514 H 116 V 506 H 152 V 514 H 170 V 548 H 152 V 556 H 116 V 548 H 98 Z",
    label: ["Earl"],
    labelX: 134,
    labelY: 535,
    fontSize: 12.5,
  },
  {
    id: "low-library",
    path: "M 278 456 H 362 V 478 L 374 490 H 394 V 574 H 374 L 362 586 V 608 H 278 V 586 L 266 574 H 246 V 490 H 266 L 278 478 Z",
    label: ["Low Library"],
    labelX: 320,
    labelY: 536,
    fontSize: 14,
  },
  {
    id: "st-pauls",
    path: "M 468 514 H 496 V 502 H 536 V 514 H 558 A 17 17 0 0 1 558 548 H 536 V 560 H 496 V 548 H 468 Z",
    label: ["St. Paul's"],
    labelX: 518,
    labelY: 535,
    fontSize: 12,
  },
  {
    id: "lewisohn",
    path: "M 48 570 H 96 V 676 H 48 Z",
    label: ["Lewisohn"],
    labelX: 72,
    labelY: 623,
    rotate: -90,
    fontSize: 12,
  },
  {
    id: "buell",
    path: "M 426 584 H 482 V 632 H 426 Z",
    label: ["Buell"],
    labelX: 454,
    labelY: 612,
    fontSize: 12.5,
  },
  {
    id: "philosophy",
    path: "M 544 570 H 592 V 676 H 544 Z",
    label: ["Philosophy"],
    labelX: 568,
    labelY: 623,
    rotate: -90,
    fontSize: 12,
  },
  {
    id: "dodge-miller",
    path: "M 48 692 H 196 V 742 H 48 Z",
    label: ["Dodge /", "Miller Theatre"],
    labelX: 122,
    labelY: 713,
    fontSize: 11.5,
  },
  {
    id: "kent",
    path: "M 444 692 H 592 V 742 H 444 Z",
    label: ["Kent"],
    labelX: 518,
    labelY: 721,
    fontSize: 13.5,
  },

  // ── South Campus ──────────────────────────────────────────────────────────
  {
    id: "pulitzer",
    path: "M 48 812 H 196 V 860 H 48 Z",
    label: ["Pulitzer"],
    labelX: 122,
    labelY: 840,
    fontSize: 13,
  },
  {
    id: "hamilton",
    path: "M 444 812 H 592 V 860 H 444 Z",
    label: ["Hamilton"],
    labelX: 518,
    labelY: 840,
    fontSize: 13,
  },
  {
    id: "furnald",
    path: "M 48 870 H 96 V 970 H 48 Z",
    label: ["Furnald"],
    labelX: 72,
    labelY: 920,
    rotate: -90,
    fontSize: 12.5,
  },
  {
    id: "hartley",
    path: "M 544 860 H 592 V 976 H 544 Z",
    label: ["Hartley"],
    labelX: 568,
    labelY: 918,
    rotate: -90,
    fontSize: 12.5,
  },
  {
    id: "wallach",
    path: "M 544 976 H 592 V 1084 H 544 Z",
    label: ["Wallach"],
    labelX: 568,
    labelY: 1030,
    rotate: -90,
    fontSize: 12.5,
  },
  {
    id: "lerner-hall",
    path: "M 48 996 H 196 V 1086 H 48 Z",
    label: ["Lerner Hall"],
    labelX: 122,
    labelY: 1048,
    fontSize: 13.5,
    subTag: { text: "Bookstore", x: 92, y: 1013 },
  },
  {
    id: "carman",
    path: "M 48 1086 H 196 V 1104 H 204 V 1140 H 48 Z",
    label: ["Carman"],
    labelX: 124,
    labelY: 1117,
    fontSize: 13,
  },
  {
    id: "butler-library",
    path: "M 226 1020 H 414 V 1140 H 226 Z",
    label: ["Butler Library"],
    labelX: 320,
    labelY: 1084,
    fontSize: 15,
  },
  {
    id: "john-jay",
    path: "M 444 1084 H 592 V 1140 H 552 V 1130 H 484 V 1140 H 444 Z",
    label: ["John Jay"],
    labelX: 518,
    labelY: 1114,
    fontSize: 13,
  },
];
