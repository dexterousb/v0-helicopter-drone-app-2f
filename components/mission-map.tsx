"use client";

import { useMission } from "@/lib/mission-context";
import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";
import type { CrashConfidence, LZScore } from "@/lib/types";
import { useEffect, useState } from "react";
import { WaypointPath } from "./WaypointPath"; // Declare or import the WaypointPath component
import { Waypoint } from "./Waypoint"; // Declare or import the Waypoint component

interface MapProps {
  compact?: boolean;
  showCoverage?: boolean;
  showCandidates?: boolean;
  interactive?: boolean;
}

// Animated drone with realistic quadcopter shape
function DroneIcon({ heading, mode, x, y }: { heading: number; mode: string; x: number; y: number }) {
  const [propSpin, setPropSpin] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setPropSpin(prev => (prev + 45) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="absolute z-30"
      style={{
        top: `${y}%`,
        left: `${x}%`,
        transform: `translate(-50%, -50%)`,
      }}
    >
      <div className="relative" style={{ transform: `rotate(${heading}deg)` }}>
        {/* Drone body */}
        <svg viewBox="0 0 48 48" className="w-12 h-12">
          {/* Arms */}
          <line x1="24" y1="24" x2="8" y2="8" stroke="#22d3ee" strokeWidth="2" />
          <line x1="24" y1="24" x2="40" y2="8" stroke="#22d3ee" strokeWidth="2" />
          <line x1="24" y1="24" x2="8" y2="40" stroke="#22d3ee" strokeWidth="2" />
          <line x1="24" y1="24" x2="40" y2="40" stroke="#22d3ee" strokeWidth="2" />
          
          {/* Propellers */}
          <g transform={`rotate(${propSpin} 8 8)`}>
            <ellipse cx="8" cy="8" rx="6" ry="2" fill="#22d3ee" opacity="0.6" />
            <ellipse cx="8" cy="8" rx="2" ry="6" fill="#22d3ee" opacity="0.6" />
          </g>
          <g transform={`rotate(${-propSpin} 40 8)`}>
            <ellipse cx="40" cy="8" rx="6" ry="2" fill="#22d3ee" opacity="0.6" />
            <ellipse cx="40" cy="8" rx="2" ry="6" fill="#22d3ee" opacity="0.6" />
          </g>
          <g transform={`rotate(${propSpin} 8 40)`}>
            <ellipse cx="8" cy="40" rx="6" ry="2" fill="#22d3ee" opacity="0.6" />
            <ellipse cx="8" cy="40" rx="2" ry="6" fill="#22d3ee" opacity="0.6" />
          </g>
          <g transform={`rotate(${-propSpin} 40 40)`}>
            <ellipse cx="40" cy="40" rx="6" ry="2" fill="#22d3ee" opacity="0.6" />
            <ellipse cx="40" cy="40" rx="2" ry="6" fill="#22d3ee" opacity="0.6" />
          </g>
          
          {/* Motor hubs */}
          <circle cx="8" cy="8" r="3" fill="#0e7490" />
          <circle cx="40" cy="8" r="3" fill="#0e7490" />
          <circle cx="8" cy="40" r="3" fill="#0e7490" />
          <circle cx="40" cy="40" r="3" fill="#0e7490" />
          
          {/* Center body */}
          <rect x="18" y="18" width="12" height="12" rx="2" fill="#0e7490" />
          <rect x="20" y="20" width="8" height="8" rx="1" fill="#22d3ee" />
          
          {/* Camera/sensor */}
          <circle cx="24" cy="24" r="2" fill="#1e293b" />
          
          {/* Direction indicator */}
          <polygon points="24,14 22,18 26,18" fill="#22d3ee" />
        </svg>
        
        {/* Status ring */}
        <div className={cn(
          "absolute inset-0 rounded-full border-2",
          mode === "search" ? "border-primary/50 animate-ping" : "border-primary/30"
        )} style={{ animationDuration: "2s" }} />
        
        {/* Altitude label */}
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap flex flex-col items-center">
          <span className="text-[10px] font-mono bg-card/90 px-1.5 py-0.5 rounded text-primary border border-primary/30">SCOUT-1</span>
          <span className="text-[8px] font-mono text-muted-foreground">400ft AGL</span>
        </div>
      </div>
    </div>
  );
}

