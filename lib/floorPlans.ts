/** Native floor-plan geometry. Each floor owns its coordinate space and layout. */
export type ResourceKind = "Printer" | "Water fountain" | "Bathroom";

export type Resource = {
  kind: ResourceKind;
  name: string;
};

export type PlanPoint = { x: number; y: number };

export type FloorPlanRoom = {
  id: string;
  name?: string;
  kind: "room" | "auditorium" | "lobby" | "service" | "entrance";
  polygon: readonly PlanPoint[];
  label?: PlanPoint;
  labelLines?: readonly string[];
  labelSize?: number;
};

export type FloorPlanWall = {
  id: string;
  points: readonly PlanPoint[];
  weight?: "outer" | "inner" | "light";
};

export type FloorPlanFeature = {
  id: string;
  kind: "stairs" | "elevator" | "freight-elevator" | "computer-station" | "restrooms";
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
  restroomSymbols?: readonly ("men" | "women" | "accessible")[];
};

export type FloorPlanPin = {
  id: string;
  regionId: string;
  resourceKind: ResourceKind;
  /** Exact resource entry to link; several pins may point to the same entry. */
  resourceName: string;
  locationLabel: string;
  point: PlanPoint;
  size?: number;
};

export type NativeFloorPlan = {
  viewBox: { x: number; y: number; width: number; height: number };
  outline: readonly PlanPoint[];
  rooms: readonly FloorPlanRoom[];
  walls: readonly FloorPlanWall[];
  features: readonly FloorPlanFeature[];
};

export type FloorPlanDefinition = {
  buildingId: string;
  buildingName: string;
  floor: number;
  /** Reference drawing used to trace this floor; the app renders native geometry. */
  referenceAsset: string;
  nativeMap?: NativeFloorPlan;
  pins: readonly FloorPlanPin[];
};

