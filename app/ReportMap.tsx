"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent, type RefObject, type WheelEvent as ReactWheelEvent } from "react";
import { ExtrudedBuilding, type BuildingModelDefinition, type MapPoint } from "./components/ExtrudedBuilding";
import { FloorPlanMap } from "./components/FloorPlanMap";
import { PixelLion } from "./components/PixelLion";
import { getFloorPlan, type Resource } from "@/lib/floorPlans";
import { getLocation } from "@/lib/locations";
import { getRewardsServerSnapshot, getRewardsSnapshot, subscribeRewards } from "@/lib/rewards";
import "./components/responsive-map.css";

const floors = Object.fromEntries(
  Array.from({ length: 8 }, (_, index) => {
    const floor = index + 1;
    const plan = getFloorPlan("lerner-hall", floor);
    const resources = new Map<string, Resource>(
      (plan?.pins ?? []).map((pin): [string, Resource] => [pin.resourceName, { kind: pin.resourceKind, name: pin.resourceName }]),
    );
    return [floor, [...resources.values()]];
  }),
) as Record<number, Resource[]>;

const lernerFootprintPoints: readonly MapPoint[] = [{ x: 82, y: 1050 }, { x: 232, y: 1050 }, { x: 232, y: 1105 }, { x: 82, y: 1105 }];
const lernerModel: BuildingModelDefinition = {
  name: "Lerner Hall",
  footprint: lernerFootprintPoints,
  // Projected rise vector in campus-map units; all faces stay in the same map coordinate space.
  rise: { x: -42, y: -300 },
  floors: [8, 7, 6, 5, 4, 3, 2, 1],
  frontageEdge: 2,
};
const lernerFootprint = {
  x: Math.min(...lernerFootprintPoints.map(({ x }) => x)),
  y: Math.min(...lernerFootprintPoints.map(({ y }) => y)),
  width: Math.max(...lernerFootprintPoints.map(({ x }) => x)) - Math.min(...lernerFootprintPoints.map(({ x }) => x)),
  height: Math.max(...lernerFootprintPoints.map(({ y }) => y)) - Math.min(...lernerFootprintPoints.map(({ y }) => y)),
};
const lernerFootprintPath = lernerFootprintPoints.map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`).join("") + "Z";

const campusBuildings: { name: string; x: number; y: number; lerner?: boolean }[] = [
  { name: "Northwest Corner", x: 0.14, y: 0.12 }, { name: "Pupin", x: 0.33, y: 0.07 },
  { name: "Schapiro CEPSR", x: 0.51, y: 0.10 }, { name: "Mudd", x: 0.78, y: 0.08 },
  { name: "Engineering Terrace", x: 0.76, y: 0.16 }, { name: "Computer Science", x: 0.87, y: 0.18 },
  { name: "Chandler", x: 0.15, y: 0.22 }, { name: "Havemeyer", x: 0.23, y: 0.28 },
  { name: "Havemeyer Extension", x: 0.30, y: 0.24 }, { name: "University Hall", x: 0.51, y: 0.21 },
  { name: "Fairchild", x: 0.71, y: 0.17 }, { name: "Behavioral Lab", x: 0.66, y: 0.23 },
  { name: "Schermerhorn Extension", x: 0.86, y: 0.25 }, { name: "Uris", x: 0.51, y: 0.27 },
  { name: "Schermerhorn", x: 0.77, y: 0.28 }, { name: "Mathematics", x: 0.14, y: 0.37 },
  { name: "Computer Center", x: 0.39, y: 0.26 }, { name: "Earl Hall", x: 0.22, y: 0.45 },
  { name: "Low Library", x: 0.51, y: 0.47 }, { name: "Avery", x: 0.72, y: 0.40 },
  { name: "Fayerweather", x: 0.89, y: 0.40 }, { name: "St. Paul's Chapel", x: 0.78, y: 0.45 },
  { name: "Buell Hall", x: 0.67, y: 0.52 }, { name: "Lewisohn", x: 0.14, y: 0.55 },
  { name: "Philosophy", x: 0.88, y: 0.56 }, { name: "Dodge Miller Theatre", x: 0.22, y: 0.62 },
  { name: "Kent", x: 0.78, y: 0.62 }, { name: "College Walk", x: 0.50, y: 0.66 },
  { name: "Pulitzer", x: 0.22, y: 0.73 }, { name: "Hamilton", x: 0.73, y: 0.73 },
  { name: "Sundial", x: 0.51, y: 0.71 }, { name: "South Field West", x: 0.41, y: 0.81 },
  { name: "South Field East", x: 0.59, y: 0.81 }, { name: "Furnald", x: 0.14, y: 0.81 },
  { name: "Bookstore", x: 0.21, y: 0.85 }, { name: "Lerner Hall", x: 0.22, y: 0.89, lerner: true },
  { name: "Carman", x: 0.23, y: 0.95 }, { name: "Butler Library", x: 0.51, y: 0.92 },
  { name: "John Jay", x: 0.81, y: 0.95 }, { name: "Hartley", x: 0.87, y: 0.86 },
  { name: "Wallach", x: 0.87, y: 0.94 },
];

const campusLocationIds: Record<string, string> = {
  "Northwest Corner": "northwest-corner", "Pupin": "pupin", "Schapiro CEPSR": "schapiro-cepsr",
  "Mudd": "mudd", "Engineering Terrace": "engineering-terrace", "Computer Science": "computer-science",
  "Chandler": "chandler", "Havemeyer": "havemeyer", "Havemeyer Extension": "havemeyer-extension",
  "University Hall": "university-hall", "Fairchild": "fairchild", "Behavioral Lab": "behavioral-lab",
  "Schermerhorn Extension": "schermerhorn-extension", "Uris": "uris", "Schermerhorn": "schermerhorn",
  "Mathematics": "mathematics", "Computer Center": "computer-center", "Earl Hall": "earl",
  "Low Library": "low-library", "Avery": "avery", "Fayerweather": "fayerweather", "St. Paul's Chapel": "st-pauls",
  "Buell Hall": "buell", "Lewisohn": "lewisohn", "Philosophy": "philosophy", "Dodge Miller Theatre": "dodge-miller",
  "Kent": "kent", "Pulitzer": "pulitzer", "Hamilton": "hamilton", "Furnald": "furnald",
  "Bookstore": "lerner-hall", "Carman": "carman", "Butler Library": "butler-library", "John Jay": "john-jay",
  "Hartley": "hartley", "Wallach": "wallach",
};

const mapFootprints: { name: string; d: string; x: number; y: number; size: number; rotate?: number }[] = [
  { name: "Northwest Corner", d: "M82 64H137V213H82Z", x: 109, y: 138, size: 7, rotate: -90 },
  { name: "Pupin", d: "M137 64H279V113H264V119H222V111H137Z", x: 207, y: 91, size: 16 },
  { name: "Schapiro|CEPSR", d: "M297 69H424V83H432V140H424V157H300V144H294V86H300Z", x: 363, y: 109, size: 13 },
  { name: "Mudd", d: "M443 67H635V127H443Z", x: 539, y: 101, size: 15 },
  { name: "Chandler", d: "M82 219H136V303H82Z", x: 109, y: 261, size: 11, rotate: -90 },
  { name: "Havemeyer Extension", d: "M190 220H251V302H190Z", x: 220, y: 260, size: 6, rotate: -90 },
  { name: "Havemeyer", d: "M82 306H232V368H82Z", x: 156, y: 340, size: 14 },
  { name: "University|Hall", d: "M268 176H431V186H444V226H455V277H445V338H430V374H267V354H255V302H268Z", x: 353, y: 256, size: 14 },
  { name: "Fairchild", d: "M444 127H550V259H526V277H486V259H444Z", x: 500, y: 199, size: 12, rotate: -90 },
  { name: "Engineering|Terrace", d: "M548 165H587V204H548Z", x: 567, y: 185, size: 5 },
  { name: "Computer|Science", d: "M590 127H635V257H590Z", x: 612, y: 192, size: 9, rotate: -90 },
  { name: "Behavioral|Lab", d: "M452 261H484V302H452Z", x: 468, y: 282, size: 5 },
  { name: "Computer|Center", d: "M262 278H278V365H262Z", x: 270, y: 322, size: 5, rotate: -90 },
  { name: "Uris", d: "M280 291H480V375H460V389H285V375H280Z", x: 380, y: 342, size: 15 },
  { name: "Schermerhorn|Extension", d: "M589 258H635V369H589Z", x: 612, y: 314, size: 6, rotate: -90 },
  { name: "Schermerhorn", d: "M484 286H587V367H484Z", x: 535, y: 335, size: 10 },
  { name: "Mathematics", d: "M82 390H128V505H82Z", x: 105, y: 447, size: 10, rotate: -90 },
  { name: "Avery", d: "M477 389H530V501H477Z", x: 503, y: 445, size: 12, rotate: -90 },
  { name: "Fayerweather", d: "M590 389H635V502H590Z", x: 612, y: 446, size: 8, rotate: -90 },
  { name: "Earl|Hall", d: "M119 514H205V562H119Z", x: 162, y: 541, size: 11 },
  { name: "Low Library", d: "M268 464H432V617H416V630H286V617H268Z", x: 350, y: 555, size: 16 },
  { name: "St. Paul's", d: "M467 514H590V572H467Z", x: 528, y: 545, size: 12 },
  { name: "Buell Hall", d: "M465 583H535V644H465Z", x: 500, y: 618, size: 9 },
  { name: "Lewisohn", d: "M82 579H132V692H82Z", x: 107, y: 636, size: 10, rotate: -90 },
  { name: "Philosophy", d: "M590 581H635V694H590Z", x: 612, y: 637, size: 9, rotate: -90 },
  { name: "Dodge|Miller Theatre", d: "M82 707H233V754H82Z", x: 157, y: 738, size: 12 },
  { name: "Kent", d: "M484 708H635V754H484Z", x: 559, y: 738, size: 14 },
  { name: "Pulitzer", d: "M82 829H234V879H82Z", x: 158, y: 859, size: 13 },
  { name: "Hamilton", d: "M484 829H635V879H484Z", x: 559, y: 859, size: 13 },
  { name: "Furnald", d: "M82 884H133V994H82Z", x: 107, y: 939, size: 10, rotate: -90 },
  { name: "Bookstore", d: "M82 1014H232V1050H82Z", x: 157, y: 1037, size: 12 },
  { name: "Lerner Hall", d: lernerFootprintPath, x: 157, y: 1084, size: 13 },
  { name: "Carman", d: "M102 1106H232V1162H102Z", x: 167, y: 1140, size: 12 },
  { name: "Butler Library", d: "M264 1040H464V1162H264Z", x: 364, y: 1107, size: 16 },
  { name: "John Jay", d: "M485 1106H635V1162H485Z", x: 560, y: 1140, size: 13 },
  { name: "Hartley", d: "M591 884H635V986H591Z", x: 613, y: 935, size: 10, rotate: -90 },
  { name: "Wallach", d: "M591 989H635V1094H591Z", x: 613, y: 1042, size: 10, rotate: -90 },
];

function CampusVectorMap({ onLernerSelect, lernerTargetRef, focus, hologramAnchor }: { onLernerSelect: () => void; lernerTargetRef?: RefObject<SVGRectElement | null>; focus: boolean; hologramAnchor: boolean }) {
  return <svg className="campus-vector-map" viewBox="0 0 701 1200" role={hologramAnchor ? "group" : "img"} aria-label={hologramAnchor ? "Lerner Hall hologram over its campus map location" : "Digitized Columbia campus map, from 120th Street through 114th Street"}>
    <defs />
    <rect width="701" height="1200" fill="#f6f3eb" />
    <rect x="67" y="54" width="583" height="1122" rx="10" fill="#acd39c" stroke="#ddd6c9" strokeWidth="2" />
    <rect x="14" y="54" width="34" height="1122" rx="12" fill="#e9e4d9" stroke="#d1c8b7" strokeWidth="2" />
    <path d="M31 61V1169" fill="none" stroke="#fffdf5" strokeWidth="2" strokeDasharray="14 12" />
    <rect x="654" y="54" width="34" height="1122" rx="12" fill="#e9e4d9" stroke="#d1c8b7" strokeWidth="2" />
    <path d="M671 61V1169" fill="none" stroke="#fffdf5" strokeWidth="2" strokeDasharray="14 12" />
    <text x="31" y="615" transform="rotate(-90 31 615)" className="source-road-label">BROADWAY</text>
    <text x="671" y="615" transform="rotate(-90 671 615)" className="source-road-label">AMSTERDAM AVENUE</text>
    <text x="358" y="38" className="source-street-label">120TH STREET</text>
    <text x="357" y="1194" className="source-street-label">114TH STREET</text>
    <path className="source-walk" fill="#f2eee4" d="M68 766H650V815H68Z" />
    <path className="source-walk" fill="#f2eee4" d="M235 641H482V703H235Z" />
    <path className="source-walk" fill="#f2eee4" d="M68 386H650V390H68Z M68 503H650V514H68Z M68 694H650V707H68Z M68 754H650V766H68Z M68 815H650V829H68Z M68 879H650V884H68Z M68 1000H650V1014H68Z M232 1040H264V1162H232Z M464 1040H485V1162H464Z" />
    <path className="source-lawn" fill="#9fcbbd" d="M135 395H232V503H135Z M137 579H259V692H137Z M233 392H475V459H233Z M237 631H463V694H237Z M135 884H231V1001H135Z M234 842H329V1013H234Z M331 842H380V1013H331Z M383 842H481V1013H383Z M483 884H587V1001H483Z M234 1014H462V1038H234Z" />
    <path className="source-paths" fill="none" stroke="#f2eee4" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" d="M137 214V385M232 214V386M264 160V386M444 160V386M486 258V385M587 205V385M135 503H259M433 503H590M232 615H467M132 693H590M232 754H484M134 815V884M232 815V1000M484 815V884M588 815V1014M232 1001H591" />
    <g className="source-building-shapes" style={{ fill: "#d9c298", stroke: "#795e44", strokeWidth: 3, strokeLinejoin: "round", filter: hologramAnchor ? "none" : "drop-shadow(2px 3px 0 #8f684e66)" }}>{mapFootprints.map((building) => <path key={building.name} d={building.d} />)}</g>
    <g className="source-building-labels" style={{ fill: "#403a32", fontFamily: "DM Sans, sans-serif", fontWeight: 700 }}>{mapFootprints.filter(({ name }) => !hologramAnchor || name !== "Lerner Hall").map((building) => <text key={building.name} x={building.x} y={building.y} textAnchor="middle" transform={building.rotate ? `rotate(${building.rotate} ${building.x} ${building.y})` : undefined} style={{ fontSize: building.size, fill: "#403a32", fontFamily: "DM Sans, sans-serif", fontWeight: 700 }}>{building.name.split("|").map((line, lineIndex) => <tspan key={line} x={building.x} dy={lineIndex === 0 ? 0 : building.size * 1.15}>{line}</tspan>)}</text>)}</g>
    {focus && <path className="map-lerner-focus-svg" d={lernerFootprintPath} pointerEvents="none" />}
    <rect ref={lernerTargetRef} className="lerner-hit-target" {...lernerFootprint} role="button" tabIndex={0} aria-label="Zoom to Lerner Hall and choose a floor" onClick={onLernerSelect} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onLernerSelect(); } }} />
    <circle cx="359" cy="829" r="8" fill="#405c68" /><text x="359" y="848" textAnchor="middle" className="source-map-small">SUNDIAL</text>
    <text x="345" y="798" className="source-street-label">COLLEGE WALK</text>
    <text x="281" y="918" className="source-field-label"><tspan x="281">SOUTH FIELD</tspan><tspan x="281" dy="13">WEST</tspan></text><text x="432" y="918" className="source-field-label"><tspan x="432">SOUTH FIELD</tspan><tspan x="432" dy="13">EAST</tspan></text>
  </svg>;
}

function CampusArtwork({ onLernerSelect, onBuildingSelect, camera, focus = true, hologramAnchor = false, lernerTargetRef, lernerTilt = false, cameraPitch, cameraFlat = false, onCameraTransitionEnd }: { onLernerSelect: () => void; onBuildingSelect: (name: string, x: number, y: number) => void; camera: { x: number; y: number; scale: number }; focus?: boolean; hologramAnchor?: boolean; lernerTargetRef?: RefObject<SVGRectElement | null>; lernerTilt?: boolean; cameraPitch?: string; cameraFlat?: boolean; onCameraTransitionEnd?: () => void }) {
  return (
    <div className={`campus-artwork ${lernerTilt ? "lerner-map-tilted" : ""}`} onTransitionEnd={(event) => { if (event.target === event.currentTarget && event.propertyName === "transform") onCameraTransitionEnd?.(); }} style={{ transform: lernerTilt ? undefined : `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`, "--camera-x": `${camera.x}px`, "--camera-y": `${camera.y}px`, "--camera-scale": camera.scale, "--lerner-map-pitch": cameraFlat ? "0deg" : lernerTilt && !hologramAnchor ? cameraPitch ?? "55deg" : undefined, "--lerner-map-rotation": cameraFlat ? "0deg" : undefined, "--lerner-map-skew": cameraFlat ? "0deg" : undefined } as CSSProperties}>
      <div className={`campus-map-source ${lernerTilt ? "campus-map-surface" : ""}`} style={{ position: "absolute" }}>
        <CampusVectorMap onLernerSelect={onLernerSelect} lernerTargetRef={lernerTargetRef} focus={focus} hologramAnchor={hologramAnchor} />
        {campusBuildings.filter((building) => !building.lerner).map((building) => <button key={building.name} className="map-building-target" style={{ left: `${building.x * 100}%`, top: `${building.y * 100}%` }} onClick={() => onBuildingSelect(building.name, building.x, building.y)} aria-label={`Zoom to ${building.name}`} title={building.name} />)}
      </div>
    </div>
  );
}

function LernerHologram({ camera, focusedFloor, onFloorSelect, onFloorTrace, floorTransition, collapsing = false, returning = false, cameraFlat = false }: { camera: { x: number; y: number; scale: number }; focusedFloor: number | null; onFloorSelect: (floor: number) => void; onFloorTrace: (event: PointerEvent<SVGGElement>) => void; floorTransition: boolean; collapsing?: boolean; returning?: boolean; cameraFlat?: boolean }) {
  return <div className={`lerner-hologram-map ${returning ? "is-returning" : ""} ${collapsing ? "is-collapsing" : ""}`}>
    <div className="campus-artwork lerner-map-tilted lerner-hologram-artwork" style={{ "--camera-x": `${camera.x}px`, "--camera-y": `${camera.y}px`, "--camera-scale": camera.scale, "--lerner-map-pitch": cameraFlat ? "0deg" : "60deg", "--lerner-map-rotation": cameraFlat ? "0deg" : undefined, "--lerner-map-skew": cameraFlat ? "0deg" : undefined } as CSSProperties}>
      <div className="campus-map-source lerner-hologram-source" style={{ position: "absolute" }}>
        <svg className="holo-ground-guide" viewBox="0 0 701 1200" role="group" aria-label="Lerner Hall model over its campus-map footprint">
          <path className="holo-ground-guide-fill" d={lernerFootprintPath} aria-hidden="true" />
          <path className="holo-ground-guide-outline" d={lernerFootprintPath} aria-hidden="true" />
          <ExtrudedBuilding model={lernerModel} activeFloor={focusedFloor} activeFloorMarker={focusedFloor === null ? undefined : <PixelLion />} floorTransition={floorTransition} onFloorSelect={onFloorSelect} onFloorPointerMove={onFloorTrace} />
        </svg>
      </div>
    </div>
  </div>;
}

export function ReportMap({ isGuest }: { isGuest: boolean }) {
  const rewards = useSyncExternalStore(
    subscribeRewards,
    getRewardsSnapshot,
    getRewardsServerSnapshot,
  );
  const avatarLabel = rewards.name
    ? rewards.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("")
    : "♙";
  const [stage, setStage] = useState<"campus" | "building" | "floor">("campus");
  const [floor, setFloor] = useState(1);
  const [floorChosen, setFloorChosen] = useState(false);
  const [hoveredFloor, setHoveredFloor] = useState<number | null>(null);
  const [floorTransition, setFloorTransition] = useState(false);
  const [zooming, setZooming] = useState(false);
  const [campusReveal, setCampusReveal] = useState(false);
  const [cameraFlat, setCameraFlat] = useState(false);
  const [buildingListOpen, setBuildingListOpen] = useState(false);
  const [buildingSearch, setBuildingSearch] = useState("");
  const [selectedCampusLocation, setSelectedCampusLocation] = useState<string | null>(null);
  const [isDraggingMap, setIsDraggingMap] = useState(false);
  const [hoveredResource, setHoveredResource] = useState<{ name: string; onMap: boolean } | null>(null);
  const [focusedResource, setFocusedResource] = useState<{ name: string; onMap: boolean } | null>(null);
  const [resourceSource, setResourceSource] = useState<"hover" | "focus">("hover");
  const [camera, setCamera] = useState({ x: 0, y: 0, scale: 1 });
  const mapViewport = useRef<HTMLDivElement>(null);
  const buildingLayout = useRef<HTMLElement>(null);
  const dragOrigin = useRef<{ pointerId: number; x: number; y: number; cameraX: number; cameraY: number } | null>(null);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const floorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lernerTargetRef = useRef<SVGRectElement>(null);
  const resources = stage === "floor" ? floors[floor] : [];
  const floorPlan = stage === "floor" ? getFloorPlan("lerner-hall", floor) : undefined;
  const bathroomCount = floorPlan?.pins.filter((pin) => pin.resourceKind === "Bathroom").length ?? 0;
  const printerCount = floorPlan?.pins.filter((pin) => pin.resourceKind === "Printer").length ?? 0;
  const waterFountainCount = floorPlan?.pins.filter((pin) => pin.resourceKind === "Water fountain").length ?? 0;
  const mappedResources = new Set(floorPlan?.pins.map((pin) => pin.resourceName) ?? []);
  const mappedResourceList = resources.filter((resource) => mappedResources.has(resource.name));
  const activeInteraction = resourceSource === "hover"
    ? hoveredResource ?? focusedResource
    : focusedResource ?? hoveredResource;
  const activeResource = activeInteraction?.name ?? null;
  const activeMapResource = activeInteraction?.onMap ? activeInteraction.name : null;
  const focusedFloor = hoveredFloor ?? (floorChosen ? floor : null);
  const selectedBuilding = selectedCampusLocation ? getLocation(selectedCampusLocation) : undefined;

  useLayoutEffect(() => {
    if (stage !== "building") return;
    const layout = buildingLayout.current;
    const scene = layout?.querySelector<HTMLElement>(".building-illustration");
    const model = scene?.querySelector<SVGElement>(".map-hologram-building");
    const panel = layout?.querySelector<HTMLElement>(".floor-panel");
    const heading = layout?.parentElement?.querySelector<HTMLElement>(".map-heading");
    if (!layout || !scene || !model || !panel || !heading) return;

    function fitBuilding() {
      if (!layout || !scene || !model || !panel || !heading) return;
      const measurement = scene.cloneNode(true);
      if (!(measurement instanceof HTMLElement)) return;
      measurement.classList.add("is-measuring");
      measurement.setAttribute("aria-hidden", "true");
      scene.parentElement?.appendChild(measurement);
      const measurementModel = measurement.querySelector<SVGElement>(".map-hologram-building");
      if (!measurementModel) {
        measurement.remove();
        return;
      }
      const frame = layout.getBoundingClientRect();
      const bounds = measurementModel.getBoundingClientRect();
      measurement.remove();
      const panelLeft = frame.left + panel.offsetLeft;
      const panelTop = frame.top + panel.offsetTop;
      const headingBounds = heading.getBoundingClientRect();
      const mobile = frame.width <= 700 && !(frame.width >= 500 && frame.height <= 550);
      const left = frame.left + 16;
      const right = mobile ? frame.right - 16 : panelLeft - 16;
      const top = headingBounds.bottom + 12;
      const bottom = mobile ? panelTop - 12 : frame.bottom - 16;
      if (bounds.width <= 0 || bounds.height <= 0 || right <= left || bottom <= top) return;
      const scale = Math.min(1, (right - left) / bounds.width, (bottom - top) / bounds.height);
      const x = (left + right) / 2 - (bounds.left + bounds.width / 2 - frame.left) * scale - frame.left;
      const y = (top + bottom) / 2 - (bounds.top + bounds.height / 2 - frame.top) * scale - frame.top;
      scene.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    }

    let frame = 0;
    function scheduleFit() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(fitBuilding);
      });
    }

    scheduleFit();
    const observer = new ResizeObserver(scheduleFit);
    observer.observe(layout);
    observer.observe(panel);
    observer.observe(heading);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [stage]);

  function handleResourceHover(name: string | null, onMap: boolean) {
    setHoveredResource(name ? { name, onMap } : null);
    if (name) setResourceSource("hover");
  }

  function handleResourceFocus(name: string | null, onMap: boolean) {
    setFocusedResource(name ? { name, onMap } : null);
    if (name) setResourceSource("focus");
  }

  function startMapDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || (event.target as Element).closest(".map-building-target, .lerner-hit-target, .building-directory, .building-list-toggle, .map-zoom-controls")) return;
    dragOrigin.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, cameraX: camera.x, cameraY: camera.y };
    setIsDraggingMap(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function moveMapDrag(event: PointerEvent<HTMLDivElement>) {
    const origin = dragOrigin.current;
    if (!origin || origin.pointerId !== event.pointerId) return;
    setCamera((current) => ({ ...current, x: origin.cameraX + event.clientX - origin.x, y: origin.cameraY + event.clientY - origin.y }));
    event.preventDefault();
  }

  function endMapDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragOrigin.current?.pointerId !== event.pointerId) return;
    dragOrigin.current = null;
    setIsDraggingMap(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function zoomAtPoint(factor: number, clientX: number, clientY: number) {
    const frame = mapViewport.current?.getBoundingClientRect();
    if (!frame) return;
    const pointX = clientX - frame.left;
    const pointY = clientY - frame.top;
    const nextScale = Math.max(1, Math.min(8, camera.scale * factor));
    const ratio = nextScale / camera.scale;
    setCamera({ x: pointX - (pointX - camera.x) * ratio, y: pointY - (pointY - camera.y) * ratio, scale: nextScale });
  }

  function handleMapWheel(event: ReactWheelEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest(".building-directory, .building-list-toggle, .map-zoom-controls")) return;
    event.preventDefault();
    zoomAtPoint(event.deltaY < 0 ? 1.12 : 1 / 1.12, event.clientX, event.clientY);
  }

  function traceFloor(event: PointerEvent<SVGGElement>) {
    if (event.pointerType === "touch") return;
    const floorBand = (event.target as Element).closest<SVGElement>("[data-floor]");
    const nextFloor = Number(floorBand?.dataset.floor);
    if (nextFloor >= 1 && nextFloor <= 8) setHoveredFloor((current) => current === nextFloor ? current : nextFloor);
  }

  function openFloor(value: number) {
    if (floorTimer.current) clearTimeout(floorTimer.current);
    setHoveredResource(null);
    setFocusedResource(null);
    setFloor(value);
    setFloorChosen(true);
    setFloorTransition(true);
    floorTimer.current = setTimeout(() => {
      setFloorTransition(false);
      setStage("floor");
    }, 680);
  }

  function focusCampusLocation(imageX: number, imageY: number, openLerner = false, canvasPoint?: { x: number; y: number }) {
    if (zooming || campusReveal) return;
    const frame = mapViewport.current?.getBoundingClientRect();
    if (frame) {
      const unit = frame.height / 1200;
      const mapWidth = 701 * unit;
      const mapX = (frame.width - mapWidth) / 2;
      const focusX = mapX + (canvasPoint?.x ?? 701 * imageX * unit);
      const focusY = canvasPoint?.y ?? 1200 * imageY * unit;
      const zoom = openLerner ? 3.5 : 2.25;
      const focusHeight = openLerner ? (frame.width < 700 ? 0.58 : 0.62) : frame.width < 700 ? 0.58 : 0.70;
      const focusWidth = openLerner && frame.width >= 700 ? 0.42 : 0.5;
      setCamera({ x: frame.width * focusWidth - focusX * zoom, y: frame.height * focusHeight - focusY * zoom, scale: zoom });
    }
    setBuildingListOpen(false);
    if (!openLerner) return;
    setCameraFlat(false);
    setZooming(true);
    transitionTimer.current = setTimeout(() => {
      setStage("building");
      setZooming(false);
    }, 1250);
  }

  function finishLernerZoom() {
    if (!zooming) return;
    if (transitionTimer.current) clearTimeout(transitionTimer.current);
    setStage("building");
    setZooming(false);
  }

  function zoomToLerner() {
    setSelectedCampusLocation(null);
    const frame = mapViewport.current?.getBoundingClientRect();
    const target = lernerTargetRef.current?.getBoundingClientRect();
    if (!frame || !target) {
      focusCampusLocation(0.224, 0.898, true);
      return;
    }
    const centerX = target.left + target.width / 2 - frame.left;
    const centerY = target.top + target.height / 2 - frame.top;
    const mapX = (frame.width - frame.height * 701 / 1200) / 2;
    focusCampusLocation(0, 0, true, { x: (centerX - camera.x) / camera.scale - mapX, y: (centerY - camera.y) / camera.scale });
  }

  function zoomBy(factor: number) {
    const frame = mapViewport.current?.getBoundingClientRect();
    if (!frame) return;
    const nextScale = Math.max(1, Math.min(8, camera.scale * factor));
    const ratio = nextScale / camera.scale;
    setCamera({ x: frame.width / 2 - (frame.width / 2 - camera.x) * ratio, y: frame.height / 2 - (frame.height / 2 - camera.y) * ratio, scale: nextScale });
  }

  function resetCampusView() {
    setCamera({ x: 0, y: 0, scale: 1 });
    setBuildingListOpen(false);
    setSelectedCampusLocation(null);
  }

  function selectCampusBuilding(name: string, x: number, y: number) {
    setSelectedCampusLocation(campusLocationIds[name] ?? null);
    focusCampusLocation(x, y);
  }

  function returnToCampus() {
    if (transitionTimer.current) clearTimeout(transitionTimer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCamera({ x: 0, y: 0, scale: 1 });
      setCameraFlat(true);
      setStage("campus");
      return;
    }
    setCampusReveal(true);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      setCamera({ x: 0, y: 0, scale: 1 });
      setCameraFlat(true);
      transitionTimer.current = setTimeout(() => {
        setStage("campus");
        setCampusReveal(false);
      }, 1250);
    }));
  }

  return (
    <main className={`map-shell ${stage === "floor" ? "floor-stage" : ""}`}>
      <header className="topbar">
        <Link href="/" className="brand-mark" aria-label="Mane-tenance home"><PixelLion /></Link>
        <div className="topbar-title"><strong>MANEtenance</strong><span className="eyebrow">COLUMBIA CARES</span></div>
        <div className="topbar-right">
          {isGuest && <Link href="/sign-in" className="guest-sign-in">Sign in</Link>}
          <Link href="/account" className="xp-pill" aria-label={`Profile points: ${rewards.stars} XP`}>
            ★ {rewards.stars.toLocaleString()}&nbsp; XP
          </Link>
          <Link href="/account" className="avatar" aria-label="Your profile">
            {avatarLabel}
          </Link>
        </div>
      </header>

      <div className="map-content">
        {stage === "building" && <section className="map-heading">
          <div>
            <span className="eyebrow muted">MANE-TENANCE · FACILITIES</span>
            <h1>Lerner Hall</h1>
          </div>
        </section>}

        {stage === "campus" ? (
          <section className={`campus-card ${zooming ? "is-zooming" : ""} ${campusReveal ? "campus-reveal" : ""}`} aria-label="Columbia campus map">
            <div className={`campus-image-wrap ${isDraggingMap ? "is-dragging" : ""}`} ref={mapViewport} onPointerDown={startMapDrag} onPointerMove={moveMapDrag} onPointerUp={endMapDrag} onPointerCancel={endMapDrag} onWheel={handleMapWheel}>
              <CampusArtwork onLernerSelect={zoomToLerner} onBuildingSelect={selectCampusBuilding} camera={camera} lernerTargetRef={lernerTargetRef} lernerTilt={zooming || cameraFlat} cameraPitch={cameraFlat ? "0deg" : "55deg"} cameraFlat={cameraFlat} onCameraTransitionEnd={finishLernerZoom} />
            </div>
            {buildingListOpen && <aside id="building-directory" className="building-directory" aria-label="Campus buildings"><div className="directory-title"><span className="eyebrow">CAMPUS BUILDINGS</span><button onClick={() => setBuildingListOpen(false)} aria-label="Close building list">×</button></div><input value={buildingSearch} onChange={(event) => setBuildingSearch(event.target.value)} placeholder="Search buildings" aria-label="Search buildings" /><div className="directory-list">{campusBuildings.filter(({ name }) => name.toLowerCase().includes(buildingSearch.toLowerCase())).map((building) => <button key={building.name} onClick={() => building.lerner ? zoomToLerner() : selectCampusBuilding(building.name, building.x, building.y)}><span>{building.name}</span><b>{building.lerner ? "REPORT HERE ↗" : "⌖"}</b></button>)}{"dodge fitness center".includes(buildingSearch.toLowerCase()) && <Link href="/report/dodge-gym" className="directory-report-link">Dodge Fitness Center ↗</Link>}</div></aside>}
            {selectedBuilding && <div className="building-report-callout"><span>{selectedBuilding.name}</span><Link href={`/report/${selectedBuilding.id}`}>Report an issue ↗</Link><button type="button" aria-label="Close building details" onClick={() => setSelectedCampusLocation(null)}>×</button></div>}
            <div className="map-zoom-controls" role="group" aria-label="Map controls">
              <button className="building-list-toggle" onClick={() => setBuildingListOpen((open) => !open)} aria-label="Find a building" aria-expanded={buildingListOpen} aria-controls={buildingListOpen ? "building-directory" : undefined} title="Find a building"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg></button>
              <button onClick={() => zoomBy(1.35)} aria-label="Zoom in">+</button><button onClick={() => zoomBy(1 / 1.35)} aria-label="Zoom out">−</button><button onClick={resetCampusView} aria-label="Reset map view">⌂</button>
            </div>
          </section>
        ) : stage === "building" ? (
          <section className={`building-layout ${campusReveal ? "is-returning" : ""}`} ref={buildingLayout}>
            <div className="building-card">
              <div className="building-card-head"><span className="map-label"><i /> BUILDING VIEW</span><button className="text-button" onClick={returnToCampus}>← Campus map</button></div>
              <div className="building-illustration" role="group" aria-label="Lerner Hall model. Select one of the floors to view its reportable resources.">
                <div className="lerner-neighborhood-map">
                  <CampusArtwork onLernerSelect={() => {}} onBuildingSelect={() => {}} camera={camera} focus={false} hologramAnchor lernerTilt cameraFlat={cameraFlat} />
                </div>
                <LernerHologram camera={camera} focusedFloor={focusedFloor} onFloorSelect={campusReveal ? () => {} : openFloor} onFloorTrace={traceFloor} floorTransition={floorTransition} collapsing={campusReveal && cameraFlat} returning={campusReveal} cameraFlat={cameraFlat} />
              </div>
              <div className="building-card-foot"><span><b>01</b> ALFRED J. LERNER HALL</span><span>8 FLOORS</span></div>
            </div>

            <aside className="floor-panel">
              <div className="floor-panel-title"><span className="eyebrow muted">SELECT A FLOOR</span></div>
              <p className="panel-hint"><span>↳</span> Choose a floor to see reportable resources.</p>
              <div className="floor-list">{[1,2,3,4,5,6,7,8].map((n) => <button key={n} onClick={() => openFloor(n)} onMouseEnter={() => setHoveredFloor(n)} onFocus={() => setHoveredFloor(n)} className={`floor-button ${focusedFloor === n ? "active" : ""}`}><span className="floor-number">{String(n).padStart(2,"0")}</span><span className="floor-word">FLOOR {n}{n === 1 ? " · LOBBY" : ""}</span><span className="floor-arrow">↗</span></button>)}</div>
            </aside>
          </section>
        ) : null}

    {stage === "floor" && floorPlan && <section className="resources-section" key={`floor-${floor}`}>
          <div className="floor-view-nav"><button className="text-button" onClick={() => { setHoveredResource(null); setFocusedResource(null); setStage("building"); }}>← All floors</button><div className="floor-switcher">{[1,2,3,4,5,6,7,8].map((n) => <button key={n} onClick={() => { setHoveredResource(null); setFocusedResource(null); setFloor(n); setFloorChosen(true); }} className={floor === n ? "active" : ""} aria-label={`Floor ${n}`}>{n}</button>)}</div></div>
          <div className="floorplan-card" key={floor}>
            <div className="floorplan-top">
              <div className="floorplan-title"><b>LER / FL{floor}</b><h2>What needs attention?</h2></div>
              <span className={`plan-key ${floorPlan.nativeMap ? "is-mapped" : "is-pending"}`} tabIndex={0}>
                <i />
                {floorPlan.nativeMap ? <>
                  <span>{floorPlan.pins.length} {floorPlan.pins.length === 1 ? "RESOURCE" : "RESOURCES"}</span>
                  <span>· {bathroomCount} {bathroomCount === 1 ? "BATHROOM" : "BATHROOMS"}</span>
                  <span>· {printerCount} {printerCount === 1 ? "PRINTER" : "PRINTERS"}</span>
                  {waterFountainCount > 0 && <span>· {waterFountainCount} {waterFountainCount === 1 ? "WATER FOUNTAIN" : "WATER FOUNTAINS"}</span>}
                </> : "MAP IN PROGRESS"}
              </span>
            </div>
            <FloorPlanMap plan={floorPlan} resources={resources} activeResource={activeResource} activeMapResource={activeMapResource} onResourceHover={(name) => handleResourceHover(name, true)} onResourceFocus={(name) => handleResourceFocus(name, true)} />
            <aside className="resource-legend" aria-label="Resource keys">
              <div className="resource-key-heading">
                <b>RESOURCE KEYS</b>
                <div className="resource-key-icons">
                  <span className="resource-key-entry"><span className="legend-icon legend-bathroom">R</span><span>Restroom</span></span>
                  <span className="resource-key-entry"><span className="legend-icon legend-printer">P</span><span>Printer</span></span>
                  {waterFountainCount > 0 && <span className="resource-key-entry"><span className="legend-icon legend-water-fountain">W</span><span>Water fountain</span></span>}
                </div>
              </div>
              {mappedResourceList.length > 0
                ? mappedResourceList.map((r) => { const pin = floorPlan?.pins.find((item) => item.resourceName === r.name); const areaQuery = pin ? `&area=${encodeURIComponent(pin.locationLabel)}` : ""; return <Link key={r.name} href={`/report/lerner-hall?resource=${encodeURIComponent(r.name)}${areaQuery}`} className={`legend-item ${activeResource === r.name ? "is-active" : ""}`} onMouseEnter={() => handleResourceHover(r.name, false)} onMouseLeave={() => handleResourceHover(null, false)} onFocus={() => handleResourceFocus(r.name, false)} onBlur={() => handleResourceFocus(null, false)} onClick={() => { setHoveredResource(null); setFocusedResource(null); }}><span className={`legend-icon legend-${r.kind.toLowerCase().replaceAll(" ", "-")}`}>{r.kind === "Printer" ? "P" : r.kind === "Water fountain" ? "W" : "R"}</span><span><b>{r.name}</b></span></Link>})
                : <p className="resource-key-empty">No reportable resources mapped on this floor yet.</p>}
            </aside>
          </div>
        </section>}
        <footer className="map-footer"><span>MANE-TENANCE <b>·</b> COLUMBIA UNIVERSITY</span><span>MADE FOR A BETTER CAMPUS <b>✳</b></span></footer>
      </div>
    </main>
  );
}