// Realistic helicopter icon
function HelicopterIcon({ heading, x, y }: { heading: number; x: number; y: number }) {
  const [rotorSpin, setRotorSpin] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setRotorSpin(prev => (prev + 30) % 360);
    }, 30);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="absolute z-25"
      style={{
        top: `${y}%`,
        left: `${x}%`,
        transform: `translate(-50%, -50%)`,
      }}
    >
      <div className="relative" style={{ transform: `rotate(${heading}deg)` }}>
        <svg viewBox="0 0 56 56" className="w-14 h-14">
          {/* Main rotor blur/disc */}
          <ellipse cx="28" cy="20" rx="22" ry="4" fill="#3b82f6" opacity="0.2" />
          
          {/* Main rotor blades */}
          <g transform={`rotate(${rotorSpin} 28 20)`}>
            <rect x="6" y="18" width="44" height="4" rx="2" fill="#3b82f6" opacity="0.7" />
            <rect x="26" y="0" width="4" height="40" rx="2" fill="#3b82f6" opacity="0.7" />
          </g>
          
          {/* Rotor hub */}
          <circle cx="28" cy="20" r="4" fill="#1e40af" />
          
          {/* Fuselage */}
          <ellipse cx="28" cy="28" rx="10" ry="8" fill="#1e40af" />
          <ellipse cx="28" cy="26" rx="8" ry="5" fill="#3b82f6" />
          
          {/* Cockpit */}
          <ellipse cx="28" cy="22" rx="5" ry="4" fill="#60a5fa" opacity="0.8" />
          
          {/* Tail boom */}
          <rect x="26" y="32" width="4" height="16" fill="#1e40af" />
          
          {/* Tail rotor */}
          <g transform={`rotate(${rotorSpin * 2} 28 48)`}>
            <rect x="24" y="46" width="8" height="4" rx="1" fill="#3b82f6" opacity="0.7" />
          </g>
          <circle cx="28" cy="48" r="2" fill="#1e40af" />
          
          {/* Tail fin */}
          <polygon points="28,44 32,50 28,50" fill="#1e40af" />
          
          {/* Skids */}
          <rect x="16" y="34" width="2" height="6" fill="#1e3a5f" />
          <rect x="38" y="34" width="2" height="6" fill="#1e3a5f" />
          <rect x="12" y="40" width="14" height="2" rx="1" fill="#1e3a5f" />
          <rect x="30" y="40" width="14" height="2" rx="1" fill="#1e3a5f" />
          
          {/* Navigation lights */}
          <circle cx="18" cy="28" r="1.5" fill="#ef4444" />
          <circle cx="38" cy="28" r="1.5" fill="#22c55e" />
        </svg>
        
        {/* Callsign label */}
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap flex flex-col items-center">
          <span className="text-[10px] font-mono bg-card/90 px-1.5 py-0.5 rounded text-status-info border border-status-info/30">ORNGE-01</span>
          <span className="text-[8px] font-mono text-muted-foreground">1200ft MSL</span>
        </div>
      </div>
    </div>
  );
}

function CrashMarker({
  confidence,
  x,
  y,
}: {
  confidence: CrashConfidence;
  x: number;
  y: number;
}) {
  const colors = {
    high: "text-status-critical bg-status-critical/20 border-status-critical",
    medium: "text-status-warning bg-status-warning/20 border-status-warning",
    low: "text-muted-foreground bg-muted/20 border-muted-foreground",
  };

  return (
    <div
      className="absolute z-30"
      style={{ top: `${y}%`, left: `${x}%`, transform: "translate(-50%, -50%)" }}
    >
      <div
        className={cn(
          "w-6 h-6 rounded-full border-2 flex items-center justify-center animate-pulse",
          colors[confidence]
        )}
      >
        <AlertTriangle className="w-3 h-3" />
      </div>
    </div>
  );
}