const lernerFirstFloor: NativeFloorPlan = {
  // Floor 1 uses the reference drawing's coordinates offset by (64, 80).
  viewBox: { x: 0, y: 0, width: 1170, height: 1155 },
  outline: [
    { x: 0, y: 340 }, { x: 68, y: 340 }, { x: 68, y: 300 },
    { x: 276, y: 300 }, { x: 276, y: 330 }, { x: 830, y: 330 },
    { x: 830, y: 0 }, { x: 1166, y: 0 }, { x: 1166, y: 1150 },
    { x: 824, y: 1150 }, { x: 824, y: 1090 }, { x: 550, y: 1090 },
    { x: 550, y: 1150 }, { x: 0, y: 1150 },
  ],
  rooms: [
    {
      id: "north-service",
      kind: "service",
      polygon: [{ x: 830, y: 10 }, { x: 1160, y: 10 }, { x: 1160, y: 389 }, { x: 830, y: 389 }],
    },
    {
      id: "green-room",
      name: "Green Room",
      kind: "room",
      polygon: [{ x: 7, y: 344 }, { x: 158, y: 344 }, { x: 158, y: 449 }, { x: 7, y: 449 }],
      label: { x: 80, y: 396 },
      labelSize: 19,
    },
    {
      id: "west-service",
      kind: "service",
      polygon: [{ x: 14, y: 452 }, { x: 174, y: 452 }, { x: 174, y: 868 }, { x: 14, y: 868 }],
    },
    {
      id: "auditorium",
      name: "Roone Arledge Auditorium",
      kind: "auditorium",
      polygon: [
        { x: 278, y: 390 }, { x: 1161, y: 390 }, { x: 1161, y: 851 },
        { x: 1114, y: 851 }, { x: 1114, y: 920 }, { x: 877, y: 920 },
        { x: 877, y: 852 }, { x: 650, y: 852 }, { x: 650, y: 915 },
        { x: 465, y: 915 }, { x: 465, y: 852 }, { x: 278, y: 852 },
        { x: 278, y: 806 }, { x: 445, y: 806 }, { x: 445, y: 530 },
        { x: 278, y: 530 },
      ],
      label: { x: 704, y: 643 },
      labelLines: ["Roone Arledge", "Auditorium"],
      labelSize: 22,
    },
    {
      id: "broadway-lobby",
      name: "Broadway Lobby",
      kind: "lobby",
      polygon: [
        { x: 1055, y: 548 }, { x: 1161, y: 548 }, { x: 1161, y: 790 },
        { x: 1114, y: 790 }, { x: 1114, y: 851 }, { x: 1055, y: 851 },
      ],
      label: { x: 1107, y: 663 },
      labelLines: ["Broadway", "Lobby"],
      labelSize: 14,
    },
    {
      id: "coat-check",
      name: "Coat Check",
      kind: "room",
      polygon: [
        { x: 1041, y: 812 }, { x: 1115, y: 812 }, { x: 1115, y: 917 },
        { x: 1161, y: 917 }, { x: 1161, y: 946 }, { x: 1104, y: 946 },
        { x: 1104, y: 923 }, { x: 1041, y: 923 },
      ],
      label: { x: 1077, y: 870 },
      labelLines: ["Coat", "Check"],
      labelSize: 14,
    },
    {
      id: "b60",
      name: "B60",
      kind: "room",
      polygon: [
        { x: 7, y: 876 }, { x: 175, y: 876 }, { x: 175, y: 999 },
        { x: 216, y: 999 }, { x: 216, y: 1148 }, { x: 7, y: 1148 },
      ],
      label: { x: 89, y: 963 },
      labelSize: 20,
    },
    {
      id: "nrotc-116",
      name: "116 · NROTC",
      kind: "room",
      polygon: [{ x: 218, y: 1080 }, { x: 285, y: 1080 }, { x: 285, y: 1148 }, { x: 218, y: 1148 }],
      label: { x: 251, y: 1100 },
      labelLines: ["116", "NROTC"],
      labelSize: 11,
    },
    {
      id: "bookstore-entrance",
      name: "Columbia University Bookstore Entrance",
      kind: "entrance",
      polygon: [
        { x: 879, y: 971 }, { x: 1115, y: 971 }, { x: 1115, y: 1017 },
        { x: 1092, y: 1023 }, { x: 1081, y: 1045 }, { x: 889, y: 1019 },
      ],
      label: { x: 995, y: 1000 },
      labelLines: ["Columbia University", "Bookstore Entrance"],
      labelSize: 15,
    },
  ],
  walls: [
    { id: "green-room-wall", points: [{ x: 5, y: 341 }, { x: 160, y: 341 }, { x: 160, y: 451 }, { x: 5, y: 451 }, { x: 5, y: 341 }], weight: "outer" },
    { id: "west-service-wall", points: [{ x: 174, y: 451 }, { x: 174, y: 870 }, { x: 7, y: 870 }], weight: "outer" },
    { id: "north-auditorium-wall", points: [{ x: 278, y: 389 }, { x: 1164, y: 389 }], weight: "outer" },
    { id: "east-auditorium-wall", points: [{ x: 1164, y: 389 }, { x: 1164, y: 810 }], weight: "outer" },
    { id: "auditorium-west-wall", points: [{ x: 278, y: 390 }, { x: 278, y: 530 }, { x: 445, y: 530 }, { x: 445, y: 806 }, { x: 278, y: 806 }, { x: 278, y: 852 }], weight: "outer" },
    { id: "auditorium-south-wall", points: [{ x: 278, y: 852 }, { x: 465, y: 852 }, { x: 465, y: 915 }, { x: 650, y: 915 }, { x: 650, y: 852 }, { x: 877, y: 852 }, { x: 877, y: 920 }, { x: 1114, y: 920 }], weight: "outer" },
    { id: "lobby-divider", points: [{ x: 1055, y: 548 }, { x: 1055, y: 851 }], weight: "inner" },
    { id: "coat-check-divider", points: [{ x: 1041, y: 812 }, { x: 1115, y: 812 }, { x: 1115, y: 917 }], weight: "inner" },
    { id: "b60-walls", points: [{ x: 7, y: 876 }, { x: 175, y: 876 }, { x: 175, y: 999 }, { x: 216, y: 999 }, { x: 216, y: 1148 }, { x: 7, y: 1148 }, { x: 7, y: 876 }], weight: "outer" },
    { id: "core-west", points: [{ x: 211, y: 386 }, { x: 211, y: 838 }, { x: 278, y: 838 }], weight: "inner" },
    { id: "core-east", points: [{ x: 278, y: 386 }, { x: 278, y: 838 }], weight: "inner" },
    { id: "entrance-south", points: [{ x: 218, y: 1040 }, { x: 285, y: 1040 }, { x: 285, y: 1148 }], weight: "inner" },
  ],
  features: [
    { id: "north-stairs", kind: "stairs", x: 215, y: 390, width: 57, height: 95 },
    { id: "freight-elevator-a", kind: "freight-elevator", x: 218, y: 496, width: 48, height: 42 },
    { id: "freight-elevator-b", kind: "freight-elevator", x: 218, y: 546, width: 48, height: 42 },
    { id: "south-stairs", kind: "stairs", x: 215, y: 728, width: 57, height: 89 },
    { id: "green-room-restrooms", kind: "restrooms", x: 141, y: 390, width: 42, height: 35, label: "Green Room gender-neutral restroom", restroomSymbols: ["men", "women"] },
    { id: "west-elevator", kind: "elevator", x: 216, y: 871, width: 54, height: 49, label: "West passenger elevator" },
    { id: "west-restrooms", kind: "restrooms", x: 286, y: 855, width: 181, height: 63, label: "West women's accessible restroom", restroomSymbols: ["women", "accessible"] },
    { id: "east-restrooms", kind: "restrooms", x: 651, y: 855, width: 181, height: 63, label: "East men's accessible restroom", restroomSymbols: ["men", "accessible"] },
    { id: "east-elevator-a", kind: "elevator", x: 876, y: 871, width: 54, height: 49, label: "East passenger elevator" },
    { id: "east-elevator-b", kind: "elevator", x: 933, y: 871, width: 54, height: 49, label: "East passenger elevator" },
    { id: "center-stairs", kind: "stairs", x: 295, y: 783, width: 70, height: 50 },
    { id: "south-entry-stairs", kind: "stairs", x: 405, y: 919, width: 62, height: 76 },
    { id: "bookstore-stairs", kind: "stairs", x: 948, y: 1016, width: 161, height: 73 },
    { id: "bookstore-elevator", kind: "elevator", x: 1128, y: 970, width: 38, height: 48, label: "Bookstore entrance elevator" },
  ],
};

const roomRect = (
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  kind: FloorPlanRoom["kind"] = "room",
  labelSize = 18,
): FloorPlanRoom => ({
  id,
  name,
  kind,
  polygon: [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: y + height },
    { x, y: y + height },
  ],
  label: { x: x + width / 2, y: y + height / 2 },
  labelSize,
});

const roomPoly = (
  id: string,
  name: string,
  polygon: readonly PlanPoint[],
  label: PlanPoint,
  labelSize = 18,
  kind: FloorPlanRoom["kind"] = "room",
  labelLines?: readonly string[],
): FloorPlanRoom => ({ id, name, kind, polygon, label, labelSize, labelLines });

const wallLine = (
  id: string,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  weight: FloorPlanWall["weight"] = "inner",
): FloorPlanWall => ({ id, points: [{ x: x1, y: y1 }, { x: x2, y: y2 }], weight });

