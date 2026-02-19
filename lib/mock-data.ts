import type {
  MissionState,
  Alert,
  EvidenceImage,
  SearchArea,
  CrashCandidate,
  LZCandidate,
  HelicopterState,
  Obstacle,
  WaypointProgress,
} from "./types";

// Base locations
const DRONE_BASE = { lat: 45.44, lng: -75.80, name: "MOB - Drone Base" };
const HELICOPTER_BASE = { lat: 45.3225, lng: -75.6692, name: "CYOW - Ottawa Airport" };
const INITIAL_CRASH_COORDS = { lat: 45.483, lng: -75.912 }; // Initial estimate from Mission Control
const SEARCH_AREA_CENTER = { lat: 45.485, lng: -75.908 };

export const mockAlerts: Alert[] = [
  {
    id: "a1",
    type: "candidate-found",
    severity: "warning",
    message: "CRASH SITE LOCATED - Gatineau Park 45.483N 75.912W",
    timestamp: new Date(),
    acknowledged: false,
  },
  {
    id: "a2",
    type: "review-needed",
    severity: "info",
    message: "LZ-ALPHA confirmed clear for approach",
    timestamp: new Date(Date.now() - 60000),
    acknowledged: false,
  },
  {
    id: "a3",
    type: "battery",
    severity: "info",
    message: "ORNGE-01 ETA to crash site: 4 min",
    timestamp: new Date(Date.now() - 120000),
    acknowledged: true,
  },
];

// Evidence images - coordinates in the search area (around crash site 45.483, -75.912)
// Added isCrashSite flag for realistic simulation - 2-3 crash sites, rest are no-crash
export const mockEvidenceQueue: EvidenceImage[] = [
  {
    id: "e1",
    url: "/api/placeholder/800/600",
    lat: 45.488,
    lng: -75.905,
    heading: 45,
    timestamp: new Date(),
    isCrashSite: false, // Forest clearing - no crash
  },
  {
    id: "e2",
    url: "/api/placeholder/800/600",
    lat: 45.486,
    lng: -75.910,
    heading: 90,
    timestamp: new Date(Date.now() - 30000),
    isCrashSite: false, // Rocky terrain - no crash
  },
  {
    id: "e3",
    url: "/api/placeholder/800/600",
    lat: 45.484,
    lng: -75.908,
    heading: 180,
    timestamp: new Date(Date.now() - 60000),
    isCrashSite: false, // Tree line - no crash
  },
  {
    id: "e4",
    url: "/api/placeholder/800/600",
    lat: 45.483,
    lng: -75.912, // CRASH SITE 1 - Primary wreckage
    heading: 270,
    timestamp: new Date(Date.now() - 90000),
    isCrashSite: true, // CRASH - Aircraft wreckage visible
  },
  {
    id: "e5",
    url: "/api/placeholder/800/600",
    lat: 45.481,
    lng: -75.915,
    heading: 315,
    timestamp: new Date(Date.now() - 120000),
    isCrashSite: false, // Open field - no crash
  },
  {
    id: "e6",
    url: "/api/placeholder/800/600",
    lat: 45.479,
    lng: -75.918,
    heading: 0,
    timestamp: new Date(Date.now() - 150000),
    isCrashSite: false, // River bend - no crash
  },
  {
    id: "e7",
    url: "/api/placeholder/800/600",
    lat: 45.4835,
    lng: -75.9115, // CRASH SITE 2 - Debris field
    heading: 135,
    timestamp: new Date(Date.now() - 180000),
    isCrashSite: true, // CRASH - Debris scatter pattern
  },
  {
    id: "e8",
    url: "/api/placeholder/800/600",
    lat: 45.487,
    lng: -75.902,
    heading: 225,
    timestamp: new Date(Date.now() - 210000),
    isCrashSite: false, // Dense forest - no crash
  },
  {
    id: "e9",
    url: "/api/placeholder/800/600",
    lat: 45.482,
    lng: -75.906,
    heading: 60,
    timestamp: new Date(Date.now() - 240000),
    isCrashSite: false, // Trail junction - no crash
  },
  {
    id: "e10",
    url: "/api/placeholder/800/600",
    lat: 45.4828,
    lng: -75.9125, // CRASH SITE 3 - Tail section
    heading: 120,
    timestamp: new Date(Date.now() - 270000),
    isCrashSite: true, // CRASH - Tail section visible
  },
  {
    id: "e11",
    url: "/api/placeholder/800/600",
    lat: 45.478,
    lng: -75.908,
    heading: 240,
    timestamp: new Date(Date.now() - 300000),
    isCrashSite: false, // Marsh area - no crash
  },
  {
    id: "e12",
    url: "/api/placeholder/800/600",
    lat: 45.490,
    lng: -75.910,
    heading: 300,
    timestamp: new Date(Date.now() - 330000),
    isCrashSite: false, // Hilltop clearing - no crash
  },
];