function LZMarker({
  score,
  name,
  x,
  y,
  approachHeading,
}: {
  score: LZScore;
  name: string;
  x: number;
  y: number;
  approachHeading: number;
}) {
  const colors = {
    A: "text-status-good border-status-good bg-status-good/20",
    B: "text-status-info border-status-info bg-status-info/20",
    C: "text-status-warning border-status-warning bg-status-warning/20",
    D: "text-status-critical border-status-critical bg-status-critical/20",
  };

  return (
    <div
      className="absolute z-25"
      style={{ top: `${y}%`, left: `${x}%`, transform: "translate(-50%, -50%)" }}
    >
      <div className="relative">
        <div
          className={cn(
            "w-10 h-10 rounded border-2 flex items-center justify-center",
            colors[score]
          )}
        >
          <span className="text-xs font-bold">{score}</span>
        </div>
        <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-xs whitespace-nowrap text-muted-foreground">
          {name}
        </span>
        {/* Approach arrow */}
        <div
          className="absolute w-4 h-0.5 bg-current opacity-60"
          style={{
            top: "50%",
            left: "100%",
            transformOrigin: "left center",
            transform: `rotate(${approachHeading - 90}deg)`,
          }}
        />
      </div>
    </div>
  );
}

function SearchAreaOverlay({
  coverage,
  searched,
  x,
  y,
}: {
  coverage: number;
  searched: boolean;
  x: number;
  y: number;
}) {
  return (
    <div
      className="absolute"
      style={{ top: `${y}%`, left: `${x}%`, transform: "translate(-50%, -50%)" }}
    >
      <div
        className={cn(
          "w-24 h-24 rounded-lg border-2 border-dashed flex items-center justify-center",
          searched
            ? "border-status-good/50 bg-status-good/10"
            : "border-primary/50 bg-primary/5"
        )}
      >
        <span className="text-xs font-mono text-muted-foreground">
          {coverage}%
        </span>
      </div>
    </div>
  );
}

// Ottawa area terrain - Gatineau Park crash site scenario
function TerrainLayer() {
  return (
    <svg className="absolute inset-0 w-full h-full">
      {/* Gatineau Park - forested area (top/north) */}
      <ellipse cx="50%" cy="18%" rx="35%" ry="15%" fill="#1e4620" opacity="0.6" />
      <ellipse cx="35%" cy="25%" rx="20%" ry="12%" fill="#1e4620" opacity="0.5" />
      <ellipse cx="65%" cy="22%" rx="18%" ry="10%" fill="#1e4620" opacity="0.55" />
      <text x="50%" y="10%" textAnchor="middle" fill="#4ade80" fontSize="10" fontWeight="bold" opacity="0.9">GATINEAU PARK</text>
      
      {/* Ottawa River - flowing west to east */}
      <path 
        d="M 0 42% Q 15% 38%, 30% 42% T 55% 40% T 80% 44% T 100% 42%" 
        fill="none" 
        stroke="#1e40af" 
        strokeWidth="14" 
        opacity="0.7"
      />
      <path 
        d="M 0 42% Q 15% 38%, 30% 42% T 55% 40% T 80% 44% T 100% 42%" 
        fill="none" 
        stroke="#3b82f6" 
        strokeWidth="4" 
        opacity="0.5"
      />
      <text x="70%" y="46%" textAnchor="middle" fill="#60a5fa" fontSize="8" fontWeight="bold" opacity="0.8">OTTAWA RIVER</text>
      
      {/* Ottawa city area (south of river) */}
      <rect x="25%" y="50%" width="50%" height="25%" fill="#334155" opacity="0.4" rx="4" />
      <text x="50%" y="62%" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="bold" opacity="0.8">OTTAWA</text>
      
      {/* Rideau Canal */}
      <path 
        d="M 45% 100% L 45% 75% Q 45% 65%, 50% 60% L 55% 50%" 
        fill="none" 
        stroke="#1e40af" 
        strokeWidth="4" 
        opacity="0.5"
      />
      
      {/* Highway 417 (Queensway) */}
      <path 
        d="M 0 65% L 100% 65%" 
        fill="none" 
        stroke="#71717a" 
        strokeWidth="5" 
        opacity="0.6"
      />
      <text x="12%" y="63%" fill="#d4d4d8" fontSize="7" fontWeight="bold" opacity="0.8">HWY 417</text>
      
      {/* Highway 5 to Gatineau */}
      <path 
        d="M 55% 48% L 55% 30% Q 55% 25%, 50% 20%" 
        fill="none" 
        stroke="#525252" 
        strokeWidth="3" 
        opacity="0.4"
      />
      
      {/* Airport area (bottom right) - CYOW */}
      <rect x="70%" y="78%" width="18%" height="14%" fill="#475569" opacity="0.5" rx="2" stroke="#94a3b8" strokeWidth="1" />
      <line x1="72%" y1="85%" x2="86%" y2="85%" stroke="#e2e8f0" strokeWidth="4" />
      <line x1="76%" y1="82%" x2="82%" y2="88%" stroke="#cbd5e1" strokeWidth="3" />
      {/* Runway lights */}
      <circle cx="72%" cy="85%" r="2" fill="#22c55e" />
      <circle cx="86%" cy="85%" r="2" fill="#ef4444" />
      <text x="79%" y="79%" textAnchor="middle" fill="#f8fafc" fontSize="9" fontWeight="bold">CYOW</text>
      <text x="79%" y="95%" textAnchor="middle" fill="#94a3b8" fontSize="7" fontWeight="bold">Ottawa Intl Airport</text>
      
      {/* Drone staging area - near Gatineau */}
      <rect x="60%" y="48%" width="10%" height="7%" fill="#0e7490" opacity="0.4" rx="2" stroke="#22d3ee" strokeWidth="2" strokeDasharray="4 2" />
      <text x="65%" y="53%" textAnchor="middle" fill="#22d3ee" fontSize="8" fontWeight="bold">DRONE BASE</text>
      
      {/* Elevation contours around crash area */}
      <ellipse cx="38%" cy="28%" rx="12%" ry="8%" fill="none" stroke="#4a5568" strokeWidth="0.5" opacity="0.3" />
      <ellipse cx="38%" cy="28%" rx="8%" ry="5%" fill="none" stroke="#4a5568" strokeWidth="0.5" opacity="0.4" />
    </svg>
  );
}