// These plans are traced from the supplied Lerner floor diagrams. Coordinates
// use the diagrams' map area and deliberately leave their printed sidebars out.
const lernerSecondFloor: NativeFloorPlan = {
  viewBox: { x: 50, y: 70, width: 1190, height: 1220 },
  outline: [
    { x: 64, y: 430 }, { x: 64, y: 394 }, { x: 132, y: 394 }, { x: 132, y: 365 },
    { x: 339, y: 365 }, { x: 339, y: 422 }, { x: 882, y: 422 }, { x: 882, y: 84 },
    { x: 1230, y: 84 }, { x: 1230, y: 1268 }, { x: 64, y: 1268 },
  ],
  rooms: [
    roomRect("second-cafe-east", "Café East", 67, 467, 208, 332, "lobby", 23),
    roomRect("second-variety-coffee", "Variety Coffee", 191, 782, 83, 119, "room", 14),
    roomRect("second-atm", "ATM / Banking", 67, 466, 81, 90, "entrance", 12),
    roomRect("second-tic", "TIC", 190, 940, 84, 65, "room", 20),
    roomRect("second-computer-lab", "Computer Lab", 340, 925, 176, 98, "room", 17),
    roomRect("second-lerner-central", "Lerner Central", 516, 925, 360, 98, "lobby", 18),
    roomRect("second-wkcr", "WKCR", 896, 88, 327, 332, "auditorium", 25),
    roomRect("second-cinema", "Roone Arledge Cinema", 886, 522, 184, 403, "auditorium", 16),
    roomRect("second-broadway-room", "Broadway Room", 1075, 500, 145, 424, "room", 16),
    roomRect("second-piano-lounge", "Piano Lounge", 994, 1114, 226, 150, "lobby", 17),
    roomRect("second-welcome-desk", "Welcome Desk", 100, 1080, 161, 89, "entrance", 15),
    roomPoly("second-atrium", "Central Atrium", [
      { x: 280, y: 432 }, { x: 875, y: 432 }, { x: 875, y: 919 }, { x: 280, y: 919 },
    ], { x: 578, y: 674 }, 20, "service"),
  ],
  walls: [
    wallLine("second-west-edge-a", 64, 430, 64, 1027, "outer"),
    wallLine("second-west-cafe-edge", 278, 464, 278, 902, "outer"),
    wallLine("second-west-entry-edge", 338, 922, 338, 1170, "outer"),
    wallLine("second-upper-wing-edge", 882, 84, 882, 422, "outer"),
    wallLine("second-east-edge", 1230, 84, 1230, 1268, "outer"),
    wallLine("second-north-edge", 882, 84, 1230, 84, "outer"),
    wallLine("second-cinema-divider", 1074, 500, 1074, 924, "inner"),
    wallLine("second-atrium-north", 280, 432, 875, 432, "outer"),
    wallLine("second-atrium-west", 280, 432, 280, 919, "outer"),
    wallLine("second-atrium-south", 280, 919, 875, 919, "outer"),
    wallLine("second-lower-west", 338, 1024, 884, 1024, "inner"),
    wallLine("second-lower-center", 516, 925, 516, 1024),
    wallLine("second-lower-east", 876, 925, 876, 1024),
  ],
  features: [
    { id: "second-west-restrooms-women", kind: "restrooms", x: 188, y: 468, width: 88, height: 56, label: "Women's restroom", restroomSymbols: ["women", "accessible"] },
    { id: "second-west-restrooms-men", kind: "restrooms", x: 188, y: 529, width: 88, height: 56, label: "Men's restroom", restroomSymbols: ["men", "accessible"] },
    { id: "second-east-stairs", kind: "stairs", x: 1170, y: 205, width: 47, height: 113 },
    { id: "second-west-stairs", kind: "stairs", x: 287, y: 831, width: 48, height: 82 },
    { id: "second-south-stairs-a", kind: "stairs", x: 339, y: 1110, width: 163, height: 36 },
    { id: "second-south-stairs-b", kind: "stairs", x: 339, y: 1171, width: 163, height: 36 },
    { id: "second-west-freight-a", kind: "freight-elevator", x: 279, y: 589, width: 52, height: 47 },
    { id: "second-west-freight-b", kind: "freight-elevator", x: 279, y: 642, width: 52, height: 47 },
    { id: "second-east-freight-elevator", kind: "freight-elevator", x: 1170, y: 158, width: 47, height: 48 },
    { id: "second-southwest-elevator", kind: "elevator", x: 277, y: 962, width: 55, height: 57, label: "Southwest passenger elevator" },
    { id: "second-southeast-elevator-a", kind: "elevator", x: 933, y: 952, width: 58, height: 65, label: "Southeast passenger elevator" },
    { id: "second-southeast-elevator-b", kind: "elevator", x: 991, y: 952, width: 58, height: 65, label: "Southeast passenger elevator" },
    { id: "second-southeast-stairs", kind: "stairs", x: 1058, y: 951, width: 84, height: 74 },
    { id: "second-computer-station-a", kind: "computer-station", x: 1050, y: 1031, width: 47, height: 39, label: "Computer station" },
    { id: "second-computer-station-b", kind: "computer-station", x: 1099, y: 1031, width: 47, height: 39, label: "Computer station" },
  ],
};

