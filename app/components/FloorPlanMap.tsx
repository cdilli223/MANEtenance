"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import type { FloorPlanDefinition, FloorPlanFeature, FloorPlanPin, Resource, ResourceKind } from "@/lib/floorPlans";
import "./floor-plan-interactions.css";

const resourceIcons: Record<ResourceKind, string> = {
  Printer: "P",
  "Water fountain": "W",
  Bathroom: "R",
};

type Props = {
  plan: FloorPlanDefinition;
  resources: readonly Resource[];
  activeResource: string | null;
  activeMapResource: string | null;
  onResourceHover: (name: string | null) => void;
  onResourceFocus: (name: string | null) => void;
};

function polygonPoints(points: readonly { x: number; y: number }[]) {
  return points.map(({ x, y }) => `${x},${y}`).join(" ");
}

function RestroomPerson({ x, y, woman = false, scale = 1 }: { x: number; y: number; woman?: boolean; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} className="restroom-person">
      <circle cx="0" cy="3" r="2.6" />
      {woman ? (
        <>
          <path className="person-body" d="M-2.7 7h5.4v4h-5.4z" />
          <path className="person-skirt" d="M-2.7 10h5.4l4 8h-13.4z" />
          <path className="person-limbs" d="M-2.4 18v5m4.8-5v5" />
          <path className="person-arms" fill="none" strokeWidth="2" d="M-3 8l-5.3 6.5M3 8l5.3 6.5" />
        </>
      ) : (
        <>
          <path className="person-body" d="M-3.5 7h7v9h-7z" />
          <path className="person-limbs" d="M-2.4 16v7m4.8-7v7" />
          <path className="person-arms" fill="none" strokeWidth="2" d="M-3.5 8.5l-3.5 2v5M3.5 8.5l3.5 2v5" />
        </>
      )}
    </g>
  );
}

function WheelchairGlyph({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} className="restroom-person wheelchair-glyph">
      <circle cx="-2" cy="3" r="2.3" />
      <circle className="wheelchair-wheel" cx="2" cy="17" r="5.5" />
      <path d="M-2 6 1 11h5m-5 0-2 5h-4m9-5 2 5" />
    </g>
  );
}

function PlanFeature({ feature }: { feature: FloorPlanFeature }) {
  if (feature.kind === "stairs") {
    const treadCount = 7;
    const horizontal = feature.width < feature.height;

    return (
      <g className="native-plan-stairs" aria-label="Stairs">
        <rect x={feature.x} y={feature.y} width={feature.width} height={feature.height} rx="2" />
        {Array.from({ length: treadCount - 1 }, (_, index) => {
          const progress = (index + 1) / treadCount;
          return horizontal ? (
            <line key={index} x1={feature.x + 4} x2={feature.x + feature.width - 4} y1={feature.y + feature.height * progress} y2={feature.y + feature.height * progress} />
          ) : (
            <line key={index} x1={feature.x + feature.width * progress} x2={feature.x + feature.width * progress} y1={feature.y + 4} y2={feature.y + feature.height - 4} />
          );
        })}
        <path d={horizontal
          ? `M${feature.x + feature.width / 2} ${feature.y + feature.height - 8}l-5 -7h10z`
          : `M${feature.x + 8} ${feature.y + feature.height / 2}l7 -5v10z`} />
      </g>
    );
  }

  if (feature.kind === "elevator") {
    return (
      <g className="native-plan-elevator" aria-label={feature.label ?? "Passenger elevator"}>
        <title>{feature.label ?? "Passenger elevator"}</title>
        <rect x={feature.x} y={feature.y} width={feature.width} height={feature.height} rx="3" />
        <rect className="elevator-car" x={feature.x + 4} y={feature.y + 4} width={feature.width - 18} height={feature.height - 8} rx="1" />
        <path className="elevator-door" d={`M${feature.x + feature.width / 2} ${feature.y + 5}v${feature.height - 10}`} />
        <g className="elevator-people">
          <circle cx={feature.x + 12} cy={feature.y + 17} r="2.3" />
          <path d={`M${feature.x + 12} ${feature.y + 20}v10m0-7-3 4m3-4 3 4m-3 3-3 7m3-7 3 7`} />
          <circle cx={feature.x + 23} cy={feature.y + 17} r="2.3" />
          <path d={`M${feature.x + 23} ${feature.y + 20}v10m0-7-3 4m3-4 3 4m-3 3-3 7m3-7 3 7`} />
        </g>
        <path className="elevator-arrow" d={`M${feature.x + feature.width - 9} ${feature.y + 22}v-11m-3 3 3-3 3 3m-6 17 3 3 3-3m-3-3v6`} />
      </g>
    );
  }

  if (feature.kind === "freight-elevator") {
    return (
      <g className="native-plan-freight-elevator" aria-label={feature.label ?? "Freight elevator"}>
        <title>{feature.label ?? "Freight elevator"}</title>
        <rect x={feature.x} y={feature.y} width={feature.width} height={feature.height} rx="2" />
        <path className="forklift-mast" d={`M${feature.x + 8} ${feature.y + 7}v${feature.height - 14}m0 ${feature.height - 14}h17`} />
        <circle className="forklift-driver" cx={feature.x + 23} cy={feature.y + 13} r="3" />
        <path className="forklift-body" d={`M${feature.x + 16} ${feature.y + 18}h15l7 13h-22z`} />
        <circle className="forklift-wheel" cx={feature.x + 19} cy={feature.y + feature.height - 7} r="3" />
        <circle className="forklift-wheel" cx={feature.x + 34} cy={feature.y + feature.height - 7} r="3" />
        <path className="freight-arrow" d={`M${feature.x + feature.width - 5} ${feature.y + 20}v-11m-3 3 3-3 3 3m-6 16 3 3 3-3m-3-3v6`} />
      </g>
    );
  }

  if (feature.kind === "computer-station") {
    return (
      <g className="native-plan-computer-station" aria-label={feature.label ?? "Computer station"}>
        <title>{feature.label ?? "Computer station"}</title>
        <rect className="computer-monitor" x={feature.x + 2} y={feature.y + 3} width={feature.width - 17} height={feature.height - 13} rx="2" />
        <path className="computer-screen" d={`M${feature.x + 5} ${feature.y + 6}h${feature.width - 23}v${feature.height - 19}H${feature.x + 5}z`} />
        <path className="computer-stand" d={`M${feature.x + 15} ${feature.y + feature.height - 10}v5m-7 1h15`} />
        <rect className="computer-tower" x={feature.x + feature.width - 13} y={feature.y + 9} width="9" height={feature.height - 12} rx="1" />
        <circle className="computer-power" cx={feature.x + feature.width - 8.5} cy={feature.y + 15} r="1.3" />
      </g>
    );
  }

  const symbols = feature.restroomSymbols ?? ["men", "women"];
  const compact = feature.width < 70;
  const hasAccessible = symbols.includes("accessible");
  const iconScale = compact ? 0.78 : Math.min(1.7, (feature.height - 8) / 24);
  const gap = compact ? 15 : hasAccessible ? 42 : 26;
  const iconY = feature.y + (feature.height - 24 * iconScale) / 2;
  const firstX = feature.x + feature.width / 2 - (symbols.length - 1) * gap / 2;

  return (
    <g className="native-plan-restroom" aria-label={feature.label ?? "Restrooms"}>
      <title>{feature.label ?? "Restrooms"}</title>
      <rect x={feature.x} y={feature.y} width={feature.width} height={feature.height} rx="2" />
      {symbols.map((symbol, index) => {
        const x = firstX + index * gap;
        return symbol === "accessible" ? (
          <WheelchairGlyph key={symbol} x={x} y={iconY} scale={iconScale} />
        ) : (
          <RestroomPerson key={symbol} x={x} y={iconY} woman={symbol === "women"} scale={iconScale} />
        );
      })}
    </g>
  );
}

