import { getFloorPlan } from "./floorPlans";

/**
 * Reportable locations, shown as clickable points on the map (app/ReportMap.tsx).
 *
 * The native floor-plan pins provide each mapped Lerner resource name and
 * location. This list carries those names into report-page generation and
 * server-side report validation; the map legend renders directly from pins.
 *
 * HOW TO ADD A LOCATION: append an object below. `id` appears in the URL
 * (/report/<id>) and in saved reports, so keep it lowercase-with-dashes and
 * don't rename it once reports exist. `name` is the human-readable label
 * and is safe to change.
 */
export type MapLocation = {
  /** URL-safe, stable identifier, e.g. "main-building". */
  id: string;
  /** Display name, e.g. "Main Building". */
  name: string;
  /**
   * Position on the map as a percentage of its width (x) and height (y),
   * from the top-left corner: (0, 0) is top-left, (50, 50) is the center.
   * Percentages keep points in place when the map resizes.
   */
  x: number;
  y: number;
  /** Appliances users can report at this location (the form's dropdown options). */
  appliances: readonly string[];
};

const lernerResources = [...new Set(
  Array.from({ length: 8 }, (_, index) => index + 1).flatMap((floor) =>
    getFloorPlan("lerner-hall", floor)?.pins.map((pin) => pin.resourceName) ?? [],
  ),
)];

export const LOCATIONS: readonly MapLocation[] = [
  // Kept for saved report links and the existing report validation examples.
  {
    id: "main-building",
    name: "Main Building",
    x: 50,
    y: 50,
    appliances: ["1st floor printer", "2nd floor printer", "3rd floor printer"],
  },
  {
    id: "lerner-hall",
    name: "Lerner Hall",
    x: 16,
    y: 92,
    appliances: lernerResources,
  },
];

/** Looks up a location by id. Returns undefined for unknown ids (e.g. a mistyped URL). */
export function getLocation(id: string): MapLocation | undefined {
  return LOCATIONS.find((l) => l.id === id);
}