const lernerThirdFloor: NativeFloorPlan = {
  viewBox: { x: 50, y: 70, width: 1190, height: 1220 },
  outline: [
    { x: 64, y: 432 }, { x: 337, y: 432 }, { x: 337, y: 518 },
    { x: 820, y: 518 }, { x: 820, y: 486 }, { x: 890, y: 486 },
    { x: 890, y: 84 }, { x: 1230, y: 84 }, { x: 1230, y: 1264 },
    { x: 64, y: 1264 },
  ],
  rooms: [
    roomRect("third-ferris-booth", "Ferris Booth Dining", 66, 435, 181, 829, "lobby", 23),
    roomRect("third-room-306", "306 · Double Discovery Center", 897, 145, 270, 280, "auditorium", 17),
    roomRect("third-cinema", "Roone Arledge Cinema", 894, 518, 281, 411, "auditorium", 16),
    roomRect("third-301", "301 · Business Services", 995, 1119, 118, 80, "room", 12),
    roomRect("third-302", "302 · Conference", 1114, 1140, 106, 83, "room", 12),
    roomRect("third-312", "312 · Conference", 995, 1199, 118, 63, "room", 12),
    roomPoly("third-atrium", "Central Atrium", [
      { x: 337, y: 518 }, { x: 885, y: 518 }, { x: 885, y: 929 }, { x: 337, y: 929 },
    ], { x: 610, y: 720 }, 20, "service"),
    roomRect("third-west-lounge", "West Lounge", 235, 1105, 48, 155, "lobby", 12),
    roomRect("third-east-lounge", "East Lounge", 945, 1105, 48, 85, "lobby", 12),
  ],
  walls: [
    wallLine("third-west-edge", 64, 432, 64, 1264, "outer"),
    wallLine("third-west-inner", 248, 435, 248, 1000, "inner"),
    wallLine("third-upper-edge", 895, 84, 1230, 84, "outer"),
    wallLine("third-upper-west", 895, 84, 895, 420, "outer"),
    wallLine("third-east-edge", 1230, 84, 1230, 1264, "outer"),
    wallLine("third-cinema-west", 894, 518, 894, 929, "outer"),
    wallLine("third-cinema-east", 1178, 518, 1178, 929, "inner"),
    wallLine("third-atrium-top", 337, 518, 820, 518, "outer"),
    wallLine("third-atrium-left", 337, 518, 337, 929, "outer"),
    wallLine("third-atrium-bottom", 337, 929, 885, 929, "outer"),
    wallLine("third-east-rooms", 995, 1114, 995, 1263),
    wallLine("third-east-rooms-cross", 995, 1198, 1230, 1198),
    wallLine("third-south-lobby", 488, 1114, 1230, 1114, "inner"),
  ],
  features: [
    { id: "third-west-restrooms", kind: "restrooms", x: 367, y: 929, width: 118, height: 66, label: "Women's restroom", restroomSymbols: ["women"] },
    { id: "third-east-restrooms", kind: "restrooms", x: 744, y: 929, width: 140, height: 66, label: "Men's restroom", restroomSymbols: ["men"] },
    { id: "third-east-stairs", kind: "stairs", x: 1168, y: 177, width: 48, height: 130 },
    { id: "third-west-stairs", kind: "stairs", x: 270, y: 828, width: 66, height: 91 },
    { id: "third-east-freight", kind: "freight-elevator", x: 1168, y: 155, width: 48, height: 42 },
    { id: "third-west-freight-a", kind: "freight-elevator", x: 277, y: 588, width: 48, height: 44 },
    { id: "third-west-freight-b", kind: "freight-elevator", x: 277, y: 634, width: 48, height: 44 },
    { id: "third-southwest-elevator", kind: "elevator", x: 278, y: 979, width: 56, height: 47, label: "Southwest passenger elevator" },
    { id: "third-southeast-elevator-a", kind: "elevator", x: 936, y: 979, width: 46, height: 47, label: "Southeast passenger elevator" },
    { id: "third-southeast-elevator-b", kind: "elevator", x: 986, y: 979, width: 46, height: 47, label: "Southeast passenger elevator" },
    { id: "third-southeast-stairs", kind: "stairs", x: 1038, y: 977, width: 105, height: 51 },
  ],
};

const lernerFourthFloor: NativeFloorPlan = {
  viewBox: { x: 50, y: 70, width: 1190, height: 1220 },
  outline: [
    { x: 64, y: 431 }, { x: 886, y: 431 }, { x: 886, y: 84 }, { x: 1230, y: 84 },
    { x: 1230, y: 1268 }, { x: 64, y: 1268 },
  ],
  rooms: [
    roomRect("fourth-478", "478", 67, 432, 206, 111, "auditorium", 24),
    roomRect("fourth-477", "477", 67, 554, 166, 158, "room", 24),
    roomRect("fourth-476a", "476A", 337, 543, 95, 141, "room", 18),
    roomRect("fourth-476b", "476B", 337, 691, 95, 131, "room", 18),
    roomRect("fourth-474", "474", 337, 829, 95, 93, "room", 18),
    roomRect("fourth-ferris-booth", "Ferris Booth Commons", 67, 717, 166, 303, "lobby", 17),
    roomRect("fourth-405", "405", 983, 219, 158, 123, "room", 23),
    roomRect("fourth-403", "403 · CSA", 1055, 578, 117, 133, "room", 16),
    roomRect("fourth-reception", "Reception Desk", 1070, 726, 108, 99, "entrance", 13),
    roomRect("fourth-403ih", "403I & H", 990, 830, 120, 95, "room", 16),
    roomRect("fourth-401", "401", 992, 1118, 117, 109, "room", 22),
    roomRect("fourth-402", "402", 1113, 1118, 108, 109, "room", 22),
    roomPoly("fourth-atrium", "Central Atrium", [
      { x: 279, y: 432 }, { x: 884, y: 432 }, { x: 884, y: 927 },
      { x: 432, y: 927 }, { x: 432, y: 542 }, { x: 337, y: 542 },
      { x: 337, y: 475 }, { x: 279, y: 475 },
    ], { x: 650, y: 676 }, 20, "service"),
    roomRect("fourth-west-lounge", "West Lounge", 233, 1022, 105, 170, "lobby", 15),
    roomRect("fourth-east-lounge", "East Lounge", 893, 1024, 97, 162, "lobby", 15),
  ],
  walls: [
    wallLine("fourth-west-edge", 64, 431, 64, 1180, "outer"),
    wallLine("fourth-west-room-column", 273, 432, 273, 1018, "inner"),
    wallLine("fourth-west-office-column", 337, 543, 337, 922, "outer"),
    wallLine("fourth-west-office-divider-a", 337, 685, 432, 685),
    wallLine("fourth-west-office-divider-b", 337, 823, 432, 823),
    wallLine("fourth-east-edge", 1230, 84, 1230, 1268, "outer"),
    wallLine("fourth-north-east", 886, 84, 1230, 84, "outer"),
    wallLine("fourth-east-office-divider-a", 990, 830, 1110, 830),
    wallLine("fourth-east-office-divider-b", 992, 1118, 992, 1268),
    wallLine("fourth-east-office-divider-c", 1110, 1118, 1110, 1268),
    wallLine("fourth-atrium-north", 279, 432, 884, 432, "outer"),
    wallLine("fourth-atrium-left", 432, 542, 432, 927, "outer"),
    wallLine("fourth-atrium-bottom", 432, 927, 884, 927, "outer"),
    wallLine("fourth-lobby-cross", 432, 1022, 884, 1022, "inner"),
  ],
  features: [
    { id: "fourth-west-restrooms", kind: "restrooms", x: 365, y: 929, width: 120, height: 67, label: "Women's restroom", restroomSymbols: ["women"] },
    { id: "fourth-east-restrooms", kind: "restrooms", x: 744, y: 929, width: 140, height: 67, label: "Men's restroom", restroomSymbols: ["men"] },
    { id: "fourth-west-freight-a", kind: "freight-elevator", x: 278, y: 585, width: 48, height: 45 },
    { id: "fourth-west-freight-b", kind: "freight-elevator", x: 278, y: 632, width: 48, height: 45 },
    { id: "fourth-east-stairs", kind: "stairs", x: 1168, y: 176, width: 48, height: 130 },
    { id: "fourth-east-freight", kind: "freight-elevator", x: 1168, y: 154, width: 48, height: 42 },
    { id: "fourth-southwest-elevator", kind: "elevator", x: 278, y: 979, width: 56, height: 47, label: "Southwest passenger elevator" },
    { id: "fourth-southeast-elevator-a", kind: "elevator", x: 936, y: 979, width: 46, height: 47, label: "Southeast passenger elevator" },
    { id: "fourth-southeast-elevator-b", kind: "elevator", x: 986, y: 979, width: 46, height: 47, label: "Southeast passenger elevator" },
    { id: "fourth-southeast-stairs", kind: "stairs", x: 1038, y: 977, width: 105, height: 51 },
  ],
};