export const mockSearchAreas: SearchArea[] = [
  {
    id: "s1",
    name: "Gatineau Alpha",
    center: { lat: 45.483, lng: -75.912 },
    radius: 800,
    pattern: "grid",
    coverage: 72,
    searched: false,
  },
  {
    id: "s2",
    name: "Gatineau Bravo",
    center: { lat: 45.488, lng: -75.905 },
    radius: 600,
    pattern: "grid",
    coverage: 0,
    searched: false,
  },
];

// Crash candidates in the search area
export const mockCrashCandidates: CrashCandidate[] = [
  {
    id: "c1",
    lat: 45.483, // Same as INITIAL_CRASH_COORDS
    lng: -75.912,
    confidence: "high",
    imageUrl: "/api/placeholder/400/300",
    timestamp: new Date(),
    verified: true,
  },
];

// LZ candidates near the crash site (45.483, -75.912)
export const mockLZCandidates: LZCandidate[] = [
  {
    id: "lz1",
    name: "LZ Alpha",
    lat: 45.480, // South of crash site
    lng: -75.908, // East, clearer approach
    score: "A",
    slopeGrade: 2,
    obstaclesClear: true,
    approachHeading: 270,
    dimensions: { length: 50, width: 40 },
  },
  {
    id: "lz2",
    name: "LZ Bravo",
    lat: 45.485, // North of crash site
    lng: -75.918, // West
    score: "B",
    slopeGrade: 5,
    obstaclesClear: true,
    approachHeading: 180,
    dimensions: { length: 45, width: 35 },
  },
];

// Helicopter state - starts at FOB (CYOW) in preflight
const mockHelicopterState: HelicopterState = {
  callsign: "ORNGE-01",
  mode: "preflight",
  position: { lat: HELICOPTER_BASE.lat, lng: HELICOPTER_BASE.lng, altitude: 0, heading: 320 },
  speed: 0,
  destination: null,
  eta: null,
  fuelRemaining: 100,
};

// Drone state - starts at MOB in preflight
const mockDroneState = {
  connectionStatus: "connected" as const,
  mode: "preflight" as const,
  autonomyLevel: "auto-pattern" as const,
  health: {
    batteryPercent: 100,
    batteryTimeRemaining: 90,
    gpsQuality: 98,
    navQuality: 96,
    linkQuality: "good" as const,
    rssi: -45,
    sensors: {
      eo: "standby" as const,
      ir: "standby" as const,
      lidar: "standby" as const,
    },
  },
  position: {
    lat: DRONE_BASE.lat,
    lng: DRONE_BASE.lng,
    altitude: 0,
    heading: 0,
  },
  currentTask: {
    label: "Pre-Flight Check",
    description: "Awaiting mission briefing and launch command",
    sector: "MOB",
  },
  nextWaypoint: null,
  nextAction: "Awaiting mission parameters",
};