function GridPattern() {
  return (
    <svg className="absolute inset-0 w-full h-full">
      {/* Grid lines - aviation navigation style */}
      {[...Array(20)].map((_, i) => (
        <line
          key={`h${i}`}
          x1="0"
          y1={`${i * 5}%`}
          x2="100%"
          y2={`${i * 5}%`}
          stroke="#475569"
          strokeWidth={i % 4 === 0 ? "0.8" : "0.3"}
          opacity={i % 4 === 0 ? 0.4 : 0.2}
        />
      ))}
      {[...Array(20)].map((_, i) => (
        <line
          key={`v${i}`}
          x1={`${i * 5}%`}
          y1="0"
          x2={`${i * 5}%`}
          y2="100%"
          stroke="#475569"
          strokeWidth={i % 4 === 0 ? "0.8" : "0.3"}
          opacity={i % 4 === 0 ? 0.4 : 0.2}
        />
      ))}
    </svg>
  );
}

// Waypoint marker component - uses percentage-based positioning
function WaypointMarker({ xPct, yPct, label, type, active = false }: { 
  xPct: string; 
  yPct: string; 
  label: string;
  type: "drone" | "heli" | "target";
  active?: boolean;
}) {
  const colors = {
    drone: { fill: "#22d3ee", stroke: "#0e7490" },
    heli: { fill: "#3b82f6", stroke: "#1e40af" },
    target: { fill: "#f59e0b", stroke: "#d97706" },
  };
  
  return (
    <g>
      {/* Waypoint diamond */}
      <svg x={xPct} y={yPct} width="20" height="40" viewBox="-10 -10 20 40" overflow="visible">
        <polygon 
          points="0,-8 6,0 0,8 -6,0"
          fill={active ? colors[type].fill : "transparent"}
          stroke={colors[type].fill}
          strokeWidth="2"
        />
        {/* Active pulse ring */}
        {active && (
          <circle cx={0} cy={0} r="12" fill="none" stroke={colors[type].fill} strokeWidth="1" opacity="0.5">
            <animate attributeName="r" from="8" to="20" dur="1.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.6" to="0" dur="1.5s" repeatCount="indefinite" />
          </circle>
        )}
        {/* Label */}
        <text x={0} y={20} textAnchor="middle" fill={colors[type].fill} fontSize="10" fontFamily="monospace">{label}</text>
      </svg>
    </g>
  );
}