const lernerFifthFloor: NativeFloorPlan = {
  viewBox: { x: 50, y: 70, width: 1190, height: 1220 },
  outline: [
    { x: 64, y: 430 }, { x: 276, y: 430 }, { x: 276, y: 472 },
    { x: 338, y: 472 }, { x: 338, y: 542 }, { x: 884, y: 542 },
    { x: 884, y: 84 }, { x: 1230, y: 84 }, { x: 1230, y: 1268 },
    { x: 64, y: 1268 },
  ],
  rooms: [
    roomRect("fifth-573", "573", 68, 550, 130, 91, "room", 23),
    roomRect("fifth-572", "572", 68, 644, 130, 80, "room", 23),
    roomRect("fifth-570", "570", 68, 728, 165, 83, "room", 23),
    roomRect("fifth-569", "569", 68, 815, 165, 85, "room", 23),
    roomRect("fifth-568", "568", 68, 904, 165, 80, "room", 23),
    roomRect("fifth-satow", "Satow Room", 68, 988, 165, 273, "room", 17),
    roomRect("fifth-food-pantry", "Food Pantry", 206, 432, 67, 60, "entrance", 11),
    roomRect("fifth-theatre-dressing-a", "Dressing Room A", 501, 551, 113, 61, "room", 12),
    roomRect("fifth-theatre-dressing-b", "Dressing Room B", 501, 614, 113, 61, "room", 12),
    roomRect("fifth-black-box", "Black Box Theatre", 336, 724, 258, 230, "auditorium", 20),
    roomRect("fifth-555", "555", 597, 725, 286, 229, "room", 23),
    roomRect("fifth-511", "511 · CU Records", 933, 296, 207, 157, "room", 17),
    roomRect("fifth-reception", "Reception Desk", 923, 571, 166, 70, "entrance", 13),
    roomRect("fifth-510", "510", 991, 695, 111, 84, "room", 21),
    roomRect("fifth-505", "505 · OMA", 1075, 850, 102, 69, "room", 14),
    roomRect("fifth-515", "515 · Residential Life", 900, 95, 280, 203, "room", 17),
    roomRect("fifth-501-503", "501–503 · Counseling", 890, 1110, 330, 153, "room", 17),
    roomRect("fifth-sky-lounge", "Sky Lounge", 695, 1131, 90, 51, "lobby", 12),
    roomPoly("fifth-service", "", [
      { x: 624, y: 548 }, { x: 883, y: 548 }, { x: 883, y: 674 }, { x: 624, y: 674 },
    ], { x: 754, y: 611 }, 20, "service"),
  ],
  walls: [
    wallLine("fifth-west-edge", 64, 430, 64, 1268, "outer"),
    wallLine("fifth-west-room-dividers", 68, 641, 198, 641),
    wallLine("fifth-west-room-dividers-b", 68, 724, 198, 724),
    wallLine("fifth-west-room-dividers-c", 68, 812, 233, 812),
    wallLine("fifth-west-room-dividers-d", 68, 902, 233, 902),
    wallLine("fifth-west-room-dividers-e", 68, 985, 233, 985),
    wallLine("fifth-east-edge", 1230, 84, 1230, 1268, "outer"),
    wallLine("fifth-north-edge", 884, 84, 1230, 84, "outer"),
    wallLine("fifth-east-office-west", 900, 95, 900, 1268, "outer"),
    wallLine("fifth-east-office-east", 1180, 95, 1180, 1268, "inner"),
    wallLine("fifth-east-office-div-a", 900, 298, 1180, 298),
    wallLine("fifth-east-office-div-b", 900, 453, 1180, 453),
    wallLine("fifth-east-office-div-c", 900, 643, 1180, 643),
    wallLine("fifth-east-office-div-d", 900, 790, 1180, 790),
    wallLine("fifth-service-north", 338, 542, 883, 542, "outer"),
    wallLine("fifth-service-east", 883, 542, 883, 674, "outer"),
    wallLine("fifth-blackbox-west", 336, 724, 336, 954, "outer"),
    wallLine("fifth-blackbox-east", 594, 724, 594, 954, "outer"),
    wallLine("fifth-theatre-dress", 501, 612, 614, 612),
  ],
  features: [
    { id: "fifth-restrooms-women", kind: "restrooms", x: 340, y: 548, width: 136, height: 57, label: "Women's restroom", restroomSymbols: ["women"] },
    { id: "fifth-restrooms-men", kind: "restrooms", x: 340, y: 610, width: 136, height: 64, label: "Men's restroom", restroomSymbols: ["men"] },
    { id: "fifth-dressing-restroom", kind: "restrooms", x: 504, y: 612, width: 39, height: 59, label: "Accessible gender-neutral dressing room restroom", restroomSymbols: ["accessible"] },
    { id: "fifth-west-freight-a", kind: "freight-elevator", x: 278, y: 588, width: 48, height: 45 },
    { id: "fifth-west-freight-b", kind: "freight-elevator", x: 278, y: 634, width: 48, height: 40 },
    { id: "fifth-southwest-elevator", kind: "elevator", x: 278, y: 979, width: 56, height: 47, label: "Southwest passenger elevator" },
    { id: "fifth-southeast-elevator-a", kind: "elevator", x: 936, y: 979, width: 46, height: 47, label: "Southeast passenger elevator" },
    { id: "fifth-southeast-elevator-b", kind: "elevator", x: 986, y: 979, width: 46, height: 47, label: "Southeast passenger elevator" },
    { id: "fifth-southeast-stairs", kind: "stairs", x: 1038, y: 977, width: 105, height: 51 },
    { id: "fifth-computer-station-a", kind: "computer-station", x: 1068, y: 1028, width: 36, height: 29, label: "Computer station" },
    { id: "fifth-computer-station-b", kind: "computer-station", x: 1107, y: 1028, width: 36, height: 29, label: "Computer station" },
  ],
};

