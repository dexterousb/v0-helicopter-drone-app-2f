"use client";

import { useMission } from "@/lib/mission-context";
import { Button } from "@/components/ui/button";
import { Target, Images, Shield, Play, FastForward, CheckCircle, Camera, MapPin, Navigation, Radar, MousePointer, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export function QuickActionDock() {
  const {
    mission,
    setCurrentScreen,
    currentScreen,
    startTask,
    setOverlayMinimized,
    overlayMinimized,
    advancePhase,
    confirmCrashSite,
    simulateTransit,
    startSearchPhase,
    triggerImageReview,
    markCrashSite,
    confirmMarkedCrashSite,
    addObstacle,
    selectLandingZone,
    pilotInteractionMode,
    setPilotInteractionMode,
    droneArrivesSearchArea,
    searchComplete,
    imagesReadyForReview,
    selectLZAndRouteHelicopter,
    confirmHelicopterLanding,
  } = useMission();

  const pendingReviews = mission.evidenceQueue.filter((e) => !e.verdict).length;
  const isBriefing = mission.phase === "briefing";
  const isLaunch = mission.phase === "launch";
  
  const screenLabels: Record<string, string> = {
    nav: "NAV",
    tasking: "TASK",
    execute: "LIVE",
    evidence: "REVIEW",
  };

  // During briefing phase, show minimal dock
  if (isBriefing) {
    return (
      <div 
        className="backdrop-blur border-t border-slate-700/80 px-2 sm:px-4 py-2 sm:py-3 safe-area-bottom" 
        style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
      >
        <div className="flex items-center justify-center">
          <div className="text-xs text-slate-400 font-mono">
            Complete pre-flight checks to enable mission launch
          </div>
        </div>
      </div>
    );
  }

  // During launch phase, show launch progress
  if (isLaunch) {
    return (
      <div 
        className="backdrop-blur border-t border-slate-700/80 px-2 sm:px-4 py-2 sm:py-3 safe-area-bottom" 
        style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
      >
        <div className="flex items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-emerald-400 font-mono">LAUNCH IN PROGRESS</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="backdrop-blur border-t border-slate-700/80 px-2 sm:px-4 py-2 sm:py-3 safe-area-bottom" 
      style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
    >
      <div className="flex items-center gap-2 sm:gap-3">
        {/* TASK Button */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant={currentScreen === "tasking" ? "default" : "outline"}
              className={cn(
                "flex-1 h-12 sm:h-14 flex flex-col gap-0.5 touch-target",
                currentScreen === "tasking" 
                  ? "bg-amber-600 hover:bg-amber-700 text-white border-amber-500" 
                  : "border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white bg-transparent"
              )}
            >
              <Target className="w-5 h-5" />
              <span className="text-[10px] sm:text-xs font-semibold">TASK</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-72 bg-slate-900 border-slate-700">
            {/* Phase-specific actions header */}
            <div className="px-2 py-1.5 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
              Phase: {mission.phase}
            </div>
            <DropdownMenuSeparator className="bg-slate-700" />
            
            {/* Launch phase - start transit */}
            {mission.phase === "launch" && (
              <>
                <DropdownMenuItem 
                  onClick={() => simulateTransit()}
                  className="text-cyan-400 hover:text-cyan-300 hover:bg-slate-800"
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  Begin Transit to Search Area
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-slate-700" />
              </>
            )}
            
            {/* Transit phase - drone auto-starts search when arriving */}
            {mission.phase === "transit" && (
              <>
                <DropdownMenuItem 
                  onClick={() => droneArrivesSearchArea()}
                  className="text-cyan-400 hover:text-cyan-300 hover:bg-slate-800"
                >
                  <FastForward className="w-4 h-4 mr-2" />
                  Drone Arrives at Search Area (Auto-Start)
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-slate-700" />
              </>
            )}
            
            {/* Search phase - auto complete and image review */}
            {mission.phase === "search" && (
              <>
                <DropdownMenuItem 
                  onClick={() => searchComplete()}
                  className="text-amber-400 hover:text-amber-300 hover:bg-slate-800"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Complete Search (Auto-Send Images)
                </DropdownMenuItem>
                {mission.evidenceQueue.length > 0 && (
                  <DropdownMenuItem 
                    onClick={() => setCurrentScreen("evidence")}
                    className="text-red-400 hover:text-red-300 hover:bg-slate-800"
                  >
                    <Images className="w-4 h-4 mr-2" />
                    Review Images ({mission.evidenceQueue.filter(e => !e.verdict).length} pending)
                  </DropdownMenuItem>
                )}
                {mission.markedCrashSites.length > 0 && (
                  <>
                    <DropdownMenuSeparator className="bg-slate-700" />
                    <div className="px-2 py-1 text-[10px] text-slate-400">
                      {mission.markedCrashSites.length} sites marked - confirm to proceed
                    </div>
                    {mission.markedCrashSites.filter(s => !s.confirmed).map(site => (
                      <DropdownMenuItem 
                        key={site.id}
                        onClick={() => confirmMarkedCrashSite(site.id)}
                        className="text-red-400 hover:text-red-300 hover:bg-slate-800"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Confirm Site at {site.lat.toFixed(3)}N
                      </DropdownMenuItem>
                    ))}
                  </>
                )}
                <DropdownMenuSeparator className="bg-slate-700" />
              </>
            )}
            
            {/* Crash located - LZ scan and helicopter approach */}
            {mission.phase === "crash-located" && (
              <>
                <DropdownMenuItem 
                  onClick={() => {
                    startTask("lz-scan");
                    advancePhase();
                  }}
                  className="text-purple-400 hover:text-purple-300 hover:bg-slate-800"
                >
                  <Radar className="w-4 h-4 mr-2" />
                  Drone: Start LZ Scan
                </DropdownMenuItem>
                {mission.lzCandidates.length > 0 && (
                  <>
                    <div className="px-2 py-1 text-[10px] text-slate-400">
                      Select LZ for helicopter approach:
                    </div>
                    {mission.lzCandidates.map(lz => (
                      <DropdownMenuItem 
                        key={lz.id}
                        onClick={() => selectLandingZone(lz.id)}
                        className={cn(
                          "hover:bg-slate-800",
                          lz.score === "A" ? "text-emerald-400 hover:text-emerald-300" :
                          lz.score === "B" ? "text-blue-400 hover:text-blue-300" :
                          "text-amber-400 hover:text-amber-300"
                        )}
                      >
                        <MapPin className="w-4 h-4 mr-2" />
                        {lz.name} (Score: {lz.score})
                      </DropdownMenuItem>
                    ))}
                  </>
                )}
                <DropdownMenuSeparator className="bg-slate-700" />
              </>
            )}
            
            {/* LZ Scan phase - select LZ and route helicopter */}
            {mission.phase === "lz-scan" && (
              <>
                <DropdownMenuItem 
                  onClick={() => startTask("inspect")}
                  className="text-cyan-400 hover:text-cyan-300 hover:bg-slate-800"
                >
                  <Target className="w-4 h-4 mr-2" />
                  Drone: Orbit for Obstacles
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => {
                    addObstacle({
                      lat: mission.confirmedCrashCoords?.lat ? mission.confirmedCrashCoords.lat + 0.002 : 45.48,
                      lng: mission.confirmedCrashCoords?.lng ? mission.confirmedCrashCoords.lng - 0.003 : -75.91,
                      type: "wire",
                      altitude: 50,
                      radius: 150,
                      detectedBy: "drone",
                    });
                  }}
                  className="text-amber-400 hover:text-amber-300 hover:bg-slate-800"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Simulate Obstacle Detection
                </DropdownMenuItem>
                {mission.lzCandidates.length > 0 && (
                  <>
                    <DropdownMenuSeparator className="bg-slate-700" />
                    <div className="px-2 py-1 text-[10px] text-slate-400">
                      Select LZ - Drone recommends best route:
                    </div>
                    {mission.lzCandidates.map((lz, i) => {
                      const isRecommended = i === 0 || lz.score === "A";
                      return (
                        <DropdownMenuItem 
                          key={lz.id}
                          onClick={() => selectLZAndRouteHelicopter(lz.id)}
                          className={cn(
                            "hover:bg-slate-800",
                            mission.selectedLZ === lz.id ? "bg-slate-800 text-emerald-400" :
                            lz.score === "A" ? "text-emerald-400 hover:text-emerald-300" :
                            lz.score === "B" ? "text-blue-400 hover:text-blue-300" :
                            "text-amber-400 hover:text-amber-300"
                          )}
                        >
                          <MapPin className="w-4 h-4 mr-2" />
                          {lz.name} (Score: {lz.score}) {isRecommended ? "- RECOMMENDED" : ""}
                        </DropdownMenuItem>
                      );
                    })}
                  </>
                )}
                <DropdownMenuSeparator className="bg-slate-700" />
              </>
            )}
            
            {/* Approach phase - helicopter landing */}
            {mission.phase === "approach" && (
              <>
                <DropdownMenuItem 
                  onClick={() => confirmHelicopterLanding()}
                  className="text-emerald-400 hover:text-emerald-300 hover:bg-slate-800"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Confirm Helicopter Landing
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => startTask("relay")}
                  className="text-cyan-400 hover:text-cyan-300 hover:bg-slate-800"
                >
                  <Radar className="w-4 h-4 mr-2" />
                  Drone: Relay Orbit Mode
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-slate-700" />
              </>
            )}
            
            {/* Pilot Map Interaction */}
            <div className="px-2 py-1 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
              Pilot Map Controls
            </div>
            <DropdownMenuItem 
              onClick={() => setPilotInteractionMode(pilotInteractionMode === "search-area" ? "none" : "search-area")}
              className={cn(
                "hover:bg-slate-800",
                pilotInteractionMode === "search-area" ? "text-amber-400 bg-amber-500/10" : "text-amber-300"
              )}
            >
              <MousePointer className="w-4 h-4 mr-2" />
              {pilotInteractionMode === "search-area" ? "Cancel Selection" : "Define Search Area"}
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => setPilotInteractionMode(pilotInteractionMode === "drone-waypoint" ? "none" : "drone-waypoint")}
              className={cn(
                "hover:bg-slate-800",
                pilotInteractionMode === "drone-waypoint" ? "text-cyan-400 bg-cyan-500/10" : "text-cyan-300"
              )}
            >
              <Plus className="w-4 h-4 mr-2" />
              {pilotInteractionMode === "drone-waypoint" ? "Cancel" : "Add Drone Waypoint"}
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => setPilotInteractionMode(pilotInteractionMode === "heli-waypoint" ? "none" : "heli-waypoint")}
              className={cn(
                "hover:bg-slate-800",
                pilotInteractionMode === "heli-waypoint" ? "text-blue-400 bg-blue-500/10" : "text-blue-300"
              )}
            >
              <Plus className="w-4 h-4 mr-2" />
              {pilotInteractionMode === "heli-waypoint" ? "Cancel" : "Add Heli Waypoint"}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-slate-700" />
            
            {/* Common actions */}
            <div className="px-2 py-1 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
              Drone Commands
            </div>
            <DropdownMenuItem 
              onClick={() => startTask("search")}
              className="text-slate-300 hover:text-white hover:bg-slate-800"
            >
              Start Search Pattern
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => startTask("relay")}
              className="text-slate-300 hover:text-white hover:bg-slate-800"
            >
              Relay Orbit Mode
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* REVIEW Button */}
        <Button
          variant={currentScreen === "evidence" ? "default" : "outline"}
          className={cn(
            "flex-1 h-12 sm:h-14 flex flex-col gap-0.5 relative touch-target",
            currentScreen === "evidence" 
              ? "bg-red-600 hover:bg-red-700 text-white border-red-500" 
              : "border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white bg-transparent"
          )}
          onClick={() => setCurrentScreen("evidence")}
        >
          <Images className="w-5 h-5" />
          <span className="text-[10px] sm:text-xs font-semibold">REVIEW</span>
          {pendingReviews > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-amber-400 text-slate-900 text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-lg shadow-amber-400/50 animate-pulse">
              {pendingReviews}
            </span>
          )}
        </Button>

        {/* SAFE Button */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "flex-1 h-12 sm:h-14 flex flex-col gap-0.5 touch-target",
                mission.drone.mode === "hold" || mission.drone.mode === "rtb"
                  ? "bg-amber-500/20 border-amber-500 text-amber-400"
                  : "border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white bg-transparent"
              )}
            >
              <Shield className="w-5 h-5" />
              <span className="text-[10px] sm:text-xs font-semibold">SAFE</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-slate-900 border-slate-700">
            <DropdownMenuItem
              onClick={() => setOverlayMinimized(!overlayMinimized)}
              className="text-slate-300 hover:text-white hover:bg-slate-800"
            >
              {overlayMinimized ? "Expand Overlay" : "Minimize Overlay"}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-slate-700" />
            <DropdownMenuItem
              onClick={() => startTask("search")}
              className="text-amber-400 hover:text-amber-300 hover:bg-slate-800"
            >
              Hold / Loiter
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => startTask("rtb")}
              className="text-amber-400 hover:text-amber-300 hover:bg-slate-800"
            >
              RTB - Return to Base
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-slate-700" />
            <DropdownMenuItem className="text-red-400 hover:text-red-300 hover:bg-slate-800 font-medium">
              ABORT MISSION
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Screen Navigation - pill style indicators */}
      <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-2 sm:mt-3">
        {(["nav", "tasking", "execute", "evidence"] as const).map((screen) => {
          const colors: Record<string, string> = {
            nav: "bg-cyan-500",
            tasking: "bg-amber-500",
            execute: "bg-emerald-500",
            evidence: "bg-red-500",
          };
          return (
            <button
              key={screen}
              onClick={() => setCurrentScreen(screen)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                currentScreen === screen
                  ? `w-6 sm:w-8 ${colors[screen]} shadow-lg`
                  : "w-1.5 sm:w-2 bg-slate-600 hover:bg-slate-500"
              )}
              aria-label={`Go to ${screenLabels[screen]} screen`}
            />
          );
        })}
      </div>
    </div>
  );
}