function FlightPaths({ compact }: { compact: boolean }) {
  return (
    <svg className="absolute inset-0 w-full h-full" style={{ overflow: "visible" }}>
      <defs>
        {/* Animated dash pattern for active paths */}
        <linearGradient id="dronePathGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="heliPathGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.2" />
        </linearGradient>
        {/* Arrow markers */}
        <marker id="arrowCyan" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#22d3ee" />
        </marker>
        <marker id="arrowBlue" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#3b82f6" />
        </marker>
        <marker id="arrowGreen" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#22c55e" />
        </marker>
      </defs>
      
      {/* ========== CRASH SITE - Primary target in Gatineau Park ========== */}
      <g>
        {/* Outer pulse ring */}
        <circle cx="38%" cy="28%" r="20" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 2">
          <animate attributeName="r" values="15;25;15" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />
        </circle>
        {/* Middle ring */}
        <circle cx="38%" cy="28%" r="12" fill="none" stroke="#ef4444" strokeWidth="1.5" opacity="0.6" />
        {/* Center marker */}
        <circle cx="38%" cy="28%" r="6" fill="#ef4444" opacity="0.9" />
        <circle cx="38%" cy="28%" r="3" fill="#fca5a5" />
        {/* Crash label */}
        <rect x="28%" y="32%" width="20%" height="5%" rx="2" fill="#1c1917" opacity="0.8" />
        <text x="38%" y="35.5%" textAnchor="middle" fill="#ef4444" fontSize="9" fontWeight="bold">CRASH SITE</text>
        <text x="38%" y="39%" textAnchor="middle" fill="#fca5a5" fontSize="7">45.4832N 75.9124W</text>
      </g>
      
      {/* ========== SEARCH AREA - Grid around crash site ========== */}
      <rect 
        x="25%" y="18%" width="30%" height="22%" 
        fill="#22d3ee" 
        fillOpacity="0.05"
        stroke="#22d3ee" 
        strokeWidth="2" 
        strokeDasharray="8 4"
        opacity="0.6"
      />
      <text x="27%" y="16%" fill="#22d3ee" fontSize="8" fontWeight="bold">SEARCH AREA ALPHA</text>
      
      {/* Searched coverage overlay (green tint for completed areas) */}
      <rect x="25%" y="18%" width="30%" height="8%" fill="#22c55e" opacity="0.15" />
      <text x="40%" y="23%" textAnchor="middle" fill="#22c55e" fontSize="7" opacity="0.8">72% COVERED</text>
      
      {/* ========== DRONE FLIGHT PATH - From staging to search pattern ========== */}
      {/* Drone completed path (from base to search area) */}
      <path
        d="M 64% 51% Q 55% 45%, 50% 38% L 55% 26%"
        fill="none"
        stroke="#22d3ee"
        strokeWidth="2"
        opacity="0.4"
      />
      
      {/* Drone search pattern - completed legs */}
      <path
        d="M 55% 26% L 27% 26% L 27% 30% L 53% 30%"
        fill="none"
        stroke="#22d3ee"
        strokeWidth="2"
        opacity="0.5"
      />
      
      {/* Drone current/active leg - animated */}
      <path
        d="M 53% 30% L 27% 34% L 27% 38%"
        fill="none"
        stroke="#22d3ee"
        strokeWidth="2.5"
        strokeDasharray="6 3"
        markerEnd="url(#arrowCyan)"
      >
        <animate attributeName="stroke-dashoffset" from="0" to="-18" dur="0.8s" repeatCount="indefinite" />
      </path>
      
      {/* Drone future path (planned) */}
      <path
        d="M 27% 38% L 53% 38%"
        fill="none"
        stroke="#22d3ee"
        strokeWidth="1"
        strokeDasharray="4 4"
        opacity="0.3"
      />
      
      {/* ========== HELICOPTER FLIGHT PATH - From CYOW to crash site ========== */}
      {/* Helicopter completed path (from airport) */}
      <path
        d="M 79% 85% Q 70% 75%, 60% 65% L 55% 55%"
        fill="none"
        stroke="#3b82f6"
        strokeWidth="2"
        opacity="0.4"
      />
      
      {/* Helicopter current/active path - animated */}
      <path
        d="M 55% 55% Q 50% 48%, 45% 42% L 42% 36%"
        fill="none"
        stroke="#3b82f6"
        strokeWidth="3"
        strokeDasharray="8 4"
        markerEnd="url(#arrowBlue)"
      >
        <animate attributeName="stroke-dashoffset" from="0" to="-24" dur="1.2s" repeatCount="indefinite" />
      </path>
      
      {/* Helicopter future path to LZ */}
      <path
        d="M 42% 36% L 38% 28% L 30% 34%"
        fill="none"
        stroke="#3b82f6"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        opacity="0.3"
      />
      
      {/* ========== HELICOPTER WAYPOINTS ========== */}
      <WaypointMarker xPct="79%" yPct="85%" label="CYOW" type="heli" />
      <WaypointMarker xPct="60%" yPct="65%" label="WP1" type="heli" />
      <WaypointMarker xPct="55%" yPct="55%" label="WP2" type="heli" />
      <WaypointMarker xPct="45%" yPct="42%" label="WP3" type="heli" active />
      <WaypointMarker xPct="38%" yPct="28%" label="CRASH" type="target" />
      
      {/* ========== DRONE WAYPOINTS ========== */}
      <WaypointMarker xPct="64%" yPct="51%" label="BASE" type="drone" />
      <WaypointMarker xPct="55%" yPct="26%" label="T1" type="drone" />
      <WaypointMarker xPct="27%" yPct="26%" label="T2" type="drone" />
      <WaypointMarker xPct="53%" yPct="30%" label="T3" type="drone" active />
      
      {/* ========== LANDING ZONES ========== */}
      {/* LZ Alpha - Primary, near crash site */}
      <g>
        <rect x="28%" y="32%" width="6%" height="4%" fill="#22c55e" opacity="0.25" stroke="#22c55e" strokeWidth="1.5" rx="1" />
        {/* H marking */}
        <text x="31%" y="35%" textAnchor="middle" fill="#22c55e" fontSize="10" fontWeight="bold">H</text>
        {/* Approach corridor arrow */}
        <path d="M 22% 34% L 28% 34%" fill="none" stroke="#22c55e" strokeWidth="2" markerEnd="url(#arrowGreen)">
          <animate attributeName="opacity" values="1;0.5;1" dur="1.5s" repeatCount="indefinite" />
        </path>
        <text x="31%" y="39%" textAnchor="middle" fill="#22c55e" fontSize="7" fontWeight="bold">LZ-ALPHA</text>
        <text x="31%" y="42%" textAnchor="middle" fill="#86efac" fontSize="6">Score: A | 2% slope</text>
      </g>
      
      {/* LZ Bravo - Alternate, clearing south */}
      <g>
        <rect x="18%" y="48%" width="5%" height="4%" fill="#3b82f6" opacity="0.2" stroke="#3b82f6" strokeWidth="1" rx="1" />
        <text x="20.5%" y="51%" textAnchor="middle" fill="#3b82f6" fontSize="8" fontWeight="bold">H</text>
        <text x="20.5%" y="55%" textAnchor="middle" fill="#3b82f6" fontSize="6">LZ-BRAVO</text>
        <text x="20.5%" y="58%" textAnchor="middle" fill="#93c5fd" fontSize="5">Score: B | 5% slope</text>
      </g>
      
      {/* ========== MISSION INFO OVERLAYS ========== */}
      {/* Distance line from helo to crash */}
      <g opacity="0.6">
        <line x1="50%" y1="48%" x2="38%" y2="28%" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 3" />
        <rect x="40%" y="36%" width="12%" height="4%" rx="2" fill="#1c1917" opacity="0.7" />
        <text x="46%" y="39%" textAnchor="middle" fill="#f59e0b" fontSize="8" fontFamily="monospace">4.2 NM | 320°</text>
      </g>
      
      {/* Coordination indicator - shows drone is ahead scouting */}
      {!compact && (
        <g>
          <rect x="3%" y="20%" width="18%" height="12%" rx="3" fill="#1c1917" opacity="0.85" stroke="#22d3ee" strokeWidth="1" />
          <text x="12%" y="24%" textAnchor="middle" fill="#22d3ee" fontSize="7" fontWeight="bold">COORDINATION</text>
          <text x="12%" y="28%" textAnchor="middle" fill="#a1a1aa" fontSize="6">Drone scanning ahead</text>
          <text x="12%" y="31%" textAnchor="middle" fill="#86efac" fontSize="6">LZ-A confirmed clear</text>
        </g>
      )}
      
      {/* Airspace deconfliction band */}
      {!compact && (
        <g opacity="0.4">
          <rect x="88%" y="15%" width="10%" height="35%" fill="none" stroke="#f59e0b" strokeWidth="1" strokeDasharray="4 2" />
          <text x="93%" y="33%" textAnchor="middle" fill="#f59e0b" fontSize="6" transform="rotate(90 93 33)">DRONE ALT BAND</text>
        </g>
      )}
    </svg>
  );
}