const upperFloorOutline: readonly PlanPoint[] = [
  { x: 678, y: 75 }, { x: 1227, y: 75 }, { x: 1227, y: 1225 },
  { x: 678, y: 1225 },
];

const lernerSixthFloor: NativeFloorPlan = {
  viewBox: { x: 650, y: 65, width: 600, height: 1190 },
  outline: upperFloorOutline,
  rooms: [
    roomRect("sixth-601", "601 · Student & Family Support", 1005, 904, 205, 308, "room", 15),
    roomRect("sixth-609", "609 · College HR / Finance", 686, 1035, 145, 174, "room", 14),
    roomRect("sixth-618", "618 · Financial Aid", 787, 286, 285, 476, "auditorium", 20),
    roomRect("sixth-east-offices", "Student Affairs Offices", 1060, 80, 157, 818, "room", 15),
    roomRect("sixth-upper-corridor", "Restroom & Stair Core", 752, 85, 293, 192, "lobby", 15),
    roomRect("sixth-south-offices", "College Offices", 836, 905, 163, 307, "room", 15),
    roomRect("sixth-central-corridor", "Central Corridor", 686, 764, 378, 139, "lobby", 14),
  ],
  walls: [
    wallLine("sixth-east-wall", 1227, 75, 1227, 1225, "outer"),
    wallLine("sixth-west-wall", 678, 75, 678, 1225, "outer"),
    wallLine("sixth-north-wall", 678, 75, 1227, 75, "outer"),
    wallLine("sixth-south-wall", 678, 1225, 1227, 1225, "outer"),
    wallLine("sixth-east-office-seam", 1050, 76, 1050, 898, "inner"),
    wallLine("sixth-middle-east", 1060, 286, 1060, 762),
    wallLine("sixth-middle-west", 787, 286, 787, 762),
    wallLine("sixth-middle-top", 787, 286, 1060, 286),
    wallLine("sixth-middle-bottom", 787, 762, 1060, 762),
    wallLine("sixth-core-top", 750, 763, 1100, 763, "outer"),
    wallLine("sixth-core-bottom", 750, 900, 1100, 900, "outer"),
    wallLine("sixth-south-div-a", 836, 904, 836, 1225),
    wallLine("sixth-south-div-b", 1000, 904, 1000, 1225),
    wallLine("sixth-office-lines-a", 1070, 320, 1200, 320),
    wallLine("sixth-office-lines-b", 1070, 460, 1200, 460),
    wallLine("sixth-office-lines-c", 1070, 600, 1200, 600),
  ],
  features: [
    { id: "sixth-north-womens-restroom", kind: "restrooms", x: 787, y: 168, width: 112, height: 85, label: "Women's restroom", restroomSymbols: ["women"] },
    { id: "sixth-north-mens-restroom", kind: "restrooms", x: 900, y: 168, width: 108, height: 85, label: "Men's restroom", restroomSymbols: ["men"] },
    { id: "sixth-south-elevator-west", kind: "elevator", x: 755, y: 770, width: 80, height: 72, label: "West passenger elevator" },
    { id: "sixth-south-elevator-east", kind: "elevator", x: 840, y: 770, width: 80, height: 72, label: "East passenger elevator" },
    { id: "sixth-south-stairs", kind: "stairs", x: 958, y: 770, width: 130, height: 72 },
  ],
};

const lernerSeventhFloor: NativeFloorPlan = {
  viewBox: { x: 650, y: 65, width: 600, height: 1220 },
  outline: [
    { x: 678, y: 75 }, { x: 1227, y: 75 }, { x: 1227, y: 1265 },
    { x: 678, y: 1265 },
  ],
  rooms: [
    roomRect("seventh-700", "700 · SVRRC", 685, 1000, 235, 255, "room", 16),
    roomRect("seventh-704", "704 · University Event Management", 790, 304, 428, 437, "auditorium", 18),
    roomRect("seventh-710", "710", 1092, 278, 125, 75, "room", 20),
    roomRect("seventh-701", "701 · University Chaplain", 927, 1000, 163, 255, "room", 15),
    roomRect("seventh-east-offices", "Administrative Offices", 1092, 367, 125, 620, "room", 14),
    roomRect("seventh-corridor", "Central Corridor", 685, 744, 535, 242, "lobby", 17),
    roomRect("seventh-west-core", "West Corridor", 685, 261, 102, 739, "lobby", 13),
    roomRect("seventh-north-core", "Stair & Lift Lobby", 751, 78, 280, 193, "lobby", 16),
  ],
  walls: [
    wallLine("seventh-north", 678, 75, 1227, 75, "outer"),
    wallLine("seventh-west", 678, 75, 678, 1265, "outer"),
    wallLine("seventh-east", 1227, 75, 1227, 1265, "outer"),
    wallLine("seventh-south", 678, 1265, 1227, 1265, "outer"),
    wallLine("seventh-west-core-seam", 788, 275, 788, 1000, "inner"),
    wallLine("seventh-main-office-left", 790, 304, 790, 741, "outer"),
    wallLine("seventh-east-office-seam", 1090, 275, 1090, 987, "inner"),
    wallLine("seventh-main-office-bottom", 790, 741, 1227, 741, "outer"),
    wallLine("seventh-corridor-top", 685, 988, 1227, 988, "inner"),
    wallLine("seventh-bottom-split-a", 927, 1000, 927, 1265),
    wallLine("seventh-bottom-split-b", 1090, 1000, 1090, 1265),
    wallLine("seventh-east-room-a", 1090, 370, 1227, 370),
    wallLine("seventh-east-room-b", 1090, 482, 1227, 482),
    wallLine("seventh-east-room-c", 1090, 598, 1227, 598),
    wallLine("seventh-east-room-d", 1090, 720, 1227, 720),
  ],
  features: [
    { id: "seventh-north-restrooms-men", kind: "restrooms", x: 785, y: 172, width: 106, height: 82, label: "Men's restroom", restroomSymbols: ["men"] },
    { id: "seventh-north-restrooms-women", kind: "restrooms", x: 900, y: 172, width: 106, height: 82, label: "Women's restroom", restroomSymbols: ["women"] },
    { id: "seventh-south-elevator-west", kind: "elevator", x: 754, y: 778, width: 82, height: 68, label: "West passenger elevator" },
    { id: "seventh-south-elevator-east", kind: "elevator", x: 841, y: 778, width: 82, height: 68, label: "East passenger elevator" },
    { id: "seventh-core-stairs", kind: "stairs", x: 954, y: 778, width: 128, height: 68 },
  ],
};

