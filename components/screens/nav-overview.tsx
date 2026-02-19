"use client";

import { useMission } from "@/lib/mission-context";
import { MapWrapper } from "@/components/map-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { Layers, MapPin, Target, Navigation, Plane, ChevronRight, AlertTriangle, Radio, FileText } from "lucide-react";
import type { MissionPhase } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AircraftStatusPanel } from "@/components/aircraft-status-overlay";
import { FlightPlanPanel } from "@/components/flight-plan-panel";
import { EvidenceCarousel } from "@/components/evidence-carousel";

// Phase display configuration
const PHASE_CONFIG: Record<MissionPhase, { label: string; shortLabel: string; color: string; bgColor: string }> = {
  briefing: { label: "Mission Brief", shortLabel: "BRIEF", color: "#64748b", bgColor: "rgba(100, 116, 139, 0.2)" },
  launch: { label: "Aircraft Launch", shortLabel: "LAUNCH", color: "#f59e0b", bgColor: "rgba(245, 158, 11, 0.2)" },
  transit: { label: "Transit to Area", shortLabel: "TRANSIT", color: "#3b82f6", bgColor: "rgba(59, 130, 246, 0.2)" },
  search: { label: "Search Pattern", shortLabel: "SEARCH", color: "#22d3ee", bgColor: "rgba(34, 211, 238, 0.2)" },
  "crash-located": { label: "Crash Located", shortLabel: "LOCATED", color: "#ef4444", bgColor: "rgba(239, 68, 68, 0.2)" },
  "lz-scan": { label: "LZ Scanning", shortLabel: "LZ SCAN", color: "#8b5cf6", bgColor: "rgba(139, 92, 246, 0.2)" },
  approach: { label: "Final Approach", shortLabel: "APPROACH", color: "#f59e0b", bgColor: "rgba(245, 158, 11, 0.2)" },
  landing: { label: "Landing", shortLabel: "LANDING", color: "#22c55e", bgColor: "rgba(34, 197, 94, 0.2)" },
  "mission-complete": { label: "Mission Complete", shortLabel: "COMPLETE", color: "#22c55e", bgColor: "rgba(34, 197, 94, 0.2)" },
};

const PHASE_ORDER: MissionPhase[] = ["briefing", "launch", "transit", "search", "crash-located", "lz-scan", "approach", "landing", "mission-complete"];

