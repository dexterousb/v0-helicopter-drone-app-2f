"use client";

import { useMission } from "@/lib/mission-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Battery,
  Navigation,
  Plane,
  Target,
  Clock,
  MapPin,
  ChevronDown,
  ChevronUp,
  Wifi,
  Eye,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

// ForeFlight-inspired phase labels
const PHASE_LABELS: Record<string, string> = {
  briefing: "BRIEF",
  launch: "LAUNCH",
  transit: "TRANSIT",
  search: "SEARCH",
  "crash-located": "LOCALIZED",
  "lz-scan": "LZ SCAN", 
  approach: "APPROACH",
  landing: "LANDING",
  "mission-complete": "COMPLETE",
};

// Calculate distance between two points (in nm)
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3440.065; // Earth's radius in nautical miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// ForeFlight-style integrated drone status overlay
export function DroneStatusOverlay() {
  const { mission, setCurrentScreen, droneTelemetry, showDronePostLandingOptions, setDronePostLandingAction } = useMission();
  const [expanded, setExpanded] = useState(true);
  
  const { drone, droneWaypointProgress } = mission;
  const waypoints = mission.missionPlan?.droneFlightPlan.waypoints || [];
  const currentWpIndex = droneWaypointProgress.currentWaypointIndex;
  const nextWp = waypoints[currentWpIndex + 1] || waypoints[currentWpIndex];
  const targetCoords = mission.confirmedCrashCoords || mission.initialCrashCoords;
  
  // Calculate ETA to next waypoint / crash site
  const distToTarget = targetCoords 
    ? calculateDistance(drone.position.lat, drone.position.lng, targetCoords.lat, targetCoords.lng)
    : 0;
  const etaMinutes = Math.ceil(distToTarget / 0.5); // Assuming ~30 knots
  
  // Get next objective based on phase and drone mode
  const getNextObjective = () => {
    if (drone.mode === "rtb") return "Return to Base";
    if (drone.mode === "relay-orbit" && (mission.phase === "landing" || mission.phase === "mission-complete")) return "Overwatch Orbit";
    if (drone.mode === "loiter") return "Loiter - Holding";
    switch (mission.phase) {
      case "transit": return nextWp?.name || "Search Area";
      case "search": return "Grid Search Pattern";
      case "crash-located": return "LZ Scan";
      case "lz-scan": return "Orbit Pattern";
      case "approach": return "Relay Orbit";
      default: return "Standby";
    }
  };

  const phaseLabel = PHASE_LABELS[mission.phase] || "ACTIVE";
  const pendingImages = mission.evidenceQueue.filter(e => !e.verdict).length;

  return (
    <div 
      className="backdrop-blur rounded-lg border border-cyan-500/40 overflow-hidden"
      style={{ backgroundColor: "rgba(15, 23, 42, 0.95)" }}
    >
      {/* Header - always visible */}
      <div 
        className="px-3 py-2 flex items-center justify-between cursor-pointer hover:bg-slate-800/50"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <Navigation className="w-4 h-4 text-cyan-400" />
          <span className="text-sm font-bold text-cyan-400">SCOUT-1</span>
          <Badge className="text-[9px] px-1.5 py-0 bg-cyan-500/20 text-cyan-300 border-cyan-500/40">
            {phaseLabel}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs">
            <Battery className="w-3 h-3 text-emerald-400" />
            <span className={cn(
              "font-mono font-bold",
              drone.health.batteryPercent > 50 ? "text-emerald-400" :
              drone.health.batteryPercent > 25 ? "text-amber-400" : "text-red-400"
            )}>
              {drone.health.batteryPercent}%
            </span>
          </div>
          {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="px-3 pb-3 space-y-2 border-t border-slate-700/50 pt-2">
          {/* Next Objective */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 uppercase">Next Objective</span>
            <span className="text-xs font-semibold text-cyan-300">{getNextObjective()}</span>
          </div>

          {/* ETA to Crash/Target */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 uppercase">ETA to Target</span>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-amber-400" />
              <span className="text-xs font-mono font-bold text-amber-400">
                {etaMinutes > 0 ? `${etaMinutes} min` : "On Station"}
              </span>
            </div>
          </div>

          {/* Current Position */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 uppercase">Position</span>
            <span className="text-[10px] font-mono text-slate-300">
              {drone.position.lat.toFixed(4)}N {Math.abs(drone.position.lng).toFixed(4)}W
            </span>
          </div>

          {/* Altitude & Speed - Dynamic from map animation */}
          <div className="flex gap-4">
            <div className="flex-1">
              <span className="text-[10px] text-slate-400 uppercase block">ALT</span>
              <span className="text-sm font-mono font-bold text-white">{droneTelemetry.alt || drone.position.altitude || 0} ft</span>
            </div>
            <div className="flex-1">
              <span className="text-[10px] text-slate-400 uppercase block">GS</span>
              <span className="text-sm font-mono font-bold text-white">{droneTelemetry.gs || 0} kts</span>
            </div>
            <div className="flex-1">
              <span className="text-[10px] text-slate-400 uppercase block">HDG</span>
              <span className="text-sm font-mono font-bold text-white">{droneTelemetry.hdg || drone.position.heading || 0}&deg;</span>
            </div>
          </div>

          {/* Battery time remaining */}
          <div className="flex items-center justify-between pt-1 border-t border-slate-700/30">
            <span className="text-[10px] text-slate-400">Battery Time</span>
            <span className="text-xs font-mono text-emerald-400">{drone.health.batteryTimeRemaining} min</span>
          </div>

          {/* Link quality */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400">Data Link</span>
            <div className="flex items-center gap-1">
              <Wifi className="w-3 h-3 text-emerald-400" />
              <span className="text-xs text-emerald-400 uppercase">{drone.health.linkQuality}</span>
            </div>
          </div>

          {/* Pending Image Review Alert - ForeFlight urgent action style */}
          {pendingImages > 0 && (
            <button
              className="w-full flex items-center gap-2 px-3 py-2 rounded border border-amber-500/60 bg-amber-500/20 hover:bg-amber-500/30 transition-colors"
              onClick={() => setCurrentScreen("evidence")}
              style={{ animation: "fms-pulse 2s ease-in-out infinite" }}
            >
              <div className="relative shrink-0">
                <Eye className="w-4 h-4 text-amber-400" />
                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-xs font-bold text-amber-400">{pendingImages} IMAGES TO REVIEW</div>
                <div className="text-[9px] text-amber-300/70">Tap to open evidence panel</div>
              </div>
              <svg className="w-4 h-4 text-amber-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          )}

          {/* Drone Post-Landing Decision Card - ForeFlight action card style */}
          {showDronePostLandingOptions && (
            <div className="pt-1 space-y-2 border-t border-amber-500/30">
              {/* Header */}
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-amber-400 uppercase">Drone Action Required</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">
                ORNGE-01 is on the ground. Select SCOUT-1 disposition:
              </p>
              {/* Option 1: Overwatch Orbit */}
              <button
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded border border-cyan-500/50 bg-cyan-500/10 hover:bg-cyan-500/20 transition-colors text-left"
                onClick={() => setDronePostLandingAction("orbit")}
              >
                <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center shrink-0">
                  <Target className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-cyan-300">OVERWATCH ORBIT</div>
                  <div className="text-[9px] text-slate-400 leading-tight">Continue orbiting over LZ. Maintains comms relay and situational awareness for ground team.</div>
                </div>
              </button>
              {/* Option 2: Return to Base */}
              <button
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded border border-slate-500/50 bg-slate-500/10 hover:bg-slate-500/20 transition-colors text-left"
                onClick={() => setDronePostLandingAction("rtb")}
              >
                <div className="w-8 h-8 rounded-full bg-slate-500/20 flex items-center justify-center shrink-0">
                  <Navigation className="w-4 h-4 text-slate-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-slate-300">RETURN TO BASE</div>
                  <div className="text-[9px] text-slate-400 leading-tight">{"RTB to conserve battery. Use if ground team doesn't need aerial overwatch."}</div>
                </div>
              </button>
              {/* Battery advisory */}
              <div className="flex items-center gap-2 px-2 py-1 rounded bg-slate-800/50">
                <Battery className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="text-[9px] text-slate-400">
                  {drone.health.batteryTimeRemaining} min flight time remaining
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ForeFlight-style integrated helicopter status overlay
export function HelicopterStatusOverlay() {
  const { mission, selectLandingZone, setCurrentScreen, selectLZAndRouteHelicopter, confirmHelicopterLanding, heliTelemetry } = useMission();
  const [expanded, setExpanded] = useState(true);
  
  const { helicopter, helicopterWaypointProgress } = mission;
  const waypoints = mission.missionPlan?.helicopterFlightPlan.waypoints || [];
  const currentWpIndex = helicopterWaypointProgress.currentWaypointIndex;
  const nextWp = waypoints[currentWpIndex + 1] || waypoints[currentWpIndex];
  const targetCoords = mission.confirmedCrashCoords || mission.initialCrashCoords;
  
  // Calculate ETA to crash site / LZ
  const destination = mission.selectedLZ 
    ? mission.lzCandidates.find(lz => lz.id === mission.selectedLZ)
    : null;
  const destCoords = destination 
    ? { lat: destination.lat, lng: destination.lng }
    : targetCoords;
  
  const distToTarget = destCoords 
    ? calculateDistance(helicopter.position.lat, helicopter.position.lng, destCoords.lat, destCoords.lng)
    : 0;
  const etaMinutes = Math.ceil(distToTarget / 2); // Assuming ~120 knots

  // Get next objective based on phase
  const getNextObjective = () => {
    if (destination) return destination.name;
    switch (mission.phase) {
      case "transit": return nextWp?.name || "Holding Point";
      case "search": return "Hold Position";
      case "crash-located": return "Awaiting LZ Selection";
      case "lz-scan": return "Awaiting LZ Confirmation";
      case "approach": return destination?.name || "Final Approach";
      case "landing": return "Landing";
      default: return "Standby";
    }
  };

  const phaseLabel = PHASE_LABELS[mission.phase] || "ACTIVE";
  const getHeliModeLabel = () => {
    switch (helicopter.mode) {
      case "hold": return "HOLDING";
      case "holding": return "HOLDING";
      case "on-ground": return "ON GROUND";
      case "landing": return "LANDING";
      case "approach": return "APPROACH";
      case "transit": return "EN ROUTE";
      default: return helicopter.mode?.toUpperCase() || "STANDBY";
    }
  };
  const heliMode = getHeliModeLabel();

  return (
    <div 
      className="backdrop-blur rounded-lg border border-blue-500/40 overflow-hidden"
      style={{ backgroundColor: "rgba(15, 23, 42, 0.95)" }}
    >
      {/* Header - always visible */}
      <div 
        className="px-3 py-2 flex items-center justify-between cursor-pointer hover:bg-slate-800/50"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
          <Plane className="w-4 h-4 text-blue-400" />
          <span className="text-sm font-bold text-blue-400">{helicopter.callsign || "ORNGE-01"}</span>
          <Badge className="text-[9px] px-1.5 py-0 bg-blue-500/20 text-blue-300 border-blue-500/40">
            {heliMode}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs">
            <span className="text-[10px] text-slate-400">FUEL</span>
            <span className="font-mono font-bold text-emerald-400">{helicopter.fuelRemaining}%</span>
          </div>
          {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="px-3 pb-3 space-y-2 border-t border-slate-700/50 pt-2">
          {/* Next Objective */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 uppercase">Next Objective</span>
            <span className="text-xs font-semibold text-blue-300">{getNextObjective()}</span>
          </div>

          {/* ETA to Crash/LZ */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 uppercase">
              ETA to {destination ? "LZ" : "Crash Site"}
            </span>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-amber-400" />
              <span className="text-xs font-mono font-bold text-amber-400">
                {etaMinutes > 0 ? `${etaMinutes} min` : "On Station"}
              </span>
            </div>
          </div>

          {/* Current Position */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 uppercase">Position</span>
            <span className="text-[10px] font-mono text-slate-300">
              {helicopter.position.lat.toFixed(4)}N {Math.abs(helicopter.position.lng).toFixed(4)}W
            </span>
          </div>

          {/* Altitude & Speed - Dynamic from map animation */}
          <div className="flex gap-4">
            <div className="flex-1">
              <span className="text-[10px] text-slate-400 uppercase block">ALT</span>
              <span className="text-sm font-mono font-bold text-white">{heliTelemetry.alt || helicopter.position.altitude || 0} ft</span>
            </div>
            <div className="flex-1">
              <span className="text-[10px] text-slate-400 uppercase block">GS</span>
              <span className="text-sm font-mono font-bold text-white">{heliTelemetry.gs || helicopter.speed || 0} kts</span>
            </div>
            <div className="flex-1">
              <span className="text-[10px] text-slate-400 uppercase block">HDG</span>
              <span className="text-sm font-mono font-bold text-white">{heliTelemetry.hdg || helicopter.position.heading || 0}&deg;</span>
            </div>
          </div>

          {/* Destination if set */}
          {helicopter.destination && (
            <div className="flex items-center justify-between pt-1 border-t border-slate-700/30">
              <span className="text-[10px] text-slate-400">Destination</span>
              <div className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-blue-400" />
                <span className="text-xs text-blue-300">{helicopter.destination.name}</span>
              </div>
            </div>
          )}

          {/* LZ Selection prompt when crash is located */}
          {mission.crashSiteConfirmed && !mission.selectedLZ && mission.lzCandidates.length > 0 && (
            <div className="pt-2 border-t border-slate-700/30">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span className="text-xs text-amber-400 font-medium">Select LZ for Landing</span>
              </div>
              <div className="space-y-1">
                {mission.lzCandidates.slice(0, 2).map((lz, i) => {
                  const isRecommended = i === 0 || lz.score === "A";
                  return (
                    <Button
                      key={lz.id}
                      size="sm"
                      variant="outline"
                      className={cn(
                        "w-full h-7 text-xs justify-between bg-transparent",
                        lz.score === "A" ? "border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10" :
                        "border-blue-500/50 text-blue-400 hover:bg-blue-500/10"
                      )}
                      onClick={() => selectLZAndRouteHelicopter(lz.id)}
                    >
                      <span>{lz.name} {isRecommended && "(REC)"}</span>
                      <span className="font-mono">Score: {lz.score}</span>
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Landing Confirmation when LZ selected and approaching */}
          {mission.selectedLZ && mission.phase === "approach" && (
            <div className="pt-2 border-t border-slate-700/30">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4 text-emerald-400" />
                <span className="text-xs text-emerald-400 font-medium">
                  Approaching {mission.lzCandidates.find(lz => lz.id === mission.selectedLZ)?.name}
                </span>
              </div>
              <Button
                size="sm"
                className="w-full h-8 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                onClick={() => confirmHelicopterLanding()}
              >
                <MapPin className="w-4 h-4 mr-1" />
                Confirm Landing
              </Button>
            </div>
          )}

          {/* Landing in progress */}
          {mission.phase === "landing" && (
            <div className="pt-2 border-t border-slate-700/30">
              <div className="flex items-center gap-2 animate-pulse">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs text-emerald-400 font-bold">LANDING IN PROGRESS</span>
              </div>
            </div>
          )}

          {/* Mission complete */}
          {mission.phase === "mission-complete" && (
            <div className="pt-2 border-t border-slate-700/30">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs text-emerald-400 font-bold">ON GROUND - MISSION COMPLETE</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <span className="text-[9px] text-slate-500 block">ALT</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">0 ft</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 block">GS</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">0 kts</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 block">STATUS</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">SAFE</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Combined overlay panel for the map - ForeFlight left-side data strip
export function AircraftStatusPanel() {
  return (
    <div className="absolute top-3 left-3 z-[1000] space-y-2 w-60 max-w-[calc(100vw-24px)]">
      <DroneStatusOverlay />
      <HelicopterStatusOverlay />
    </div>
  );
}