const lernerEighthFloor: NativeFloorPlan = {
  viewBox: { x: 650, y: 65, width: 600, height: 1220 },
  outline: [
    { x: 678, y: 75 }, { x: 1227, y: 75 }, { x: 1227, y: 1265 },
    { x: 678, y: 1265 },
  ],
  rooms: [
    roomRect("eighth-health-services", "Columbia Health · Counseling & Psychological Services", 782, 295, 311, 285, "auditorium", 17),
    roomRect("eighth-east-offices", "Counseling Offices", 1140, 210, 77, 918, "room", 12),
    roomRect("eighth-west-offices", "Health Services Offices", 784, 622, 310, 122, "room", 15),
    roomRect("eighth-south-offices", "Counseling Offices", 734, 978, 360, 105, "room", 15),
    roomRect("eighth-reception", "Reception", 910, 922, 175, 65, "entrance", 18),
    roomRect("eighth-south-wing", "Health Services Offices", 682, 1135, 535, 125, "room", 14),
    roomRect("eighth-north-core", "Stair & Lift Lobby", 750, 80, 275, 192, "lobby", 15),
  ],
  walls: [
    wallLine("eighth-north", 678, 75, 1227, 75, "outer"),
    wallLine("eighth-west", 678, 75, 678, 1265, "outer"),
    wallLine("eighth-east", 1227, 75, 1227, 1265, "outer"),
    wallLine("eighth-south", 678, 1265, 1227, 1265, "outer"),
    wallLine("eighth-east-corridor", 1140, 210, 1140, 1130, "inner"),
    wallLine("eighth-main-left", 782, 294, 782, 586, "outer"),
    wallLine("eighth-main-right", 1094, 294, 1094, 586, "outer"),
    wallLine("eighth-main-bottom", 782, 586, 1094, 586, "outer"),
    wallLine("eighth-mid-hall", 732, 746, 1094, 746, "inner"),
    wallLine("eighth-reception-top", 908, 920, 1094, 920, "outer"),
    wallLine("eighth-reception-bottom", 908, 987, 1094, 987, "outer"),
    wallLine("eighth-south-hall", 732, 1082, 1094, 1082, "inner"),
    wallLine("eighth-office-div-a", 860, 622, 860, 746),
    wallLine("eighth-office-div-b", 910, 978, 910, 1082),
  ],
  features: [
    { id: "eighth-north-restrooms-men", kind: "restrooms", x: 784, y: 170, width: 108, height: 84, label: "Men's restroom", restroomSymbols: ["men"] },
    { id: "eighth-north-restrooms-women", kind: "restrooms", x: 900, y: 170, width: 106, height: 84, label: "Women's restroom", restroomSymbols: ["women"] },
    { id: "eighth-south-elevator-west", kind: "elevator", x: 755, y: 778, width: 82, height: 68, label: "West passenger elevator" },
    { id: "eighth-south-elevator-east", kind: "elevator", x: 841, y: 778, width: 82, height: 68, label: "East passenger elevator" },
    { id: "eighth-center-stairs", kind: "stairs", x: 955, y: 778, width: 128, height: 68 },
  ],
};

