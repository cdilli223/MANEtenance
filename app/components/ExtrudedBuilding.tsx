"use client";

import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from "react";

export type MapPoint = { x: number; y: number };

export type BuildingModelDefinition = {
  name: string;
  /** Ordered vertices of the building's campus-map footprint. */
  footprint: readonly MapPoint[];
  /** Roof offset in the same SVG coordinate space as the footprint. */
  rise: MapPoint;
  floors: readonly number[];
  /** Optional edge index for the interactive facade. Otherwise the south-facing edge is used. */
  frontageEdge?: number;
  /** Optional visible side edges. Otherwise edges facing the lower-right map view are inferred. */
  visibleSideEdges?: readonly number[];
};

type ExtrudedBuildingProps = {
  model: BuildingModelDefinition;
  activeFloor: number | null;
  floorTransition: boolean;
  activeFloorMarker?: ReactNode;
  onFloorSelect: (floor: number) => void;
  onFloorPointerMove: (event: PointerEvent<SVGGElement>) => void;
};

function add(point: MapPoint, offset: MapPoint): MapPoint {
  return { x: point.x + offset.x, y: point.y + offset.y };
}

function interpolate(start: MapPoint, end: MapPoint, t: number): MapPoint {
  return { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t };
}

function polygonPath(points: readonly MapPoint[]): string {
  return points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`).join("") + "Z";
}

function signedArea(points: readonly MapPoint[]): number {
  return points.reduce((sum, point, index) => {
    const next = points[(index + 1) % points.length];
    return sum + point.x * next.y - next.x * point.y;
  }, 0) / 2;
}

function outwardNormal(start: MapPoint, end: MapPoint, clockwise: boolean): MapPoint {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy) || 1;
  return clockwise ? { x: dy / length, y: -dx / length } : { x: -dy / length, y: dx / length };
}

function resolveFrontageEdge(model: BuildingModelDefinition): number {
  const count = model.footprint.length;
  if (typeof model.frontageEdge === "number") return ((model.frontageEdge % count) + count) % count;

  const clockwise = signedArea(model.footprint) > 0;
  return model.footprint.reduce((best, start, index) => {
    const end = model.footprint[(index + 1) % count];
    const normal = outwardNormal(start, end, clockwise);
    const bestStart = model.footprint[best];
    const bestNormal = outwardNormal(bestStart, model.footprint[(best + 1) % count], clockwise);
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    const bestLength = Math.hypot(model.footprint[(best + 1) % count].x - bestStart.x, model.footprint[(best + 1) % count].y - bestStart.y);
    return normal.y > bestNormal.y || (normal.y === bestNormal.y && length > bestLength) ? index : best;
  }, 0);
}

function resolveVisibleSideEdges(model: BuildingModelDefinition, frontageEdge: number): number[] {
  if (model.visibleSideEdges) return model.visibleSideEdges.filter((index) => index >= 0 && index < model.footprint.length && index !== frontageEdge);

  const clockwise = signedArea(model.footprint) > 0;
  return model.footprint
    .map((start, index) => {
      const end = model.footprint[(index + 1) % model.footprint.length];
      const normal = outwardNormal(start, end, clockwise);
      return { index, score: normal.x * 0.55 + normal.y * 0.835 };
    })
    .filter(({ index, score }) => index !== frontageEdge && score > 0.08)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map(({ index }) => index);
}

function facePath(start: MapPoint, end: MapPoint, rise: MapPoint): string {
  return polygonPath([start, end, add(end, rise), add(start, rise)]);
}

function pointOnFacade(start: MapPoint, end: MapPoint, rise: MapPoint, across: number, fromRoof: number): MapPoint {
  const basePoint = interpolate(start, end, across);
  return add(basePoint, { x: rise.x * (1 - fromRoof), y: rise.y * (1 - fromRoof) });
}

export function ExtrudedBuilding({ model, activeFloor, floorTransition, activeFloorMarker, onFloorSelect, onFloorPointerMove }: ExtrudedBuildingProps) {
  if (model.footprint.length < 3 || model.floors.length === 0) return null;

  const frontageEdge = resolveFrontageEdge(model);
  const frontageStart = model.footprint[frontageEdge];
  const frontageEnd = model.footprint[(frontageEdge + 1) % model.footprint.length];
  const topFootprint = model.footprint.map((point) => add(point, model.rise));
  const sideEdges = resolveVisibleSideEdges(model, frontageEdge);
  const topCenter = topFootprint.reduce((center, point) => ({ x: center.x + point.x / topFootprint.length, y: center.y + point.y / topFootprint.length }), { x: 0, y: 0 });
  const activeIndex = model.floors.indexOf(activeFloor ?? -1);
  const markerPoint = activeIndex < 0 ? null : pointOnFacade(frontageStart, frontageEnd, model.rise, 0.08, (activeIndex + 0.5) / model.floors.length);
  const elevatorProgress = activeIndex < 0 ? 0 : (activeIndex + 0.5) / model.floors.length;
  const elevatorTopProgress = Math.max(0, elevatorProgress - 11 / (Math.abs(model.rise.y) || 1));
  const elevatorCablePoints = [0.025, 0.135].map((across) => ({
    top: pointOnFacade(frontageStart, frontageEnd, model.rise, across, 0.025),
    bottom: pointOnFacade(frontageStart, frontageEnd, model.rise, across, elevatorTopProgress),
  }));

  function handleFloorKey(event: KeyboardEvent<SVGGElement>, floor: number) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onFloorSelect(floor);
    }
  }

  return <g className={`map-hologram-building ${floorTransition ? "floor-opening" : ""}`} role="group" aria-label={`${model.name} 3D model`} onPointerMove={onFloorPointerMove}>
    {sideEdges.map((edge) => {
      const start = model.footprint[edge];
      const end = model.footprint[(edge + 1) % model.footprint.length];
      return <g key={`side-${edge}`} className="holo-building-side-build">
        <path className="holo-building-side" d={facePath(start, end, model.rise)} />
        {model.floors.slice(1).map((floor, index) => {
          const fromRoof = (index + 1) / model.floors.length;
          const a = pointOnFacade(start, end, model.rise, 0, fromRoof);
          const b = pointOnFacade(start, end, model.rise, 1, fromRoof);
          return <path key={`${edge}-floor-${floor}`} className="holo-building-side-line" d={`M${a.x} ${a.y}L${b.x} ${b.y}`} />;
        })}
      </g>;
    })}

    <path className="holo-building-front" d={facePath(frontageStart, frontageEnd, model.rise)} />

    {model.floors.map((floor, index) => {
      const active = activeFloor === floor;
      const topProgress = index / model.floors.length;
      const bottomProgress = (index + 1) / model.floors.length;
      const buildDelay = 100 + (model.floors.length - index - 1) * 72;
      const bandPath = polygonPath([
        pointOnFacade(frontageStart, frontageEnd, model.rise, 0, topProgress),
        pointOnFacade(frontageStart, frontageEnd, model.rise, 1, topProgress),
        pointOnFacade(frontageStart, frontageEnd, model.rise, 1, bottomProgress),
        pointOnFacade(frontageStart, frontageEnd, model.rise, 0, bottomProgress),
      ]);
      const windows = [0, 1, 2, 3].map((window) => {
        const left = 0.18 + window * 0.19;
        const right = left + 0.105;
        const upper = topProgress + (bottomProgress - topProgress) * 0.25;
        const lower = bottomProgress - (bottomProgress - topProgress) * 0.25;
        return polygonPath([
          pointOnFacade(frontageStart, frontageEnd, model.rise, left, upper),
          pointOnFacade(frontageStart, frontageEnd, model.rise, right, upper),
          pointOnFacade(frontageStart, frontageEnd, model.rise, right, lower),
          pointOnFacade(frontageStart, frontageEnd, model.rise, left, lower),
        ]);
      });
      const labelPoint = pointOnFacade(frontageStart, frontageEnd, model.rise, 0.92, (topProgress + bottomProgress) / 2);

      return <g key={floor} className={`holo-building-floor ${active ? "active" : ""}`} style={{ "--floor-build-delay": `${buildDelay}ms` } as CSSProperties} data-floor={floor} role="button" tabIndex={0} aria-label={`Open floor ${floor}`} aria-pressed={active} onClick={() => onFloorSelect(floor)} onKeyDown={(event) => handleFloorKey(event, floor)}>
        <title>{`Open floor ${floor}`}</title>
        <path className="holo-building-floor-surface" d={bandPath} />
        {windows.map((windowPath, window) => <path key={window} className="holo-building-window" d={windowPath} />)}
        <text className="holo-building-floor-label" x={labelPoint.x} y={labelPoint.y} textAnchor="end" dominantBaseline="middle">{floor}</text>
      </g>;
    })}

    <path className="holo-building-roof" d={polygonPath(topFootprint)} />
    <text className="holo-building-roof-label" x={topCenter.x} y={topCenter.y} textAnchor="middle" dominantBaseline="middle">{model.name.toUpperCase()}</text>

    {activeFloorMarker && markerPoint && <g className="holo-elevator-cables" key={`cables-${activeFloor}`} aria-hidden="true">
      {elevatorCablePoints.map(({ top, bottom }, index) => <g key={index}>
        <path className="holo-elevator-cable" d={`M${top.x} ${top.y}L${bottom.x} ${bottom.y}`} />
        <path className="holo-elevator-cable-glint" d={`M${top.x + 0.7} ${top.y}L${bottom.x + 0.7} ${bottom.y}`} />
        <circle className="holo-elevator-pulley" cx={top.x} cy={top.y} r="1.8" />
      </g>)}
    </g>}

    {activeFloorMarker && markerPoint && <foreignObject key={`elevator-${activeFloor}`} className="holo-building-marker" x={markerPoint.x - 11} y={markerPoint.y - 11} width="22" height="22" aria-hidden="true">
      <div className="holo-building-marker-content">
        <div className="holo-building-elevator">
          <div className="holo-elevator-indicator"><span>{String(activeFloor ?? 1).padStart(2, "0")}</span><i>▼</i></div>
          <div className="holo-elevator-car">
            <div className="holo-elevator-cabin-light" />
            <div className="holo-building-mascot-bob">{activeFloorMarker}</div>
            <i className="holo-elevator-door holo-elevator-door-left" />
            <i className="holo-elevator-door holo-elevator-door-right" />
            <div className="holo-elevator-sill" />
          </div>
        </div>
      </div>
    </foreignObject>}
  </g>;
}