export function MissionMap({
  compact = false,
  showCoverage = true,
  showCandidates = true,
}: MapProps) {
  const { mission } = useMission();

  return (
    <div
      className={cn(
        "relative rounded-lg overflow-hidden",
        compact ? "h-48" : "flex-1 min-h-[400px]"
      )}
      style={{ backgroundColor: "#0f172a" }}
    >
      {/* Map background with terrain gradient */}
      <div 
        className="absolute inset-0" 
        style={{ 
          background: "linear-gradient(135deg, #0c1222 0%, #1e293b 50%, #0f172a 100%)" 
        }} 
      />

      {/* Terrain layer */}
      <TerrainLayer />

      {/* Grid overlay */}
      <GridPattern />

      {/* Flight paths, waypoints, search areas - all in SVG */}
      <FlightPaths compact={compact} />

      {/* Helicopter position - en route from CYOW to crash site */}
      <HelicopterIcon 
        heading={320} 
        x={50} 
        y={48}
      />

      {/* Drone position - executing search pattern in Gatineau Park */}
      <DroneIcon
        heading={270}
        mode="search"
        x={45}
        y={30}
      />

      {/* Compass rose */}
      <div className="absolute top-3 right-3 flex flex-col items-center gap-1">
        <div className="w-12 h-12 rounded-full backdrop-blur border border-cyan-500/30 flex items-center justify-center" style={{ backgroundColor: "rgba(15, 23, 42, 0.9)" }}>
          <svg viewBox="0 0 40 40" className="w-10 h-10">
            <polygon points="20,4 16,16 20,14 24,16" fill="#22d3ee" />
            <polygon points="20,36 16,24 20,26 24,24" fill="#64748b" />
            <polygon points="4,20 16,16 14,20 16,24" fill="#64748b" />
            <polygon points="36,20 24,16 26,20 24,24" fill="#64748b" />
            <circle cx="20" cy="20" r="3" fill="#0e7490" />
            <text x="20" y="10" textAnchor="middle" fill="#22d3ee" fontSize="6" fontWeight="bold">N</text>
          </svg>
        </div>
        <span className="text-[9px] font-mono text-muted-foreground">HDG 045</span>
      </div>

      {/* Scale indicator */}
      {!compact && (
        <div className="absolute bottom-3 left-3 flex items-center gap-2 backdrop-blur rounded px-2 py-1 border border-slate-600/50" style={{ backgroundColor: "rgba(15, 23, 42, 0.9)" }}>
          <div className="flex items-center gap-1">
            <div className="w-8 h-0.5 bg-cyan-400" />
            <div className="w-0.5 h-2 bg-cyan-400" />
          </div>
          <span className="text-[10px] font-mono text-cyan-300">500m</span>
        </div>
      )}

      {/* Status bar */}
      {!compact && (
        <div className="absolute bottom-3 right-3 flex gap-2">
          <div className="backdrop-blur rounded px-2 py-1 border border-cyan-500/30" style={{ backgroundColor: "rgba(15, 23, 42, 0.9)" }}>
            <div className="text-[10px] flex items-center gap-1">
              <span className="text-slate-400">DRONE</span>
              <span className="font-mono text-cyan-400">{mission.drone.position.altitude}ft</span>
            </div>
          </div>
          <div className="backdrop-blur rounded px-2 py-1 border border-blue-500/30" style={{ backgroundColor: "rgba(15, 23, 42, 0.9)" }}>
            <div className="text-[10px] flex items-center gap-1">
              <span className="text-slate-400">HELO</span>
              <span className="font-mono text-blue-400">1200ft</span>
            </div>
          </div>
        </div>
      )}

      {/* Mission time */}
      {!compact && (
        <div className="absolute top-3 left-3 backdrop-blur rounded px-2 py-1 border border-emerald-500/30" style={{ backgroundColor: "rgba(15, 23, 42, 0.9)" }}>
          <div className="text-[10px] font-mono">
            <span className="text-slate-400">T+ </span>
            <span className="text-emerald-400">00:18:42</span>
          </div>
        </div>
      )}
    </div>
  );
}