/** Renders traced room geometry and symbols as scalable, app-native SVG. */
export function FloorPlanMap({ plan, resources, activeResource, activeMapResource, onResourceHover, onResourceFocus }: Props) {
  const nativeMap = plan.nativeMap;

  if (!nativeMap) {
    return (
      <div className="floorplan-viewport">
        <div className="native-plan-pending" role="status">
          <span className="native-plan-pending-number">{String(plan.floor).padStart(2, "0")}</span>
          <b>Floor plan not mapped yet</b>
          <span>This floor will appear here as native rooms and features are mapped.</span>
        </div>
      </div>
    );
  }

  const ratio = nativeMap.viewBox.width / nativeMap.viewBox.height;
  const style = {
    aspectRatio: `${nativeMap.viewBox.width} / ${nativeMap.viewBox.height}`,
    "--floorplan-ratio": ratio,
  } as CSSProperties;
  const resourceLink = (pin: FloorPlanPin) =>
    `/report/${plan.buildingId}?resource=${encodeURIComponent(pin.resourceName)}&area=${encodeURIComponent(pin.locationLabel)}`;
  const resourceEvents = (pin: FloorPlanPin) => ({
    onMouseEnter: () => onResourceHover(pin.resourceName),
    onMouseLeave: () => onResourceHover(null),
    onFocus: () => onResourceFocus(pin.resourceName),
    onBlur: () => onResourceFocus(null),
    onClick: () => {
      onResourceHover(null);
      onResourceFocus(null);
    },
  });
  const activePin = plan.pins.find((pin) => pin.resourceName === activeMapResource);
  const activeRegion = activePin && [...nativeMap.rooms, ...nativeMap.features].find((region) => region.id === activePin.regionId);
  let emblemPosition: { x: number; y: number } | undefined;
  if (activeRegion) {
    const bounds = "polygon" in activeRegion
      ? {
          left: Math.min(...activeRegion.polygon.map((point) => point.x)),
          right: Math.max(...activeRegion.polygon.map((point) => point.x)),
          top: Math.min(...activeRegion.polygon.map((point) => point.y)),
          bottom: Math.max(...activeRegion.polygon.map((point) => point.y)),
        }
      : { left: activeRegion.x, right: activeRegion.x + activeRegion.width, top: activeRegion.y, bottom: activeRegion.y + activeRegion.height };
    const x = bounds.right + 30 + 22 <= nativeMap.viewBox.x + nativeMap.viewBox.width
      ? bounds.right + 30
      : bounds.left - 30;
    emblemPosition = {
      x: Math.max(nativeMap.viewBox.x + 22, x),
      y: Math.max(nativeMap.viewBox.y + 22, Math.min((bounds.top + bounds.bottom) / 2, nativeMap.viewBox.y + nativeMap.viewBox.height - 22)),
    };
  }
  return (
    <div className="floorplan-viewport">
      <svg
        className="floorplan floorplan-svg"
        viewBox={`${nativeMap.viewBox.x} ${nativeMap.viewBox.y} ${nativeMap.viewBox.width} ${nativeMap.viewBox.height}`}
        style={style}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={`${plan.buildingName}, floor ${plan.floor} native floor plan`}
      >
        <title>{`${plan.buildingName} · Floor ${plan.floor}`}</title>
        <defs>
          <pattern id={`service-hatch-${plan.buildingId}-${plan.floor}`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="12" height="12" fill="#9bd3b7" />
            <path d="M0 0v12" stroke="#367f70" strokeOpacity=".34" strokeWidth="2" />
          </pattern>
          <pattern id={`plan-grid-${plan.buildingId}-${plan.floor}`} width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0H0V48" fill="none" stroke="#50e6f1" strokeOpacity=".12" strokeWidth="1" />
          </pattern>
        </defs>

        <rect x={nativeMap.viewBox.x} y={nativeMap.viewBox.y} width={nativeMap.viewBox.width} height={nativeMap.viewBox.height} className="native-plan-ground" />
        <rect x={nativeMap.viewBox.x} y={nativeMap.viewBox.y} width={nativeMap.viewBox.width} height={nativeMap.viewBox.height} fill={`url(#plan-grid-${plan.buildingId}-${plan.floor})`} />
        <polygon points={polygonPoints(nativeMap.outline)} className="native-plan-outline" />

        <g className="native-plan-rooms">
          {nativeMap.rooms.map((room) => {
            const pin = plan.pins.find((item) => item.regionId === room.id && resources.some((resource) => resource.name === item.resourceName));
            const polygon = <polygon
                points={polygonPoints(room.polygon)}
                className={`native-plan-room is-${room.kind}`}
                fill={room.kind === "service" ? `url(#service-hatch-${plan.buildingId}-${plan.floor})` : undefined}
              />;
            return <g key={room.id}>
              {pin ? <Link href={resourceLink(pin)} className={`native-plan-region ${activeResource === pin.resourceName ? "is-active" : ""}`} aria-label={`Report ${pin.resourceName} at ${pin.locationLabel}`} {...resourceEvents(pin)}>{polygon}</Link> : polygon}
              {room.name && room.label && (
                (() => {
                  const lines = room.labelLines ?? [room.name];
                  const labelFontSize = Math.max(6, Math.min(8, (room.labelSize ?? 18) * 0.44));
                  return (
                    <text
                      x={room.label.x}
                      y={room.label.y - ((lines.length - 1) * labelFontSize * 1.2) / 2}
                      className="native-plan-room-label"
                      fontSize={labelFontSize}
                      textAnchor="middle"
                    >
                      {lines.map((line, index) => (
                        <tspan key={line} x={room.label!.x} dy={index === 0 ? 0 : labelFontSize * 1.2}>{line}</tspan>
                      ))}
                    </text>
                  );
                })()
              )}
            </g>;
          })}
        </g>

        <g className="native-plan-walls" aria-hidden="true">
          {nativeMap.walls.map((wall) => (
            <polyline
              key={wall.id}
              points={polygonPoints(wall.points)}
              className={`is-${wall.weight ?? "inner"}`}
            />
          ))}
        </g>

        <g className="native-plan-features">
          {nativeMap.features.map((feature) => {
            const pin = plan.pins.find((item) => item.regionId === feature.id && resources.some((resource) => resource.name === item.resourceName));
            return pin ? (
              <Link key={feature.id} href={resourceLink(pin)} className={`native-plan-region ${activeResource === pin.resourceName ? "is-active" : ""}`} aria-label={`Report ${pin.resourceName} at ${pin.locationLabel}`} {...resourceEvents(pin)}>
                <rect className="native-plan-region-hit" x={feature.x} y={feature.y} width={feature.width} height={feature.height} />
                <PlanFeature feature={feature} />
              </Link>
            ) : <PlanFeature key={feature.id} feature={feature} />;
          })}
        </g>

        {activePin && emblemPosition && (
          <g className={`native-plan-emblem emblem-${activePin.resourceKind.toLowerCase().replaceAll(" ", "-")}`} transform={`translate(${emblemPosition.x} ${emblemPosition.y})`} aria-hidden="true">
            <g className="native-plan-emblem-coin">
              <circle r="21" />
              <text y="5" textAnchor="middle">{resourceIcons[activePin.resourceKind]}</text>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
