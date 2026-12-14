"use client";

/**
 * Interactive Columbia University Morningside Campus Map.
 *
 * Keeps the front page focused solely on the campus map. Clicking any building
 * opens a popup modal with the report-issue form for that building.
 */

import { useEffect, useState } from "react";
import { LOCATIONS, type MapLocation } from "@/lib/locations";
import {
  BUILDING_SHAPES,
  MAP_VIEWBOX_HEIGHT,
  MAP_VIEWBOX_WIDTH,
} from "@/lib/campusMapGeometry";
import { ReportForm } from "./report/[locationId]/ReportForm";

const LOCATION_BY_ID: ReadonlyMap<string, MapLocation> = new Map(
  LOCATIONS.map((loc) => [loc.id, loc]),
);

export function ReportMap() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const selectedLocation = selectedId
    ? LOCATION_BY_ID.get(selectedId) ?? null
    : null;
  const hoveredLocation = hoveredId
    ? LOCATION_BY_ID.get(hoveredId) ?? null
    : null;

  const closePopup = () => setSelectedId(null);

  // Close popup on Escape key and prevent background scrolling while modal is open.
  useEffect(() => {
    if (!selectedLocation) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedLocation]);

  return (
    <>
      {/* Viewport-fitted Interactive Campus Map */}
      <section
        aria-label="Columbia Morningside Campus Interactive Map"
        className="flex min-h-0 w-full flex-1 flex-col items-center gap-2 overflow-hidden"
      >
        {/* Compact live instruction / hover pill */}
        <div className="flex shrink-0 items-center justify-center rounded-full border border-[#CBE2F2] bg-white px-4 py-1 text-center text-xs shadow-2xs">
          {hoveredLocation ? (
            <span className="inline-flex items-center gap-2 font-semibold text-[#0F3566]">
              <span className="h-2 w-2 rounded-full bg-[#1D4F91]" />
              {hoveredLocation.name}
              <span className="font-normal text-[#4A6B8A]">
                — click to report an issue
              </span>
            </span>
          ) : (
            <span className="text-[#4A6B8A]">
              Click any building on the Morningside Campus map to report a
              facilities issue
            </span>
          )}
        </div>

        {/* Auto-scaling container: sizes the 640:1200 map tightly to fit both width & height with zero scrolling */}
        <div
          className="flex min-h-0 w-full flex-1 items-center justify-center"
          style={{ containerType: "size" }}
        >
          <div
            className="overflow-hidden rounded-2xl border border-[#C4DFEF] bg-white p-1.5 shadow-sm sm:p-2"
            style={{
              width: `min(100cqw, calc(100cqh * ${MAP_VIEWBOX_WIDTH} / ${MAP_VIEWBOX_HEIGHT}))`,
              height: `min(100cqh, calc(100cqw * ${MAP_VIEWBOX_HEIGHT} / ${MAP_VIEWBOX_WIDTH}))`,
            }}
          >
            <svg
              viewBox={`0 0 ${MAP_VIEWBOX_WIDTH} ${MAP_VIEWBOX_HEIGHT}`}
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label="Interactive map of Columbia University Morningside Campus"
              className="h-full w-full rounded-xl border border-[#DCECF7] bg-[#F7FBFE]"
            >
            <defs>
              <filter
                id="buildingShadow"
                x="-6%"
                y="-6%"
                width="112%"
                height="112%"
              >
                <feDropShadow
                  dx="0"
                  dy="1.5"
                  stdDeviation="1.6"
                  floodColor="#1D4F91"
                  floodOpacity="0.16"
                />
              </filter>
              <filter
                id="selectedGlow"
                x="-12%"
                y="-12%"
                width="124%"
                height="124%"
              >
                <feDropShadow
                  dx="0"
                  dy="2.5"
                  stdDeviation="3.5"
                  floodColor="#1D4F91"
                  floodOpacity="0.38"
                />
              </filter>
            </defs>

            {/* Outer Street Background */}
            <rect
              x="0"
              y="0"
              width={MAP_VIEWBOX_WIDTH}
              height={MAP_VIEWBOX_HEIGHT}
              fill="#F7FBFE"
            />

            {/* North & Mid Campus Superblock */}
            <rect
              x="40"
              y="58"
              width="560"
              height="692"
              rx="8"
              fill="#F3ECE0"
              stroke="#D7E6F2"
              strokeWidth="1.5"
            />

            {/* College Walk Pedestrian Plaza (W 116th St) */}
            <rect x="40" y="750" width="560" height="56" fill="#FAFBFD" />
            <line
              x1="40"
              y1="750"
              x2="600"
              y2="750"
              stroke="#CFE1EF"
              strokeWidth="1.2"
            />
            <line
              x1="40"
              y1="806"
              x2="600"
              y2="806"
              stroke="#CFE1EF"
              strokeWidth="1.2"
            />

            {/* South Campus Superblock */}
            <rect
              x="40"
              y="806"
              width="560"
              height="342"
              rx="8"
              fill="#F6F3EC"
              stroke="#D7E6F2"
              strokeWidth="1.5"
            />

            {/* Campus Lawns & Courtyards */}
            <g fill="#D5EAE0" stroke="#B6D7C8" strokeWidth="1">
              <rect x="114" y="122" width="114" height="90" rx="4" opacity="0.55" />
              <rect x="266" y="168" width="108" height="22" rx="3" opacity="0.7" />
              <rect x="108" y="392" width="110" height="102" rx="3" />
              <rect x="108" y="566" width="110" height="106" rx="3" />
              <rect x="228" y="392" width="38" height="72" rx="2" />
              <rect x="374" y="392" width="52" height="72" rx="2" />
              <rect x="278" y="392" width="84" height="44" rx="2" />
              <rect x="502" y="392" width="34" height="92" rx="2" />
              <rect x="408" y="502" width="50" height="68" rx="2" />
              <rect x="492" y="574" width="44" height="98" rx="2" />
              <rect x="412" y="642" width="76" height="36" rx="2" />

              {/* College Walk Planters */}
              <rect x="56" y="756" width="136" height="12" rx="2" />
              <rect x="206" y="756" width="96" height="12" rx="2" />
              <rect x="338" y="756" width="96" height="12" rx="2" />
              <rect x="448" y="756" width="136" height="12" rx="2" />
              <rect x="56" y="788" width="136" height="12" rx="2" />
              <rect x="206" y="788" width="96" height="12" rx="2" />
              <rect x="338" y="788" width="96" height="12" rx="2" />
              <rect x="448" y="788" width="136" height="12" rx="2" />

              {/* South Field West & East */}
              <rect x="226" y="832" width="84" height="162" rx="4" />
              <rect x="330" y="832" width="84" height="162" rx="4" />
              <rect x="110" y="874" width="96" height="106" rx="3" />
              <rect x="434" y="874" width="96" height="100" rx="3" />
              <rect x="434" y="986" width="96" height="82" rx="3" />
            </g>

            {/* Central Spine Walkways */}
            <rect x="310" y="608" width="20" height="142" fill="#F2ECE1" />
            <rect x="310" y="806" width="20" height="214" fill="#F6F3EC" />

            {/* Low Plaza Steps & Alma Mater */}
            <g aria-hidden="true">
              <rect
                x="206"
                y="614"
                width="228"
                height="122"
                rx="3"
                fill="#EAF1F7"
                stroke="#BDD5E8"
                strokeWidth="1.2"
              />
              {[624, 631, 638, 645, 658, 665, 672, 679, 686].map((sy) => (
                <line
                  key={sy}
                  x1="246"
                  y1={sy}
                  x2="394"
                  y2={sy}
                  stroke="#AAC6DC"
                  strokeWidth="1.1"
                />
              ))}
              <rect
                x="214"
                y="696"
                width="58"
                height="30"
                rx="2"
                fill="#D5EAE0"
                stroke="#B6D7C8"
                strokeWidth="1"
              />
              <rect
                x="368"
                y="696"
                width="58"
                height="30"
                rx="2"
                fill="#D5EAE0"
                stroke="#B6D7C8"
                strokeWidth="1"
              />
              <rect
                x="312"
                y="646"
                width="16"
                height="12"
                rx="2"
                fill="#1D4F91"
              />
              <text
                x="320"
                y="716"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="600"
                fill="#4E6D8C"
                letterSpacing="0.06em"
              >
                LOW PLAZA
              </text>
            </g>

            {/* College Walk & Sundial */}
            <text
              x="320"
              y="782"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill="#1D4F91"
              letterSpacing="0.08em"
            >
              COLLEGE WALK · W 116TH ST
            </text>

            <g aria-hidden="true">
              <circle
                cx="320"
                cy="814"
                r="11"
                fill="#EAF4FB"
                stroke="#6CACE4"
                strokeWidth="1.5"
              />
              <circle cx="320" cy="814" r="5" fill="#1D4F91" />
              <text
                x="320"
                y="836"
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="#2D557E"
              >
                Sundial
              </text>
            </g>

            {/* South Field Labels */}
            <g
              fill="#3C6B5C"
              fontSize="11"
              fontWeight="600"
              textAnchor="middle"
              aria-hidden="true"
            >
              <text x="268" y="908">
                South Field
              </text>
              <text x="268" y="923">
                West
              </text>
              <text x="372" y="908">
                South Field
              </text>
              <text x="372" y="923">
                East
              </text>
            </g>

            {/* Campus Entrance Chevrons */}
            <g fill="#4A90D9" aria-hidden="true">
              <polygon points="78,63 68,49 88,49" />
              <polygon points="320,63 310,49 330,49" />
              <polygon points="44,531 30,521 30,541" />
              <polygon points="44,778 30,768 30,788" />
              <polygon points="44,983 30,973 30,993" />
              <polygon points="596,531 610,521 610,541" />
              <polygon points="596,778 610,768 610,788" />
              <polygon points="212,1144 202,1158 222,1158" />
              <polygon points="428,1144 418,1158 438,1158" />
            </g>

            {/* Surrounding Street Labels */}
            <g
              fill="#4C6F91"
              fontSize="11.5"
              fontWeight="700"
              letterSpacing="0.16em"
              textAnchor="middle"
              aria-hidden="true"
            >
              <text x="320" y="34">
                WEST 120TH STREET
              </text>
              <text x="320" y="1182">
                WEST 114TH STREET
              </text>
              <text x="20" y="600" transform="rotate(-90 20 600)">
                BROADWAY
              </text>
              <text x="622" y="600" transform="rotate(90 622 600)">
                AMSTERDAM AVENUE
              </text>
            </g>

            {/* Interactive Columbia Campus Buildings */}
            <g role="group" aria-label="Campus buildings">
              {BUILDING_SHAPES.map((shape) => {
                const loc = LOCATION_BY_ID.get(shape.id);
                if (!loc) return null;

                const isSelected = selectedId === shape.id;
                const isHovered = hoveredId === shape.id;

                let fill = shape.subterranean ? "#CBE4F6" : "#9BCBEB";
                let stroke = shape.subterranean ? "#4A8AC4" : "#2D6FB3";
                let strokeWidth = 1.5;
                let textFill = "#0D2D52";

                if (isSelected) {
                  fill = "#1D4F91";
                  stroke = "#0A2547";
                  strokeWidth = 2.6;
                  textFill = "#FFFFFF";
                } else if (isHovered) {
                  fill = "#3A7EC2";
                  stroke = "#0F3566";
                  strokeWidth = 2.2;
                  textFill = "#FFFFFF";
                }

                const fontSize = shape.fontSize ?? 12;
                const lineHeight = fontSize * 1.18;
                const startY =
                  shape.labelY - ((shape.label.length - 1) * lineHeight) / 2;

                return (
                  <g
                    key={shape.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Report an issue at ${loc.name}`}
                    onClick={() => setSelectedId(shape.id)}
                    onMouseEnter={() => setHoveredId(shape.id)}
                    onMouseLeave={() =>
                      setHoveredId((cur) => (cur === shape.id ? null : cur))
                    }
                    onFocus={() => setHoveredId(shape.id)}
                    onBlur={() =>
                      setHoveredId((cur) => (cur === shape.id ? null : cur))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedId(shape.id);
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    <path
                      d={shape.path}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      strokeDasharray={shape.subterranean ? "5 3" : undefined}
                      strokeLinejoin="round"
                      filter={
                        isSelected
                          ? "url(#selectedGlow)"
                          : "url(#buildingShadow)"
                      }
                      className="campus-building"
                    />

                    {shape.id === "low-library" && (
                      <circle
                        cx="320"
                        cy="532"
                        r="36"
                        fill="none"
                        stroke={isSelected || isHovered ? "#B9D9EB" : "#5B9BD5"}
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                        opacity="0.75"
                        pointerEvents="none"
                      />
                    )}

                    {shape.id === "butler-library" && (
                      <line
                        x1="242"
                        y1="1030"
                        x2="398"
                        y2="1030"
                        stroke={isSelected || isHovered ? "#B9D9EB" : "#4D8CC9"}
                        strokeWidth="2"
                        strokeDasharray="6 6"
                        opacity="0.85"
                        pointerEvents="none"
                      />
                    )}

                    {shape.subTag && (
                      <text
                        x={shape.subTag.x}
                        y={shape.subTag.y}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="600"
                        fill={isSelected || isHovered ? "#D9EEFC" : "#225388"}
                        className="campus-building-label"
                      >
                        {shape.subTag.text}
                      </text>
                    )}

                    <text
                      x={shape.labelX}
                      y={startY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={fontSize}
                      fontWeight={isSelected || isHovered ? "700" : "600"}
                      fill={textFill}
                      transform={
                        shape.rotate
                          ? `rotate(${shape.rotate} ${shape.labelX} ${shape.labelY})`
                          : undefined
                      }
                      className="campus-building-label"
                    >
                      {shape.label.map((line, i) => (
                        <tspan
                          key={line}
                          x={shape.labelX}
                          dy={i === 0 ? 0 : lineHeight}
                        >
                          {line}
                        </tspan>
                      ))}
                    </text>
                  </g>
                );
              })}
            </g>
            </svg>
          </div>
        </div>
      </section>

      {/* Report Issue Popup Modal (opens when a building is clicked) */}
      {selectedLocation && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
          onClick={closePopup}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2744]/45 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#B9D9EB] bg-white shadow-2xl"
          >
            {/* Popup Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#DCECF7] bg-gradient-to-br from-[#EAF4FB] via-[#F5FAFE] to-white px-6 py-4">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#4A90D9] uppercase">
                  Report a Facilities Issue
                </p>
                <h2
                  id="report-modal-title"
                  className="mt-0.5 font-serif text-2xl font-bold text-[#0F3566]"
                >
                  {selectedLocation.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={closePopup}
                aria-label="Close report popup"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#C4DFEF] bg-white text-sm font-bold text-[#4A6B8A] transition-colors hover:border-[#6CACE4] hover:bg-[#EAF4FB] hover:text-[#0F3566]"
              >
                ✕
              </button>
            </div>

            {/* Popup Form Body */}
            <div className="overflow-y-auto p-6">
              <ReportForm
                key={selectedLocation.id}
                locationId={selectedLocation.id}
                locationName={selectedLocation.name}
                appliances={selectedLocation.appliances}
                onClose={closePopup}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
