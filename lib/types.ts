// Mission Phase Types (based on NRC scenario)
export type MissionPhase = 
  | "briefing"           // Phase A: Mission brief, pre-flight
  | "launch"             // Phase A: Drone and helicopter launch
  | "transit"            // Phase B: Both aircraft in transit to search area
  | "search"             // Phase C: Drone performing search pattern
  | "crash-located"      // Phase C: Crash site found, helicopter redirecting
  | "lz-scan"            // Phase C: Drone scanning for landing zones
  | "approach"           // Phase D: Helicopter approaching LZ
  | "landing"            // Phase D: Helicopter landing
  | "mission-complete";  // Phase D: Mission complete

// Drone Status Types
export type DroneConnectionStatus = "connected" | "degraded" | "lost-link";
export type DroneMode =
  | "preflight"
  | "takeoff"
  | "transit"
  | "search"
  | "inspect-lz"
  | "relay-orbit"
  | "loiter"
  | "rtb"
  | "hold"
  | "landed";
export type AutonomyLevel =
  | "auto-pattern"
  | "auto-reroute"
  | "manual-override-ready";
export type LinkQuality = "good" | "marginal" | "poor";
export type SensorStatus = "active" | "standby" | "fault";
export type AlertSeverity = "info" | "warning" | "critical";
export type LZScore = "A" | "B" | "C" | "D";
export type CrashConfidence = "low" | "medium" | "high";
export type ImageVerdict = "crash" | "no-crash" | "unsure";
export type SearchPattern =
  | "grid"
  | "expanding-square"
  | "parallel-track"
  | "orbit"
  | "ring-scan"
  | "corridor-sweep";

// Helicopter Status Types
export type HelicopterMode = 
  | "preflight"
  | "takeoff"
  | "transit"
  | "hold"
  | "holding"
  | "approach"
  | "landing"
  | "on-ground";

export interface HelicopterState {
  callsign: string;
  mode: HelicopterMode;
  position: { lat: number; lng: number; altitude: number; heading: number };
  speed: number; // knots
  destination: { lat: number; lng: number; name: string } | null;
  eta: number | null; // seconds
  fuelRemaining: number; // percent
}

export interface DroneHealth {
  batteryPercent: number;
  batteryTimeRemaining: number; // minutes
  gpsQuality: number; // 0-100
  navQuality: number; // 0-100
  linkQuality: LinkQuality;
  rssi: number; // dBm
  sensors: {
    eo: SensorStatus;
    ir: SensorStatus;
    lidar: SensorStatus;
  };
}

export interface DroneTask {
  label: string;
  description: string;
  sector?: string;
}

export interface DronePosition {
  lat: number;
  lng: number;
  altitude: number; // feet
  heading: number; // degrees
}

export interface Waypoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  eta: number; // seconds
  altitude?: number;
  type?: "transit" | "search" | "target" | "lz" | "rtb";
  completed?: boolean;
  active?: boolean;
}

// Obstacle detected by drone or helicopter sensors
export interface Obstacle {
  id: string;
  lat: number;
  lng: number;
  type: "wire" | "tower" | "tree" | "building" | "aircraft" | "unknown";
  altitude?: number;
  radius?: number; // danger radius in meters
  detectedBy: "drone" | "helicopter";
  timestamp: Date;
}

// Waypoint progression tracking
export interface WaypointProgress {
  aircraft: "drone" | "helicopter";
  currentWaypointIndex: number;
  completedWaypoints: string[];
  progress: number; // 0-100 between waypoints
}

// Flight plan for aircraft
export interface FlightPlan {
  aircraft: "drone" | "helicopter";
  waypoints: Waypoint[];
  searchPattern?: SearchPattern;
  searchAreaId?: string;
}

// Mission planning state
export interface MissionPlan {
  droneFlightPlan: FlightPlan;
  helicopterFlightPlan: FlightPlan;
  searchBox: {
    center: { lat: number; lng: number };
    radius: number;
  };
  droneConfig: {
    minAltitude: number;
    maxAltitude: number;
    searchAltitude: number;
    maxRange: number;
    searchPattern: SearchPattern;
    homePoint: { lat: number; lng: number };
  };
}

export interface Alert {
  id: string;
  type:
    | "collision"
    | "geofence"
    | "battery"
    | "review-needed"
    | "candidate-found"
    | "link-degraded";
  severity: AlertSeverity;
  message: string;
  timestamp: Date;
  acknowledged: boolean;
}

export interface DroneState {
  connectionStatus: DroneConnectionStatus;
  mode: DroneMode;
  autonomyLevel: AutonomyLevel;
  health: DroneHealth;
  position: DronePosition;
  currentTask: DroneTask;
  nextWaypoint: Waypoint | null;
  nextAction: string;
}

export interface CrashCandidate {
  id: string;
  lat: number;
  lng: number;
  confidence: CrashConfidence;
  imageUrl: string;
  timestamp: Date;
  verified: boolean;
}

export interface LZCandidate {
  id: string;
  name: string;
  lat: number;
  lng: number;
  score: LZScore;
  slopeGrade: number;
  obstaclesClear: boolean;
  approachHeading: number;
  dimensions: { length: number; width: number };
}

export interface EvidenceImage {
  id: string;
  url: string;
  lat: number;
  lng: number;
  heading: number;
  timestamp: Date;
  verdict?: ImageVerdict;
  notes?: string;
  isCrashSite?: boolean; // Ground truth for simulation
}

export interface SearchArea {
  id: string;
  name: string;
  center: { lat: number; lng: number };
  radius: number; // meters
  pattern: SearchPattern;
  coverage: number; // 0-100 percent
  searched: boolean;
}

export interface MissionState {
  phase: MissionPhase;
  missionTime: number; // seconds since mission start
  drone: DroneState;
  helicopter: HelicopterState;
  alerts: Alert[];
  crashCandidates: CrashCandidate[];
  lzCandidates: LZCandidate[];
  evidenceQueue: EvidenceImage[];
  searchAreas: SearchArea[];
  crashSiteConfirmed: boolean;
  selectedLZ: string | null;
  // Base locations
  droneBase: { lat: number; lng: number; name: string };
  helicopterBase: { lat: number; lng: number; name: string };
  // Initial crash coordinates (from mission control)
  initialCrashCoords: { lat: number; lng: number } | null;
  confirmedCrashCoords: { lat: number; lng: number } | null;
  // Mission planning
  missionPlan: MissionPlan | null;
  // Pre-flight checks
  droneReady: boolean;
  helicopterReady: boolean;
  dataLinkConfirmed: boolean;
  // Waypoint progression
  droneWaypointProgress: WaypointProgress;
  helicopterWaypointProgress: WaypointProgress;
  // Obstacles detected
  obstacles: Obstacle[];
  // Marked crash sites from pilot review
  markedCrashSites: Array<{ id: string; lat: number; lng: number; confirmed: boolean }>;
}

export type AppScreen = "nav" | "tasking" | "execute" | "evidence";