export function NavOverviewScreen() {
  const { mission, setCurrentScreen } = useMission();
  const [showCoverage, setShowCoverage] = useState(true);
  const [showCandidates, setShowCandidates] = useState(true);
  const [showFlightPlan, setShowFlightPlan] = useState(false);

  const currentPhaseConfig = PHASE_CONFIG[mission.phase] || PHASE_CONFIG.search;
  const currentPhaseIndex = PHASE_ORDER.indexOf(mission.phase);

  return (
    <div className="flex flex-col h-full">
      {/* Phase Progress Strip */}
      <div 
        className="px-2 sm:px-4 py-2 border-b border-slate-700/80" 
        style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
      >
        <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-hide">
          {PHASE_ORDER.slice(0, 6).map((phase, index) => {
            const config = PHASE_CONFIG[phase];
            const isActive = phase === mission.phase;
            const isCompleted = index < currentPhaseIndex;
            
            return (
              <div key={phase} className="flex items-center">
                <div 
                  className={`px-2 py-1 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive ? 'ring-1' : ''
                  }`}
                  style={{ 
                    backgroundColor: isActive ? config.bgColor : isCompleted ? 'rgba(34, 197, 94, 0.1)' : 'rgba(51, 65, 85, 0.3)',
                    color: isActive ? config.color : isCompleted ? '#22c55e' : '#64748b',
                    borderColor: isActive ? config.color : 'transparent',
                    ringColor: isActive ? config.color : 'transparent',
                  }}
                >
                  {config.shortLabel}
                </div>
                {index < 5 && (
                  <ChevronRight className="w-3 h-3 text-slate-600 mx-0.5 flex-shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Map layer toggles - responsive */}
      <div 
        className="px-2 sm:px-4 py-2 border-b border-slate-700/80" 
        style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          {/* Layer toggles */}
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-1.5">
              <Switch
                id="coverage"
                checked={showCoverage}
                onCheckedChange={setShowCoverage}
                className="scale-75 data-[state=checked]:bg-cyan-600"
              />
              <label htmlFor="coverage" className="text-[11px] sm:text-xs text-slate-300 font-medium">
                Coverage
              </label>
            </div>
            <div className="flex items-center gap-1.5">
              <Switch
                id="candidates"
                checked={showCandidates}
                onCheckedChange={setShowCandidates}
                className="scale-75 data-[state=checked]:bg-cyan-600"
              />
              <label htmlFor="candidates" className="text-[11px] sm:text-xs text-slate-300 font-medium">
                Markers
              </label>
            </div>
          </div>
          
          {/* Status badges - responsive */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {mission.crashCandidates.length > 0 && (
              <Badge className="text-[10px] sm:text-xs py-0.5 px-1.5 sm:px-2 bg-red-500/20 text-red-400 border border-red-500/40 font-semibold">
                <Target className="w-3 h-3 mr-0.5 sm:mr-1" />
                <span className="hidden sm:inline">{mission.crashCandidates.length} </span>Crash
              </Badge>
            )}
            {mission.lzCandidates.length > 0 && (
              <Badge className="text-[10px] sm:text-xs py-0.5 px-1.5 sm:px-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-semibold">
                <MapPin className="w-3 h-3 mr-0.5 sm:mr-1" />
                <span className="hidden sm:inline">{mission.lzCandidates.length} </span>LZ
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Obstacles Warning - Compact Strip (moved from removed waypoint panel) */}
      {!mission.phase.includes("briefing") && mission.obstacles && mission.obstacles.length > 0 && (
        <div 
          className="px-2 sm:px-4 py-1.5 border-b border-slate-700/80" 
          style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span className="text-[11px] text-amber-400 font-medium">
              {mission.obstacles.length} obstacle(s) on route
            </span>
            <div className="flex gap-1 ml-auto">
              {mission.obstacles.slice(0, 3).map((obs, i) => (
                <span key={obs.id} className="text-[9px] font-mono bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">
                  {obs.type.toUpperCase()}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Marked crash sites alert strip */}
      {!mission.phase.includes("briefing") && mission.markedCrashSites && mission.markedCrashSites.length > 0 && !mission.crashSiteConfirmed && (
        <div 
          className="px-2 sm:px-4 py-1.5 border-b border-red-500/30" 
          style={{ backgroundColor: "rgba(127, 29, 29, 0.3)" }}
        >
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-red-400 animate-pulse" />
            <span className="text-[11px] text-red-400 font-medium">
              {mission.markedCrashSites.length} crash site(s) marked - Review to confirm
            </span>
            <Button
              variant="outline"
              size="sm"
              className="ml-auto h-6 text-[10px] bg-transparent border-red-500/50 text-red-400 hover:bg-red-500/10"
              onClick={() => setCurrentScreen("evidence")}
            >
              Review
            </Button>
          </div>
        </div>
      )}

      {/* Main Map + Evidence Carousel area */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Map */}
        <div className="flex-1 relative min-h-0">
          <MapWrapper showCoverage={showCoverage} showCandidates={showCandidates} />

          {/* ForeFlight-style Aircraft Status Overlays */}
          <AircraftStatusPanel />

          {/* Flight Plan Panel (FMS) */}
          {showFlightPlan && (
            <FlightPlanPanel onClose={() => setShowFlightPlan(false)} />
          )}
        </div>

        {/* Evidence Carousel - appears above summary bar when drone images exist */}
        {mission.evidenceQueue.length > 0 && (
          <EvidenceCarousel />
        )}
      </div>

      {/* Mission summary bar - responsive */}
      <div 
        className="px-2 sm:px-4 py-2 sm:py-3 border-t border-slate-700/80" 
        style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
      >
        {/* Mobile layout */}
        <div className="sm:hidden">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Plane className="w-3.5 h-3.5 text-blue-400" />
                <span className="text-[11px] font-mono text-blue-300">{mission.helicopter?.callsign || 'ORNGE-01'}</span>
              </div>
              <div className="flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-[11px] font-mono text-cyan-300">SCOUT-1</span>
              </div>
            </div>
            <div className="text-[11px]">
              <span className="text-slate-400">ETA </span>
              <span className="font-mono text-amber-400 font-bold">4 min</span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full h-9 text-xs text-cyan-400 border-cyan-500/40 hover:bg-cyan-500/10 bg-transparent"
            onClick={() => setCurrentScreen("execute")}
          >
            <Layers className="w-4 h-4 mr-2" />
            Open Live Execution View
          </Button>
        </div>
        
        {/* Desktop layout */}
        <div className="hidden sm:flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shadow-lg shadow-blue-500/50" />
                <Plane className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <span className="text-slate-400 text-xs">{mission.helicopter?.callsign || 'ORNGE-01'}</span>
                <span className="font-mono text-blue-300 text-xs ml-2">
                  {mission.helicopter?.position.lat.toFixed(3)}N {Math.abs(mission.helicopter?.position.lng || 0).toFixed(3)}W
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse shadow-lg shadow-cyan-500/50" />
                <Navigation className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <span className="text-slate-400 text-xs">SCOUT-1</span>
                <span className="font-mono text-cyan-300 text-xs ml-2">
                  {mission.drone?.position.lat.toFixed(3)}N {Math.abs(mission.drone?.position.lng || 0).toFixed(3)}W
                </span>
              </div>
            </div>
            <div className="text-xs border-l border-slate-700 pl-4">
              <span className="text-slate-400">ETA to crash </span>
              <span className="font-mono text-amber-400 font-bold text-sm">4:12</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "h-8 text-xs border-emerald-500/40 hover:bg-emerald-500/10 bg-transparent",
                showFlightPlan ? "text-emerald-400 bg-emerald-500/10" : "text-emerald-400"
              )}
              onClick={() => setShowFlightPlan(!showFlightPlan)}
            >
              <FileText className="w-4 h-4 mr-1.5" />
              FMS
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs text-cyan-400 border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-300 bg-transparent"
              onClick={() => setCurrentScreen("execute")}
            >
              <Layers className="w-4 h-4 mr-1.5" />
              Live View
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