const lernerFloorPlans: Record<number, FloorPlanDefinition> = {
  1: {
    buildingId: "lerner-hall",
    buildingName: "Lerner Hall",
    floor: 1,
    referenceAsset: "/maps/Lerner/floor1.jpg",
    nativeMap: lernerFirstFloor,
    pins: [
      { id: "lerner-1-restroom-green-room", regionId: "green-room-restrooms", resourceKind: "Bathroom", resourceName: "Lerner 1 gender-neutral bathroom", locationLabel: "Green Room · Gender-neutral", point: { x: 154, y: 400 }, size: 12 },
      { id: "lerner-1-restroom-west", regionId: "west-restrooms", resourceKind: "Bathroom", resourceName: "Lerner 1 women's bathroom", locationLabel: "West · Women's", point: { x: 358, y: 881 } },
      { id: "lerner-1-restroom-east", regionId: "east-restrooms", resourceKind: "Bathroom", resourceName: "Lerner 1 men's bathroom", locationLabel: "East · Men's", point: { x: 739, y: 888 } },
    ],
  },
  2: {
    buildingId: "lerner-hall", buildingName: "Lerner Hall", floor: 2,
    referenceAsset: "/maps/Lerner/floor2.jpeg", nativeMap: lernerSecondFloor,
    pins: [
      { id: "lerner-2-printer-room-261", regionId: "second-computer-lab", resourceKind: "Printer", resourceName: "Lerner 2 Room 261 printer", locationLabel: "Room 261 · Computer Lab", point: { x: 426, y: 971 } },
      { id: "lerner-2-printer-floor", regionId: "second-computer-station-a", resourceKind: "Printer", resourceName: "Lerner 2 printer", locationLabel: "2nd floor · PawPrint", point: { x: 1092, y: 1043 }, size: 14 },
      { id: "lerner-2-restroom-west-women", regionId: "second-west-restrooms-women", resourceKind: "Bathroom", resourceName: "Lerner 2 women's bathroom", locationLabel: "West · Women's", point: { x: 227, y: 490 } },
      { id: "lerner-2-restroom-west-men", regionId: "second-west-restrooms-men", resourceKind: "Bathroom", resourceName: "Lerner 2 men's bathroom", locationLabel: "West · Men's", point: { x: 227, y: 559 } },
    ],
  },
  3: {
    buildingId: "lerner-hall", buildingName: "Lerner Hall", floor: 3,
    referenceAsset: "/maps/Lerner/floor3.jpg", nativeMap: lernerThirdFloor,
    pins: [
      { id: "lerner-3-restroom-west", regionId: "third-west-restrooms", resourceKind: "Bathroom", resourceName: "Lerner 3 women's bathroom", locationLabel: "West · Women's", point: { x: 426, y: 951 } },
      { id: "lerner-3-restroom-east", regionId: "third-east-restrooms", resourceKind: "Bathroom", resourceName: "Lerner 3 men's bathroom", locationLabel: "East · Men's", point: { x: 812, y: 951 } },
    ],
  },
  4: {
    buildingId: "lerner-hall", buildingName: "Lerner Hall", floor: 4,
    referenceAsset: "/maps/Lerner/floor4.jpeg", nativeMap: lernerFourthFloor,
    pins: [
      { id: "lerner-4-restroom-west", regionId: "fourth-west-restrooms", resourceKind: "Bathroom", resourceName: "Lerner 4 women's bathroom", locationLabel: "West · Women's", point: { x: 422, y: 949 } },
      { id: "lerner-4-restroom-east", regionId: "fourth-east-restrooms", resourceKind: "Bathroom", resourceName: "Lerner 4 men's bathroom", locationLabel: "East · Men's", point: { x: 814, y: 951 } },
    ],
  },
  5: {
    buildingId: "lerner-hall", buildingName: "Lerner Hall", floor: 5,
    referenceAsset: "/maps/Lerner/floor5.jpg", nativeMap: lernerFifthFloor,
    pins: [
      { id: "lerner-5-printer", regionId: "fifth-computer-station-a", resourceKind: "Printer", resourceName: "Lerner 5 printer", locationLabel: "5th floor · PawPrint", point: { x: 1103, y: 1043 } },
      { id: "lerner-5-restroom-women", regionId: "fifth-restrooms-women", resourceKind: "Bathroom", resourceName: "Lerner 5 women's bathroom", locationLabel: "Women's restroom", point: { x: 400, y: 570 } },
      { id: "lerner-5-restroom-men", regionId: "fifth-restrooms-men", resourceKind: "Bathroom", resourceName: "Lerner 5 men's bathroom", locationLabel: "Men's restroom", point: { x: 405, y: 649 } },
      { id: "lerner-5-restroom-gender-neutral", regionId: "fifth-dressing-restroom", resourceKind: "Bathroom", resourceName: "Lerner 5 gender-neutral bathroom", locationLabel: "Dressing room · Gender-neutral", point: { x: 525, y: 649 }, size: 12 },
    ],
  },
  6: {
    buildingId: "lerner-hall", buildingName: "Lerner Hall", floor: 6,
    referenceAsset: "/maps/Lerner/floor6.jpg", nativeMap: lernerSixthFloor,
    pins: [
      { id: "lerner-6-restroom-womens", regionId: "sixth-north-womens-restroom", resourceKind: "Bathroom", resourceName: "Lerner 6 women's bathroom", locationLabel: "Women's restroom", point: { x: 842, y: 206 } },
      { id: "lerner-6-restroom-mens", regionId: "sixth-north-mens-restroom", resourceKind: "Bathroom", resourceName: "Lerner 6 men's bathroom", locationLabel: "Men's restroom", point: { x: 957, y: 206 } },
    ],
  },
  7: {
    buildingId: "lerner-hall", buildingName: "Lerner Hall", floor: 7,
    referenceAsset: "/maps/Lerner/floor7.jpg", nativeMap: lernerSeventhFloor,
    pins: [
      { id: "lerner-7-restroom-men", regionId: "seventh-north-restrooms-men", resourceKind: "Bathroom", resourceName: "Lerner 7 men's bathroom", locationLabel: "Men's restroom", point: { x: 837, y: 208 } },
      { id: "lerner-7-restroom-women", regionId: "seventh-north-restrooms-women", resourceKind: "Bathroom", resourceName: "Lerner 7 women's bathroom", locationLabel: "Women's restroom", point: { x: 951, y: 218 } },
    ],
  },
  8: {
    buildingId: "lerner-hall", buildingName: "Lerner Hall", floor: 8,
    referenceAsset: "/maps/Lerner/floor8.jpg", nativeMap: lernerEighthFloor,
    pins: [
      { id: "lerner-8-restroom-men", regionId: "eighth-north-restrooms-men", resourceKind: "Bathroom", resourceName: "Lerner 8 men's bathroom", locationLabel: "Men's restroom", point: { x: 837, y: 216 } },
      { id: "lerner-8-restroom-women", regionId: "eighth-north-restrooms-women", resourceKind: "Bathroom", resourceName: "Lerner 8 women's bathroom", locationLabel: "Women's restroom", point: { x: 955, y: 216 } },
    ],
  },
};

export const FLOOR_PLANS: Readonly<Record<string, Readonly<Record<number, FloorPlanDefinition>>>> = {
  "lerner-hall": lernerFloorPlans,
};

export function getFloorPlan(buildingId: string, floor: number): FloorPlanDefinition | undefined {
  return FLOOR_PLANS[buildingId]?.[floor];
}
