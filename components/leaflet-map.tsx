"use client";

import React, { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { useMission } from "@/lib/mission-context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// ---------------------------------------------------------------------------
// Load Mapbox GL JS via CDN to avoid the bundler-mangled "Invalid header name"
// bug that occurs with the npm package in certain runtimes.
// ---------------------------------------------------------------------------
function loadMapboxGL(): Promise<any> {
  if (typeof window !== "undefined" && (window as any).mapboxgl) {
    return Promise.resolve((window as any).mapboxgl);
  }
  return new Promise((resolve, reject) => {
    if (!document.querySelector('link[href*="mapbox-gl"]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://api.mapbox.com/mapbox-gl-js/v3.9.4/mapbox-gl.css";
      document.head.appendChild(link);
    }
    const script = document.createElement("script");
    script.src = "https://api.mapbox.com/mapbox-gl-js/v3.9.4/mapbox-gl.js";
    script.async = true;
    script.onload = () => {
      if ((window as any).mapboxgl) resolve((window as any).mapboxgl);
      else reject(new Error("mapboxgl not found after script load"));
    };
    script.onerror = () => reject(new Error("Failed to load Mapbox GL JS"));
    document.head.appendChild(script);
  });
}

// Ottawa area coordinates for the SAR mission
const OTTAWA_CENTER: [number, number] = [-75.85, 45.45];
const CYOW_AIRPORT: [number, number] = [-75.6692, 45.3225];
const DRONE_BASE: [number, number] = [-75.80, 45.44];

// Phase descriptions for overlay
const PHASE_INFO: Record<string, { label: string; color: string; description: string }> = {
  briefing: { label: "MISSION BRIEF", color: "#64748b", description: "Pre-flight briefing and planning" },
  launch: { label: "LAUNCH", color: "#f59e0b", description: "Aircraft launching from bases" },
  transit: { label: "TRANSIT", color: "#3b82f6", description: "En route to search area" },
  search: { label: "SEARCH", color: "#22d3ee", description: "Drone performing grid search pattern" },
  "crash-located": { label: "CRASH LOCATED", color: "#ef4444", description: "Crash site confirmed, helicopter redirecting" },
  "lz-scan": { label: "LZ SCAN", color: "#8b5cf6", description: "Drone scanning for landing zones" },
  approach: { label: "APPROACH", color: "#f59e0b", description: "Helicopter on final approach" },
  landing: { label: "LANDING", color: "#22c55e", description: "Helicopter landing at LZ" },
  "mission-complete": { label: "COMPLETE", color: "#22c55e", description: "Mission complete" },
};

// ---- Marker HTML generators ----
// NOTE: These produce raw HTML strings (not JSX) set via innerHTML.
// SVG attributes MUST use kebab-case (stroke-width, text-anchor, etc.)

function createHelicopterHTML(heading: number = 0): string {
  return '<div style="position:relative;width:60px;height:80px;transform:rotate(' + heading + 'deg);">'
    + '<svg viewBox="0 0 60 60" width="60" height="60" style="filter:drop-shadow(0 0 12px rgba(59,130,246,0.8));">'
    + '<ellipse cx="30" cy="18" rx="24" ry="4" fill="#3b82f6" opacity="0.4"><animateTransform attributeName="transform" type="rotate" from="0 30 18" to="360 30 18" dur="0.15s" repeatCount="indefinite"/></ellipse>'
    + '<ellipse cx="30" cy="30" rx="12" ry="10" fill="#1e40af"/>'
    + '<ellipse cx="30" cy="28" rx="10" ry="7" fill="#3b82f6"/>'
    + '<ellipse cx="30" cy="24" rx="7" ry="5" fill="#60a5fa"/>'
    + '<rect x="27" y="36" width="6" height="16" fill="#1e40af"/>'
    + '<ellipse cx="30" cy="52" rx="4" ry="8" fill="#3b82f6" opacity="0.5"><animateTransform attributeName="transform" type="rotate" from="0 30 52" to="360 30 52" dur="0.1s" repeatCount="indefinite"/></ellipse>'
    + '<circle cx="30" cy="52" r="3" fill="#1e40af"/>'
    + '<circle cx="18" cy="30" r="3" fill="#ef4444"><animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite"/></circle>'
    + '<circle cx="42" cy="30" r="3" fill="#22c55e"><animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite"/></circle>'
    + '</svg>'
    + '<div style="position:absolute;bottom:-2px;left:50%;transform:translateX(-50%) rotate(-' + heading + 'deg);white-space:nowrap;">'
    + '<span style="font-size:11px;font-family:monospace;background:rgba(15,23,42,0.95);padding:2px 6px;border-radius:4px;color:#60a5fa;border:1px solid rgba(59,130,246,0.5);font-weight:bold;">ORNGE-01</span>'
    + '</div></div>';
}

function createDroneHTML(heading: number = 0): string {
  return '<div style="position:relative;width:56px;height:72px;transform:rotate(' + heading + 'deg);">'
    + '<svg viewBox="0 0 56 56" width="56" height="56" style="filter:drop-shadow(0 0 12px rgba(34,211,238,0.8));">'
    + '<line x1="28" y1="28" x2="8" y2="8" stroke="#22d3ee" stroke-width="3"/>'
    + '<line x1="28" y1="28" x2="48" y2="8" stroke="#22d3ee" stroke-width="3"/>'
    + '<line x1="28" y1="28" x2="8" y2="48" stroke="#22d3ee" stroke-width="3"/>'
    + '<line x1="28" y1="28" x2="48" y2="48" stroke="#22d3ee" stroke-width="3"/>'
    + '<circle cx="8" cy="8" r="8" fill="#22d3ee" opacity="0.4"><animate attributeName="r" values="6;9;6" dur="0.2s" repeatCount="indefinite"/></circle>'
    + '<circle cx="48" cy="8" r="8" fill="#22d3ee" opacity="0.4"><animate attributeName="r" values="6;9;6" dur="0.2s" repeatCount="indefinite"/></circle>'
    + '<circle cx="8" cy="48" r="8" fill="#22d3ee" opacity="0.4"><animate attributeName="r" values="6;9;6" dur="0.2s" repeatCount="indefinite"/></circle>'
    + '<circle cx="48" cy="48" r="8" fill="#22d3ee" opacity="0.4"><animate attributeName="r" values="6;9;6" dur="0.2s" repeatCount="indefinite"/></circle>'
    + '<circle cx="8" cy="8" r="4" fill="#0e7490"/>'
    + '<circle cx="48" cy="8" r="4" fill="#0e7490"/>'
    + '<circle cx="8" cy="48" r="4" fill="#0e7490"/>'
    + '<circle cx="48" cy="48" r="4" fill="#0e7490"/>'
    + '<rect x="18" y="18" width="20" height="20" rx="3" fill="#0e7490"/>'
    + '<rect x="21" y="21" width="14" height="14" rx="2" fill="#22d3ee"/>'
    + '<circle cx="28" cy="28" r="4" fill="#1e293b"/>'
    + '<circle cx="28" cy="28" r="2" fill="#ef4444"><animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite"/></circle>'
    + '<polygon points="28,10 24,16 32,16" fill="#22d3ee"/>'
    + '</svg>'
    + '<div style="position:absolute;bottom:-2px;left:50%;transform:translateX(-50%) rotate(-' + heading + 'deg);white-space:nowrap;">'
    + '<span style="font-size:11px;font-family:monospace;background:rgba(15,23,42,0.95);padding:2px 6px;border-radius:4px;color:#22d3ee;border:1px solid rgba(34,211,238,0.5);font-weight:bold;">SCOUT-1</span>'
    + '</div></div>';
}

function createCrashHTML(): string {
  return '<div style="position:relative;width:60px;height:70px;">'
    + '<svg viewBox="0 0 60 60" width="60" height="60" style="position:absolute;top:0;left:0;">'
    + '<circle cx="30" cy="30" r="28" fill="none" stroke="#ef4444" stroke-width="2" opacity="0.3">'
    + '<animate attributeName="r" values="20;28;20" dur="1.5s" repeatCount="indefinite"/>'
    + '<animate attributeName="opacity" values="0.6;0.1;0.6" dur="1.5s" repeatCount="indefinite"/>'
    + '</circle></svg>'
    + '<svg viewBox="0 0 60 60" width="60" height="60" style="filter:drop-shadow(0 0 15px rgba(239,68,68,0.9));">'
    + '<circle cx="30" cy="30" r="20" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="8,4"/>'
    + '<circle cx="30" cy="30" r="12" fill="#ef4444" opacity="0.8"/>'
    + '<circle cx="30" cy="30" r="6" fill="#fca5a5"/>'
    + '<line x1="22" y1="22" x2="38" y2="38" stroke="#fca5a5" stroke-width="2"/>'
    + '<line x1="38" y1="22" x2="22" y2="38" stroke="#fca5a5" stroke-width="2"/>'
    + '</svg>'
    + '<div style="position:absolute;bottom:-4px;left:50%;transform:translateX(-50%);white-space:nowrap;">'
    + '<span style="font-size:10px;font-family:monospace;background:rgba(127,29,29,0.95);padding:3px 8px;border-radius:4px;color:#fca5a5;border:1px solid rgba(239,68,68,0.6);font-weight:bold;">CRASH SITE</span>'
    + '</div></div>';
}

function createMarkedCrashHTML(confirmed: boolean): string {
  var color = confirmed ? "#ef4444" : "#f59e0b";
  var label = confirmed ? "CONFIRMED" : "MARKED";
  var dash = !confirmed ? ' stroke-dasharray="4,2"' : '';
  return '<div style="position:relative;width:40px;height:50px;">'
    + '<svg viewBox="0 0 40 40" width="40" height="40" style="filter:drop-shadow(0 0 8px ' + color + '99);">'
    + '<circle cx="20" cy="20" r="16" fill="none" stroke="' + color + '" stroke-width="2"' + dash + '/>'
    + '<circle cx="20" cy="20" r="8" fill="' + color + '" opacity="0.6"/>'
    + '<text x="20" y="24" text-anchor="middle" fill="white" font-size="12" font-weight="bold">?</text>'
    + '</svg>'
    + '<div style="position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);white-space:nowrap;">'
    + '<span style="font-size:8px;font-family:monospace;background:rgba(15,23,42,0.95);padding:2px 4px;border-radius:3px;color:' + color + ';border:1px solid ' + color + '80;">' + label + '</span>'
    + '</div></div>';
}

function createLZHTML(name: string, score: string): string {
  var color = score === "A" ? "#22c55e" : score === "B" ? "#3b82f6" : "#f59e0b";
  var bgColor = score === "A" ? "rgba(34,197,94,0.2)" : score === "B" ? "rgba(59,130,246,0.2)" : "rgba(245,158,11,0.2)";
  return '<div style="position:relative;width:50px;height:60px;cursor:pointer;">'
    + '<svg viewBox="0 0 50 50" width="50" height="50" style="filter:drop-shadow(0 0 10px ' + color + '99);">'
    + '<rect x="5" y="5" width="40" height="40" rx="4" fill="' + bgColor + '" stroke="' + color + '" stroke-width="3"/>'
    + '<text x="25" y="34" text-anchor="middle" fill="' + color + '" font-size="24" font-weight="bold" font-family="monospace">H</text>'
    + '<polygon points="25,48 20,42 30,42" fill="' + color + '"/>'
    + '</svg>'
    + '<div style="position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);white-space:nowrap;">'
    + '<span style="font-size:10px;font-family:monospace;padding:2px 6px;border-radius:4px;font-weight:bold;background:' + bgColor + ';color:' + color + ';border:1px solid ' + color + ';">' + name + ' (' + score + ')</span>'
    + '</div></div>';
}

function createWaypointHTML(label: string, type: "heli" | "drone" | "target", status: "completed" | "active" | "pending"): string {
  var colors: Record<string, string> = { heli: "#3b82f6", drone: "#22d3ee", target: "#f59e0b" };
  var color = colors[type];
  var fillOpacity = status === "completed" ? "0.8" : status === "active" ? "1" : "0.3";
  var fill = status === "completed" ? color : status === "active" ? color : "transparent";
  var checkmark = status === "completed" ? '<path d="M8,12 L11,15 L16,9" stroke="white" stroke-width="2" fill="none"/>' : "";
  var ping = status === "active"
    ? '<div style="position:absolute;inset:0;animation:ping 1s infinite;"><svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="10" fill="none" stroke="' + color + '" stroke-width="1" opacity="0.5"/></svg></div>'
    : "";
  return '<div style="position:relative;width:28px;height:36px;">'
    + '<svg viewBox="0 0 24 24" width="24" height="24" style="filter:drop-shadow(0 0 4px ' + color + '80);">'
    + '<polygon points="12,2 20,12 12,22 4,12" fill="' + fill + '" stroke="' + color + '" stroke-width="2" opacity="' + fillOpacity + '"/>'
    + checkmark
    + '</svg>' + ping
    + '<div style="position:absolute;bottom:-8px;left:50%;transform:translateX(-50%);white-space:nowrap;">'
    + '<span style="font-size:9px;font-family:monospace;color:' + color + ';background:rgba(15,23,42,0.9);padding:1px 3px;border-radius:2px;">' + label + '</span>'
    + '</div></div>';
}

function createObstacleHTML(type: string): string {
  var icons: Record<string, string> = { tower: "T", wire: "W", tree: "TR", building: "B", aircraft: "A", unknown: "?" };
  return '<div style="position:relative;width:32px;height:40px;">'
    + '<svg viewBox="0 0 32 32" width="32" height="32" style="filter:drop-shadow(0 0 6px rgba(239,68,68,0.6));">'
    + '<polygon points="16,4 28,28 4,28" fill="rgba(239,68,68,0.3)" stroke="#ef4444" stroke-width="2"/>'
    + '<text x="16" y="22" text-anchor="middle" fill="#ef4444" font-size="10" font-weight="bold">' + (icons[type] || "!") + '</text>'
    + '</svg>'
    + '<div style="position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);white-space:nowrap;">'
    + '<span style="font-size:7px;font-family:monospace;background:rgba(127,29,29,0.9);padding:1px 3px;border-radius:2px;color:#fca5a5;text-transform:uppercase;">' + type + '</span>'
    + '</div></div>';
}

function createBaseHTML(name: string, type: "airport" | "drone"): string {
  var color = type === "airport" ? "#3b82f6" : "#22d3ee";
  var bgColor = type === "airport" ? "rgba(59,130,246,0.2)" : "rgba(34,211,238,0.2)";
  var letter = type === "airport" ? "H" : "D";
  var size = type === "airport" ? 48 : 44;
  var extra = type === "drone" ? '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="14" fill="none" stroke="' + color + '" stroke-width="1" stroke-dasharray="3,2" opacity="0.5"/>' : "";
  var fontSize = type === "airport" ? 20 : 16;
  var spanSize = type === "airport" ? 9 : 8;
  var spanPad = type === "airport" ? 6 : 4;
  var spanRad = type === "airport" ? 4 : 3;
  return '<div style="position:relative;width:' + size + 'px;height:' + (size + 8) + 'px;">'
    + '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" style="filter:drop-shadow(0 0 6px ' + color + '80);">'
    + '<rect x="4" y="4" width="' + (size - 8) + '" height="' + (size - 8) + '" rx="4" fill="' + bgColor + '" stroke="' + color + '" stroke-width="2"/>'
    + '<text x="' + (size / 2) + '" y="' + (size * 0.65) + '" text-anchor="middle" fill="' + color + '" font-size="' + fontSize + '" font-weight="bold" font-family="monospace">' + letter + '</text>'
    + extra + '</svg>'
    + '<div style="position:absolute;bottom:-4px;left:50%;transform:translateX(-50%);white-space:nowrap;">'
    + '<span style="font-size:' + spanSize + 'px;font-family:monospace;background:rgba(15,23,42,0.95);padding:2px ' + spanPad + 'px;border-radius:' + spanRad + 'px;color:' + color + ';border:1px solid ' + color + '80;">' + name + '</span>'
    + '</div></div>';
}

// ---- Helper: create a DOM element for a Mapbox marker ----
function createMarkerElement(html: string): HTMLDivElement {
  var el = document.createElement("div");
  el.innerHTML = html;
  el.style.cursor = "default";
  return el;
}

// ---- Generate circle GeoJSON polygon ----
function circleToPolygon(center: [number, number], radiusMeters: number, points?: number): any {
  var n = points || 64;
  var coords: [number, number][] = [];
  var earthRadius = 6371000;
  var lat = (center[1] * Math.PI) / 180;
  var lng = (center[0] * Math.PI) / 180;
  for (var i = 0; i <= n; i++) {
    var angle = (i / n) * 2 * Math.PI;
    var dLat = (radiusMeters / earthRadius) * Math.cos(angle);
    var dLng = (radiusMeters / earthRadius) * Math.sin(angle) / Math.cos(lat);
    coords.push([(lng + dLng) * 180 / Math.PI, (lat + dLat) * 180 / Math.PI]);
  }
  return { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [coords] } };
}

// ---- Scale bar ----
function ScaleBar() {
  return (
    <div className="absolute bottom-3 left-3 z-[1000] flex items-center gap-2 backdrop-blur rounded px-2 py-1 border border-slate-600/50" style={{ backgroundColor: "rgba(15, 23, 42, 0.9)" }}>
      <div className="flex items-center">
        <div className="w-12 h-0.5 bg-cyan-400" />
        <div className="w-0.5 h-2 bg-cyan-400" />
      </div>
      <span className="text-[9px] font-mono text-cyan-300">2 NM</span>
    </div>
  );
}

// ---- Briefing overlay ----
function BriefingOverlay({ mission }: { mission: any }) {
  return (
    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[999] space-y-2 pointer-events-none">
      <div className="backdrop-blur rounded-lg border border-amber-500/30 p-3 max-w-[280px] pointer-events-auto" style={{ backgroundColor: "rgba(15, 23, 42, 0.95)" }}>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 rounded-full bg-amber-400" />
          <span className="text-xs font-semibold text-white">MISSION PLANNING</span>
        </div>
        <div className="text-[10px] text-slate-300 mb-3 pb-2 border-b border-slate-700">
          Review flight plans and search area configuration
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-cyan-400" />
            <span className="text-[10px] text-cyan-400">SCOUT-1 Route</span>
            <span className="text-[10px] text-slate-400 ml-auto">{mission.missionPlan?.droneFlightPlan.waypoints.length || 0} WPs</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-blue-400" />
            <span className="text-[10px] text-blue-400">ORNGE-01 Route</span>
            <span className="text-[10px] text-slate-400 ml-auto">{mission.missionPlan?.helicopterFlightPlan.waypoints.length || 0} WPs</span>
          </div>
          <div className="flex items-center gap-2 pt-1 border-t border-slate-700/50">
            <div className="w-3 h-3 border border-dashed border-amber-400 rounded-sm" />
            <span className="text-[10px] text-amber-400">Search Area</span>
            <span className="text-[10px] text-slate-400 ml-auto">{mission.missionPlan?.searchBox.radius || 800}m radius</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==============================================================================
// MAIN COMPONENT
// ==============================================================================

interface LeafletMapProps {
  compact?: boolean;
  showCoverage?: boolean;
  showCandidates?: boolean;
  showBriefingOverlay?: boolean;
  showFlightPaths?: boolean;
  isDrawingSearchArea?: boolean;
  onSearchAreaClick?: () => void;
}

export default function LeafletMap({
  compact = false,
  showCoverage = true,
  showCandidates = true,
  showBriefingOverlay = false,
  showFlightPaths = true,
  isDrawingSearchArea = false,
  onSearchAreaClick = () => {},
}: LeafletMapProps) {
  const {
    mission,
    completeWaypoint,
    updateWaypointProgress,
    pilotInteractionMode,
    setPilotDefinedSearchArea,
    addPilotWaypoint,
    setPilotInteractionMode,
    droneArrivesSearchArea,
    searchComplete,
    updateDroneTelemetry,
    updateHeliTelemetry,
    pendingLZConfirmation,
    setPendingLZConfirmation,
    selectLZAndRouteHelicopter,
    confirmHelicopterLanding,
  } = useMission();

  const [isClient, setIsClient] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const mbRef = useRef<any>(null); // CDN-loaded mapboxgl module

  // Marker refs -- we mutate these directly to avoid re-rendering
  const heliMarkerRef = useRef<any>(null);
  const droneMarkerRef = useRef<any>(null);
  const staticMarkersRef = useRef<any[]>([]);

  const isBriefing = mission.phase === "briefing";
  const isLaunch = mission.phase === "launch";
  const isPreFlight = isBriefing || isLaunch;

  // Animation state
  const [heliPosition, setHeliPosition] = useState<[number, number]>([mission.helicopterBase.lat, mission.helicopterBase.lng]);
  const [dronePosition, setDronePosition] = useState<[number, number]>([mission.droneBase.lat, mission.droneBase.lng]);
  const [heliHeading, setHeliHeading] = useState(320);
  const [droneHeading, setDroneHeading] = useState(0);
  const [heliAltitude, setHeliAltitude] = useState(0);
  const [droneAltitude, setDroneAltitude] = useState(0);
  const [heliSpeed, setHeliSpeed] = useState(0);
  const [droneSpeed, setDroneSpeed] = useState(0);

  // Animation refs
  const heliAnimRef = useRef<number>(0);
  const droneAnimRef = useRef<number>(0);
  const heliStepRef = useRef(0);
  const droneStepRef = useRef(0);
  const hasTriggeredSearchRef = useRef(false);
  const hasTriggeredImagesRef = useRef(false);
  const searchStartTimeRef = useRef<number>(0);
  const heliHeadingRef = useRef(320);

  useEffect(() => { setIsClient(true); }, []);

  // Get waypoint data
  const droneWaypoints = useMemo(() =>
    mission.missionPlan?.droneFlightPlan?.waypoints || [],
    [mission.missionPlan?.droneFlightPlan?.waypoints]
  );
  const heliWaypoints = useMemo(() =>
    mission.missionPlan?.helicopterFlightPlan?.waypoints || [],
    [mission.missionPlan?.helicopterFlightPlan?.waypoints]
  );

  // ---------- INITIALIZE MAPBOX (CDN) ----------
  useEffect(() => {
    if (!isClient || !mapContainerRef.current || mapRef.current) return;

    let cancelled = false;

    Promise.all([
      loadMapboxGL(),
      fetch("/api/mapbox-token").then(function (r) { return r.json(); }),
    ]).then(function (results) {
      var mapboxgl = results[0];
      var tokenData = results[1];
      var token = tokenData && tokenData.token;
      if (cancelled || !mapContainerRef.current) return;
      if (!token) {
        console.error("[v0] Mapbox token not available. Check MAPBOX_TOKEN env var.");
        return;
      }

      mbRef.current = mapboxgl;
      mapboxgl.accessToken = token;

      var map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: "mapbox://styles/mapbox/dark-v11",
        center: OTTAWA_CENTER,
        zoom: compact ? 10 : 12,
        attributionControl: false,
      });

      mapRef.current = map;

      map.on("load", function () {
        var logo = mapContainerRef.current?.querySelector(".mapboxgl-ctrl-logo");
        if (logo) (logo as HTMLElement).style.display = "none";
        setMapReady(true);
      });
    });

    return function () {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      setMapReady(false);
    };
  }, [isClient, compact]);

  // ---------- RESIZE OBSERVER ----------
  useEffect(() => {
    var map = mapRef.current;
    var container = mapContainerRef.current;
    if (!map || !mapReady || !container) return;
    var ro = new ResizeObserver(function () {
      map.resize();
    });
    ro.observe(container);
    return function () { ro.disconnect(); };
  }, [mapReady]);

  // ---------- MAP CLICK HANDLER ----------
  const handleMapClick = useCallback((lat: number, lng: number) => {
    if (pilotInteractionMode === "search-area") {
      setPilotDefinedSearchArea({ lat, lng });
    } else if (pilotInteractionMode === "drone-waypoint") {
      addPilotWaypoint("drone", lat, lng);
    } else if (pilotInteractionMode === "heli-waypoint") {
      addPilotWaypoint("helicopter", lat, lng);
    }
  }, [pilotInteractionMode, setPilotDefinedSearchArea, addPilotWaypoint]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const isInteracting = pilotInteractionMode !== "none";
    const canvas = map.getCanvasContainer();
    canvas.style.cursor = isInteracting ? "crosshair" : "";

    const onClick = function (e: any) {
      if (isInteracting) {
        handleMapClick(e.lngLat.lat, e.lngLat.lng);
      }
    };
    map.on("click", onClick);
    return function () { map.off("click", onClick); };
  }, [mapReady, pilotInteractionMode, handleMapClick]);

  // ---------- UPDATE GeoJSON LAYERS (lines, polygons, circles) ----------
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    // Helper: set or update a GeoJSON source
    const setSource = function (id: string, data: any) {
      var src = map.getSource(id);
      if (src) {
        src.setData(data);
      } else {
        map.addSource(id, { type: "geojson", data: data });
      }
    };

    // Helper: ensure a layer exists
    const ensureLayer = function (id: string, spec: any) {
      if (!map.getLayer(id)) {
        map.addLayer({ id: id, ...spec });
      }
    };

    // Helper: remove layer + source safely
    const removeLayerAndSource = function (layerIds: string[], sourceId: string) {
      layerIds.forEach(function (lid) {
        if (map.getLayer(lid)) map.removeLayer(lid);
      });
      if (map.getSource(sourceId)) map.removeSource(sourceId);
    };

    // ---- Search area polygon ----
    const searchBox = mission.missionPlan?.searchBox;
    const searchArea: [number, number][] = searchBox ? [
      [searchBox.center.lng - 0.025, searchBox.center.lat + 0.012],
      [searchBox.center.lng + 0.025, searchBox.center.lat + 0.012],
      [searchBox.center.lng + 0.025, searchBox.center.lat - 0.012],
      [searchBox.center.lng - 0.025, searchBox.center.lat - 0.012],
      [searchBox.center.lng - 0.025, searchBox.center.lat + 0.012],
    ] : [
      [-75.94, 45.495], [-75.88, 45.495], [-75.88, 45.470], [-75.94, 45.470], [-75.94, 45.495],
    ];

    if (showCoverage) {
      setSource("search-area", {
        type: "Feature", properties: {},
        geometry: { type: "Polygon", coordinates: [searchArea] },
      });
      ensureLayer("search-area-fill", { type: "fill", source: "search-area", paint: { "fill-color": "#22d3ee", "fill-opacity": 0.1 } });
      ensureLayer("search-area-line", { type: "line", source: "search-area", paint: { "line-color": "#22d3ee", "line-width": 2, "line-dasharray": [4, 2] } });

      // Coverage progress fill
      const coverage = mission.searchAreas?.[0]?.coverage || 0;
      if (coverage > 0 && searchBox) {
        const frac = coverage / 100;
        const lngMin = searchBox.center.lng - 0.025;
        const lngMax = searchBox.center.lng + 0.025;
        const coveredLng = lngMin + (lngMax - lngMin) * frac;
        setSource("coverage-fill", {
          type: "Feature", properties: {},
          geometry: {
            type: "Polygon",
            coordinates: [[
              [lngMin, searchBox.center.lat + 0.012],
              [coveredLng, searchBox.center.lat + 0.012],
              [coveredLng, searchBox.center.lat - 0.012],
              [lngMin, searchBox.center.lat - 0.012],
              [lngMin, searchBox.center.lat + 0.012],
            ]],
          },
        });
        ensureLayer("coverage-fill-layer", { type: "fill", source: "coverage-fill", paint: { "fill-color": "#22c55e", "fill-opacity": 0.15 } });
      }
    } else {
      // ---- HIDE search area when coverage toggle is OFF ----
      removeLayerAndSource(["search-area-fill", "search-area-line"], "search-area");
      removeLayerAndSource(["coverage-fill-layer"], "coverage-fill");
    }

    // ---- Flight paths ----
    const heliPath: [number, number][] = heliWaypoints.map(function (wp: any) { return [wp.lng, wp.lat]; });
    const dronePath: [number, number][] = droneWaypoints.map(function (wp: any) { return [wp.lng, wp.lat]; });
    const heliCompIdx = mission.helicopterWaypointProgress.currentWaypointIndex;
    const droneCompIdx = mission.droneWaypointProgress.currentWaypointIndex;

    if (heliPath.length > 1) {
      if (heliCompIdx > 0) {
        setSource("heli-completed", { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: heliPath.slice(0, heliCompIdx + 1) } });
        ensureLayer("heli-completed-line", { type: "line", source: "heli-completed", paint: { "line-color": "#3b82f6", "line-width": 3, "line-opacity": 0.4 } });
      }
      setSource("heli-remaining", { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: heliPath.slice(Math.max(0, heliCompIdx)) } });
      ensureLayer("heli-remaining-line", { type: "line", source: "heli-remaining", paint: { "line-color": "#3b82f6", "line-width": 3, "line-opacity": 0.8, "line-dasharray": [2, 1] } });
    }

    if (dronePath.length > 1) {
      if (droneCompIdx > 0) {
        setSource("drone-completed", { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: dronePath.slice(0, droneCompIdx + 1) } });
        ensureLayer("drone-completed-line", { type: "line", source: "drone-completed", paint: { "line-color": "#22d3ee", "line-width": 2, "line-opacity": 0.4 } });
      }
      setSource("drone-remaining", { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: dronePath.slice(Math.max(0, droneCompIdx)) } });
      ensureLayer("drone-remaining-line", { type: "line", source: "drone-remaining", paint: { "line-color": "#22d3ee", "line-width": 2, "line-opacity": 0.7, "line-dasharray": [2, 1] } });
    }

    // Search pattern line during search
    if ((mission.phase === "search" || mission.phase === "crash-located" || mission.phase === "lz-scan") && searchBox) {
      const c = searchBox.center;
      setSource("search-pattern", {
        type: "Feature", properties: {},
        geometry: {
          type: "LineString",
          coordinates: [
            [c.lng - 0.02, c.lat + 0.008], [c.lng + 0.02, c.lat + 0.008],
            [c.lng + 0.02, c.lat + 0.003], [c.lng - 0.02, c.lat + 0.003],
            [c.lng - 0.02, c.lat - 0.002], [c.lng + 0.02, c.lat - 0.002],
          ],
        },
      });
      ensureLayer("search-pattern-line", { type: "line", source: "search-pattern", paint: { "line-color": "#22d3ee", "line-width": 2, "line-opacity": 0.4, "line-dasharray": [2, 2] } });
    }

    // Crash site circle
    if (showCandidates && mission.crashSiteConfirmed && mission.confirmedCrashCoords) {
      setSource("crash-circle", circleToPolygon([mission.confirmedCrashCoords.lng, mission.confirmedCrashCoords.lat], 300));
      ensureLayer("crash-circle-fill", { type: "fill", source: "crash-circle", paint: { "fill-color": "#ef4444", "fill-opacity": 0.1 } });
      ensureLayer("crash-circle-line", { type: "line", source: "crash-circle", paint: { "line-color": "#ef4444", "line-width": 2, "line-dasharray": [2, 2] } });
    }

    // Obstacle circles
    mission.obstacles?.forEach(function (obs: any, i: number) {
      setSource("obstacle-" + i, circleToPolygon([obs.lng, obs.lat], obs.radius || 100));
      ensureLayer("obstacle-fill-" + i, { type: "fill", source: "obstacle-" + i, paint: { "fill-color": "#ef4444", "fill-opacity": 0.2 } });
      ensureLayer("obstacle-line-" + i, { type: "line", source: "obstacle-" + i, paint: { "line-color": "#ef4444", "line-width": 2, "line-dasharray": [2, 1] } });
    });

    // LZ circles
    if (showCandidates) {
      mission.lzCandidates?.forEach(function (lz: any, i: number) {
        var color = lz.score === "A" ? "#22c55e" : lz.score === "B" ? "#3b82f6" : "#f59e0b";
        var selected = mission.selectedLZ === lz.id;
        setSource("lz-circle-" + i, circleToPolygon([lz.lng, lz.lat], 50));
        ensureLayer("lz-fill-" + i, { type: "fill", source: "lz-circle-" + i, paint: { "fill-color": color, "fill-opacity": selected ? 0.4 : 0.15 } });
        ensureLayer("lz-line-" + i, { type: "line", source: "lz-circle-" + i, paint: { "line-color": color, "line-width": selected ? 4 : 2 } });
      });
    }
  }, [mapReady, mission, heliWaypoints, droneWaypoints, showCoverage, showCandidates]);

  // ---------- UPDATE STATIC MARKERS (waypoints, bases, crash, LZ, obstacles) ----------
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !mbRef.current) return;

    // Remove old static markers
    staticMarkersRef.current.forEach(function (m) { m.remove(); });
    staticMarkersRef.current = [];

    const addMarker = function (lngLat: [number, number], html: string, onClick?: () => void) {
      var el = createMarkerElement(html);
      if (onClick) {
        el.style.cursor = "pointer";
        el.addEventListener("click", function (e) { e.stopPropagation(); onClick(); });
      }
      var marker = new mbRef.current.Marker({ element: el, anchor: "center" })
        .setLngLat(lngLat)
        .addTo(map);
      staticMarkersRef.current.push(marker);
    };

    // Waypoint status helper
    const getStatus = function (wp: any, progress: any, wps: any[]): "completed" | "active" | "pending" {
      if (progress.completedWaypoints.includes(wp.id)) return "completed";
      var idx = wps.findIndex(function (w: any) { return w.id === wp.id; });
      if (idx === progress.currentWaypointIndex) return "active";
      return "pending";
    };

    // Helicopter waypoints
    heliWaypoints.forEach(function (wp: any) {
      addMarker([wp.lng, wp.lat], createWaypointHTML(wp.name, "heli", getStatus(wp, mission.helicopterWaypointProgress, heliWaypoints)));
    });

    // Drone waypoints
    droneWaypoints.forEach(function (wp: any) {
      addMarker([wp.lng, wp.lat], createWaypointHTML(wp.name, "drone", getStatus(wp, mission.droneWaypointProgress, droneWaypoints)));
    });

    // Bases
    addMarker(CYOW_AIRPORT, createBaseHTML("CYOW - FOB", "airport"));
    addMarker(DRONE_BASE, createBaseHTML("MOB", "drone"));

    // Crash site
    if (showCandidates && mission.crashSiteConfirmed && mission.confirmedCrashCoords) {
      addMarker([mission.confirmedCrashCoords.lng, mission.confirmedCrashCoords.lat], createCrashHTML());
    }

    // Marked crash sites
    if (showCandidates) {
      mission.markedCrashSites?.forEach(function (site: any) {
        addMarker([site.lng, site.lat], createMarkedCrashHTML(site.confirmed));
      });
    }

    // Obstacles
    mission.obstacles?.forEach(function (obs: any) {
      addMarker([obs.lng, obs.lat], createObstacleHTML(obs.type));
    });

    // LZ markers
    if (showCandidates) {
      mission.lzCandidates?.forEach(function (lz: any) {
        var onClick = function () {
          if (mission.phase === "approach" && mission.selectedLZ === lz.id) {
            setPendingLZConfirmation(lz.id);
          } else if (mission.crashSiteConfirmed && !mission.selectedLZ) {
            selectLZAndRouteHelicopter(lz.id);
          }
        };
        addMarker([lz.lng, lz.lat], createLZHTML(lz.name, lz.score), onClick);
      });
    }

    return function () {
      staticMarkersRef.current.forEach(function (m) { m.remove(); });
      staticMarkersRef.current = [];
    };
  }, [mapReady, mission, heliWaypoints, droneWaypoints, showCandidates, setPendingLZConfirmation, selectLZAndRouteHelicopter]);

  // ---------- UPDATE AIRCRAFT MARKERS (animated, mutated directly) ----------
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !mbRef.current) return;

    // Helicopter marker -- position stored as [lat, lng], Mapbox needs [lng, lat]
    if (!heliMarkerRef.current) {
      var el = createMarkerElement(createHelicopterHTML(heliHeading));
      heliMarkerRef.current = new mbRef.current.Marker({ element: el, anchor: "center" })
        .setLngLat([heliPosition[1], heliPosition[0]])
        .addTo(map);
    } else {
      heliMarkerRef.current.setLngLat([heliPosition[1], heliPosition[0]]);
      heliMarkerRef.current.getElement().innerHTML = createHelicopterHTML(heliHeading);
    }

    // Drone marker
    if (!droneMarkerRef.current) {
      var el2 = createMarkerElement(createDroneHTML(droneHeading));
      droneMarkerRef.current = new mbRef.current.Marker({ element: el2, anchor: "center" })
        .setLngLat([dronePosition[1], dronePosition[0]])
        .addTo(map);
    } else {
      droneMarkerRef.current.setLngLat([dronePosition[1], dronePosition[0]]);
      droneMarkerRef.current.getElement().innerHTML = createDroneHTML(droneHeading);
    }
  }, [mapReady, heliPosition, dronePosition, heliHeading, droneHeading]);

  // ==========================================================================
  // ANIMATION LOGIC (identical to Leaflet version)
  // ==========================================================================

  // Animate helicopter
  useEffect(() => {
    if (!isClient || isPreFlight) {
      setHeliPosition([mission.helicopterBase.lat, mission.helicopterBase.lng]);
      setHeliAltitude(0);
      setHeliSpeed(0);
      heliStepRef.current = 0;
      return;
    }

    if (mission.phase === "landing" || mission.phase === "mission-complete") {
      const selectedLz = mission.lzCandidates.find(function (lz: any) { return lz.id === mission.selectedLZ; });
      if (selectedLz) {
        setHeliPosition([selectedLz.lat, selectedLz.lng]);
        setHeliAltitude(0);
        setHeliSpeed(0);
        updateHeliTelemetry({ alt: 0, gs: 0, hdg: heliHeadingRef.current });
      }
      return;
    }

    if (heliWaypoints.length < 2) return;

    const heliRoute: [number, number][] = heliWaypoints.map(function (wp: any) { return [wp.lat, wp.lng]; });
    const maxStep = heliRoute.length - 1;

    const animate = function () {
      heliStepRef.current += 0.002;
      if (heliStepRef.current >= maxStep) {
        heliStepRef.current = maxStep;
        setHeliPosition(heliRoute[heliRoute.length - 1]);
        const altitudes = heliWaypoints.map(function (wp: any) { return wp.altitude || 0; });
        setHeliAltitude(altitudes[altitudes.length - 1]);
        heliAnimRef.current = requestAnimationFrame(animate);
        return;
      }

      var idx = Math.floor(heliStepRef.current);
      var nextIdx = Math.min(idx + 1, heliRoute.length - 1);
      var t = heliStepRef.current - idx;
      var lat = heliRoute[idx][0] + (heliRoute[nextIdx][0] - heliRoute[idx][0]) * t;
      var lng = heliRoute[idx][1] + (heliRoute[nextIdx][1] - heliRoute[idx][1]) * t;
      setHeliPosition([lat, lng]);

      if (idx !== nextIdx) {
        var dLat = heliRoute[nextIdx][0] - heliRoute[idx][0];
        var dLng = heliRoute[nextIdx][1] - heliRoute[idx][1];
        if (Math.abs(dLat) > 0.0001 || Math.abs(dLng) > 0.0001) {
          var newHdg = (Math.atan2(dLng, dLat) * 180 / Math.PI + 360) % 360;
          heliHeadingRef.current = newHdg;
          setHeliHeading(newHdg);
        }
      }

      var altitudes = heliWaypoints.map(function (wp: any) { return wp.altitude || 0; });
      var alt = altitudes[idx] + (altitudes[nextIdx] - altitudes[idx]) * t;
      setHeliAltitude(Math.round(alt));
      var speed = mission.phase === "landing" ? 0 : mission.phase === "approach" ? 60 : mission.phase === "mission-complete" ? 0 : 120;
      setHeliSpeed(speed);
      updateHeliTelemetry({ alt: Math.round(alt), gs: speed, hdg: Math.round(heliHeadingRef.current) });
      updateWaypointProgress("helicopter", t * 100);

      if (t >= 0.95 && idx < heliRoute.length - 1) {
        var wpToComplete = heliWaypoints[idx];
        if (wpToComplete && !mission.helicopterWaypointProgress.completedWaypoints.includes(wpToComplete.id)) {
          completeWaypoint("helicopter", wpToComplete.id);
        }
      }

      heliAnimRef.current = requestAnimationFrame(animate);
    };

    heliAnimRef.current = requestAnimationFrame(animate);
    return function () { cancelAnimationFrame(heliAnimRef.current); };
  }, [isClient, isPreFlight, heliWaypoints, mission.phase, mission.helicopterBase, mission.helicopterWaypointProgress.completedWaypoints, mission.lzCandidates, mission.selectedLZ, completeWaypoint, updateWaypointProgress, updateHeliTelemetry]);

  // Animate drone
  useEffect(() => {
    if (!isClient) return;
    if (isPreFlight) {
      setDronePosition([mission.droneBase.lat, mission.droneBase.lng]);
      setDroneAltitude(0);
      setDroneSpeed(0);
      droneStepRef.current = 0;
      return;
    }
    if (droneWaypoints.length < 2) return;

    // Transit
    if (mission.phase === "transit" || mission.phase === "launch") {
      const droneRoute: [number, number][] = droneWaypoints.map(function (wp: any) { return [wp.lat, wp.lng]; });
      const maxStep = droneRoute.length - 1;
      const animate = function () {
        droneStepRef.current += 0.004;
        if (droneStepRef.current >= maxStep) {
          droneStepRef.current = maxStep;
          setDronePosition(droneRoute[droneRoute.length - 1]);
          setDroneAltitude(droneWaypoints[droneWaypoints.length - 1]?.altitude || 400);
          droneAnimRef.current = requestAnimationFrame(animate);
          return;
        }
        var idx = Math.floor(droneStepRef.current);
        var nextIdx = Math.min(idx + 1, droneRoute.length - 1);
        var t = droneStepRef.current - idx;
        var lat = droneRoute[idx][0] + (droneRoute[nextIdx][0] - droneRoute[idx][0]) * t;
        var lng = droneRoute[idx][1] + (droneRoute[nextIdx][1] - droneRoute[idx][1]) * t;
        setDronePosition([lat, lng]);
        if (idx !== nextIdx) {
          var dLat = droneRoute[nextIdx][0] - droneRoute[idx][0];
          var dLng = droneRoute[nextIdx][1] - droneRoute[idx][1];
          if (Math.abs(dLat) > 0.0001 || Math.abs(dLng) > 0.0001) {
            setDroneHeading((Math.atan2(dLng, dLat) * 180 / Math.PI + 360) % 360);
          }
        }
        var altitudes = droneWaypoints.map(function (wp: any) { return wp.altitude || 400; });
        var alt = altitudes[idx] + (altitudes[nextIdx] - altitudes[idx]) * t;
        setDroneAltitude(Math.round(alt));
        setDroneSpeed(35);
        updateDroneTelemetry({ alt: Math.round(alt), gs: 35, hdg: Math.round(droneHeading) });
        var searchCenter = mission.missionPlan?.searchBox?.center;
        if (searchCenter && !hasTriggeredSearchRef.current && mission.phase === "transit") {
          var distToSearch = Math.sqrt(Math.pow(lat - searchCenter.lat, 2) + Math.pow(lng - searchCenter.lng, 2));
          if (distToSearch < 0.015) {
            hasTriggeredSearchRef.current = true;
            searchStartTimeRef.current = Date.now();
            droneArrivesSearchArea();
          }
        }
        updateWaypointProgress("drone", t * 100);
        if (t >= 0.95 && idx < droneRoute.length - 1) {
          var wpToComplete = droneWaypoints[idx];
          if (wpToComplete && !mission.droneWaypointProgress.completedWaypoints.includes(wpToComplete.id)) {
            completeWaypoint("drone", wpToComplete.id);
          }
        }
        droneAnimRef.current = requestAnimationFrame(animate);
      };
      droneAnimRef.current = requestAnimationFrame(animate);
      return function () { cancelAnimationFrame(droneAnimRef.current); };
    }

    // Search pattern
    if (mission.phase === "search" || mission.phase === "crash-located" || mission.phase === "lz-scan") {
      var searchCenter = mission.missionPlan?.searchBox?.center || { lat: 45.485, lng: -75.91 };
      var searchPattern: [number, number][] = [
        [searchCenter.lat + 0.008, searchCenter.lng - 0.02],
        [searchCenter.lat + 0.008, searchCenter.lng + 0.02],
        [searchCenter.lat + 0.003, searchCenter.lng + 0.02],
        [searchCenter.lat + 0.003, searchCenter.lng - 0.02],
        [searchCenter.lat - 0.002, searchCenter.lng - 0.02],
        [searchCenter.lat - 0.002, searchCenter.lng + 0.02],
        [searchCenter.lat - 0.007, searchCenter.lng + 0.02],
        [searchCenter.lat - 0.007, searchCenter.lng - 0.02],
      ];
      var step = 0;
      var animateSearch = function () {
        step = (step + 0.003) % searchPattern.length;
        var idx = Math.floor(step);
        var nextIdx = (idx + 1) % searchPattern.length;
        var t = step - idx;
        var lat = searchPattern[idx][0] + (searchPattern[nextIdx][0] - searchPattern[idx][0]) * t;
        var lng = searchPattern[idx][1] + (searchPattern[nextIdx][1] - searchPattern[idx][1]) * t;
        setDronePosition([lat, lng]);
        var dLat = searchPattern[nextIdx][0] - searchPattern[idx][0];
        var dLng = searchPattern[nextIdx][1] - searchPattern[idx][1];
        setDroneHeading((Math.atan2(dLng, dLat) * 180 / Math.PI + 360) % 360);
        setDroneAltitude(400);
        setDroneSpeed(25);
        updateDroneTelemetry({ alt: 400, gs: 25, hdg: Math.round((Math.atan2(dLng, dLat) * 180 / Math.PI + 360) % 360) });
        if (!hasTriggeredImagesRef.current && searchStartTimeRef.current > 0) {
          if (Date.now() - searchStartTimeRef.current > 15000) {
            hasTriggeredImagesRef.current = true;
            searchComplete();
          }
        }
        droneAnimRef.current = requestAnimationFrame(animateSearch);
      };
      droneAnimRef.current = requestAnimationFrame(animateSearch);
      return function () { cancelAnimationFrame(droneAnimRef.current); };
    }

    // RTB
    if (mission.drone.mode === "rtb") {
      var sc = mission.missionPlan?.searchBox?.center || { lat: 45.485, lng: -75.91 };
      var startPos: [number, number] = [sc.lat + 0.008, sc.lng];
      var endPos: [number, number] = [mission.droneBase.lat, mission.droneBase.lng];
      var rtbStep = 0;
      var dLatR = endPos[0] - startPos[0];
      var dLngR = endPos[1] - startPos[1];
      var targetHdg = (Math.atan2(dLngR, dLatR) * 180 / Math.PI + 360) % 360;
      var animateRTB = function () {
        rtbStep += 0.002;
        if (rtbStep > 1) rtbStep = 1;
        setDronePosition([startPos[0] + dLatR * rtbStep, startPos[1] + dLngR * rtbStep]);
        setDroneHeading(targetHdg);
        var alt = Math.round(400 - 400 * rtbStep);
        setDroneAltitude(alt);
        setDroneSpeed(rtbStep < 1 ? 35 : 0);
        updateDroneTelemetry({ alt: alt, gs: rtbStep < 1 ? 35 : 0, hdg: Math.round(targetHdg) });
        if (rtbStep < 1) droneAnimRef.current = requestAnimationFrame(animateRTB);
      };
      droneAnimRef.current = requestAnimationFrame(animateRTB);
      return function () { cancelAnimationFrame(droneAnimRef.current); };
    }

    // Orbit
    if ((mission.phase === "approach" || mission.phase === "landing" || mission.phase === "mission-complete") && mission.drone.mode === "relay-orbit") {
      var oc = mission.missionPlan?.searchBox?.center || { lat: 45.485, lng: -75.91 };
      var orbitRadius = 0.008;
      var angle = 0;
      var animateOrbit = function () {
        angle += 0.01;
        var lat = oc.lat + orbitRadius * Math.cos(angle);
        var lng = oc.lng + orbitRadius * Math.sin(angle);
        setDronePosition([lat, lng]);
        var heading = ((angle + Math.PI / 2) * 180 / Math.PI + 360) % 360;
        setDroneHeading(heading);
        setDroneAltitude(400);
        setDroneSpeed(20);
        updateDroneTelemetry({ alt: 400, gs: 20, hdg: Math.round(heading) });
        droneAnimRef.current = requestAnimationFrame(animateOrbit);
      };
      droneAnimRef.current = requestAnimationFrame(animateOrbit);
      return function () { cancelAnimationFrame(droneAnimRef.current); };
    }
  }, [isClient, isPreFlight, mission.phase, mission.drone.mode, droneWaypoints, mission.droneBase, mission.missionPlan?.searchBox, mission.droneWaypointProgress.completedWaypoints, completeWaypoint, updateWaypointProgress, droneArrivesSearchArea, searchComplete, updateDroneTelemetry]);

  // ==========================================================================
  // RENDER
  // ==========================================================================

  const isInteracting = pilotInteractionMode !== "none";

  if (!isClient) {
    return (
      <div className={cn("flex items-center justify-center", compact ? "h-48" : "h-full w-full absolute inset-0")} style={{ backgroundColor: "#0f172a" }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          <div className="text-cyan-400 text-sm font-mono">Initializing map...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden", compact ? "h-48" : "h-full w-full absolute inset-0", isInteracting && "cursor-crosshair")}>
      {/* Interaction mode indicator */}
      {isInteracting && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[1001] pointer-events-none">
          <div className="backdrop-blur px-4 py-2 rounded-lg border border-amber-500/50 animate-pulse" style={{ backgroundColor: "rgba(15, 23, 42, 0.95)" }}>
            <span className="text-sm font-mono text-amber-400">
              {pilotInteractionMode === "search-area" && "Click to define search area center"}
              {pilotInteractionMode === "drone-waypoint" && "Click to add drone waypoint"}
              {pilotInteractionMode === "heli-waypoint" && "Click to add helicopter waypoint"}
            </span>
            <button className="ml-3 text-xs text-slate-400 hover:text-white pointer-events-auto" onClick={() => setPilotInteractionMode("none")}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Mapbox container */}
      <div ref={mapContainerRef} className="h-full w-full" style={{ background: "#0f172a" }} />

      {/* LZ Landing Confirmation Dialog */}
      {pendingLZConfirmation && (
        <div className="absolute inset-0 z-[1002] flex items-center justify-center bg-black/50">
          <div className="backdrop-blur rounded-lg border border-emerald-500/50 p-4 max-w-xs mx-4" style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-bold text-emerald-400">CONFIRM LANDING</span>
            </div>
            <p className="text-sm text-slate-300 mb-4">
              Confirm helicopter landing at{" "}
              <span className="font-bold text-emerald-300">
                {mission.lzCandidates.find(function (lz: any) { return lz.id === pendingLZConfirmation; })?.name || "Selected LZ"}
              </span>
              ?
            </p>
            <p className="text-xs text-slate-400 mb-4">
              ORNGE-01 will commence final approach and landing sequence.
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="flex-1 bg-transparent border-slate-600 text-slate-300 hover:bg-slate-700" onClick={() => setPendingLZConfirmation(null)}>
                Cancel
              </Button>
              <Button size="sm" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold" onClick={() => { confirmHelicopterLanding(); setPendingLZConfirmation(null); }}>
                Confirm Landing
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ForeFlight-style overlays */}
      {!compact && (
        <>
          {showBriefingOverlay && <BriefingOverlay mission={mission} />}
          {!showBriefingOverlay && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[999] pointer-events-none">
              <div className="backdrop-blur rounded-full px-3 py-1 border border-slate-600/50 flex items-center gap-2" style={{ backgroundColor: "rgba(15, 23, 42, 0.85)" }}>
                <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: (PHASE_INFO[mission.phase] || PHASE_INFO.search).color }} />
                <span className="text-[10px] font-mono text-white font-semibold">{(PHASE_INFO[mission.phase] || PHASE_INFO.search).label}</span>
                <span className="text-[9px] font-mono text-slate-400">{"T+" + Math.floor((mission.missionTime || 0) / 60) + ":" + ((mission.missionTime || 0) % 60).toString().padStart(2, "0")}</span>
              </div>
            </div>
          )}
          <ScaleBar />
          {isDrawingSearchArea && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[1000] pointer-events-none">
              <div className="backdrop-blur rounded-lg border border-amber-500/50 px-4 py-2" style={{ backgroundColor: "rgba(15, 23, 42, 0.9)" }}>
                <span className="text-sm text-amber-400 font-medium">Click to define search area center</span>
              </div>
            </div>
          )}
        </>
      )}

      {compact && (
        <div className="absolute top-2 left-2 z-[1000] backdrop-blur rounded px-2 py-1 border border-cyan-500/30" style={{ backgroundColor: "rgba(15, 23, 42, 0.9)" }}>
          <span className="text-[9px] font-mono text-cyan-300">{"SAR ACTIVE | " + mission.phase.toUpperCase()}</span>
        </div>
      )}
    </div>
  );
}