// Initial flight plans
const initialDroneFlightPlan = {
  aircraft: "drone" as const,
  waypoints: [
    { id: "d-wp1", name: "MOB", lat: DRONE_BASE.lat, lng: DRONE_BASE.lng, eta: 0, altitude: 0, type: "transit" as const },
    { id: "d-wp2", name: "Climb Point", lat: 45.45, lng: -75.82, eta: 120, altitude: 400, type: "transit" as const },
    { id: "d-wp3", name: "Search Entry", lat: 45.47, lng: -75.88, eta: 300, altitude: 400, type: "transit" as const },
    { id: "d-wp4", name: "Search Area", lat: INITIAL_CRASH_COORDS.lat, lng: INITIAL_CRASH_COORDS.lng, eta: 480, altitude: 400, type: "search" as const },
  ],
  searchPattern: "grid" as const,
  searchAreaId: "s1",
};

const initialHelicopterFlightPlan = {
  aircraft: "helicopter" as const,
  waypoints: [
    { id: "h-wp1", name: "CYOW", lat: HELICOPTER_BASE.lat, lng: HELICOPTER_BASE.lng, eta: 0, altitude: 0, type: "transit" as const },
    { id: "h-wp2", name: "Departure Fix", lat: 45.38, lng: -75.72, eta: 180, altitude: 1500, type: "transit" as const },
    { id: "h-wp3", name: "En Route", lat: 45.42, lng: -75.80, eta: 360, altitude: 2500, type: "transit" as const },
    { id: "h-wp4", name: "Holding Point", lat: 45.46, lng: -75.88, eta: 540, altitude: 2500, type: "transit" as const },
  ],
};

const initialMissionPlan = {
  droneFlightPlan: initialDroneFlightPlan,
  helicopterFlightPlan: initialHelicopterFlightPlan,
  searchBox: {
    center: INITIAL_CRASH_COORDS,
    radius: 800,
  },
  droneConfig: {
    minAltitude: 200,
    maxAltitude: 600,
    searchAltitude: 400,
    maxRange: 15000,
    searchPattern: "grid" as const,
    homePoint: DRONE_BASE,
  },
};

// Initial waypoint progress
const initialDroneWaypointProgress: WaypointProgress = {
  aircraft: "drone",
  currentWaypointIndex: 0,
  completedWaypoints: [],
  progress: 0,
};

const initialHelicopterWaypointProgress: WaypointProgress = {
  aircraft: "helicopter",
  currentWaypointIndex: 0,
  completedWaypoints: [],
  progress: 0,
};

// Obstacles in the search area - coordinates near crash site (45.483, -75.912)
const mockObstacles: Obstacle[] = [
  {
    id: "obs1",
    lat: 45.481, // Near LZ Alpha
    lng: -75.916,
    type: "tower",
    altitude: 150,
    radius: 100,
    detectedBy: "drone",
    timestamp: new Date(),
  },
  {
    id: "obs2",
    lat: 45.478, // Near LZ Bravo
    lng: -75.920,
    type: "wire",
    altitude: 50,
    radius: 200,
    detectedBy: "drone",
    timestamp: new Date(),
  },
];

export const mockMissionState: MissionState = {
  phase: "briefing", // Start from briefing phase
  missionTime: 0, // Mission not started
  drone: mockDroneState,
  helicopter: mockHelicopterState,
  alerts: [], // No alerts at start
  crashCandidates: [],
  lzCandidates: [],
  evidenceQueue: [],
  searchAreas: mockSearchAreas,
  crashSiteConfirmed: false,
  selectedLZ: null,
  droneBase: DRONE_BASE,
  helicopterBase: HELICOPTER_BASE,
  initialCrashCoords: INITIAL_CRASH_COORDS,
  confirmedCrashCoords: null,
  missionPlan: initialMissionPlan,
  droneReady: false,
  helicopterReady: false,
  dataLinkConfirmed: false,
  droneWaypointProgress: initialDroneWaypointProgress,
  helicopterWaypointProgress: initialHelicopterWaypointProgress,
  obstacles: [],
  markedCrashSites: [],
};
