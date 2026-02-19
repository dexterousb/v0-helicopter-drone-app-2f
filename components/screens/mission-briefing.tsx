"use client";

import { useMission } from "@/lib/mission-context";
import { MapWrapper } from "@/components/map-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";
import {
  Plane,
  MapPin,
  Radio,
  CheckCircle2,
  Circle,
  Navigation,
  Target,
  Settings,
  Play,
  AlertTriangle,
  Battery,
  Wifi,
  Satellite,
  Grid3X3,
  Expand,
  MousePointer,
  Plus,
} from "lucide-react";
import type { SearchPattern } from "@/lib/types";

export function MissionBriefingScreen() {
  const {
    mission,
    setSearchArea,
    setDroneConfig,
    confirmPreflightCheck,
    confirmDataLink,
    launchMission,
    pilotInteractionMode,
    setPilotInteractionMode,
  } = useMission();

  const [selectedPattern, setSelectedPattern] = useState<SearchPattern>(
    mission.missionPlan?.droneConfig.searchPattern || "grid"
  );
  const [searchAltitude, setSearchAltitude] = useState(
    mission.missionPlan?.droneConfig.searchAltitude || 400
  );
  const [searchRadius, setSearchRadius] = useState(
    mission.missionPlan?.searchBox.radius || 800
  );

  const canLaunch =
    mission.droneReady && mission.helicopterReady && mission.dataLinkConfirmed;

  const handlePatternChange = (pattern: SearchPattern) => {
    setSelectedPattern(pattern);
    setDroneConfig({ searchPattern: pattern, searchAltitude });
  };

  const handleAltitudeChange = (value: number[]) => {
    setSearchAltitude(value[0]);
    setDroneConfig({ searchPattern: selectedPattern, searchAltitude: value[0] });
  };

  const handleRadiusChange = (value: number[]) => {
    setSearchRadius(value[0]);
    if (mission.initialCrashCoords) {
      setSearchArea(mission.initialCrashCoords, value[0]);
    }
  };

  return (
    <div className="flex flex-col h-full lg:flex-row">
      {/* Left Panel - Mission Planning */}
      <div
        className="w-full lg:w-[400px] flex-shrink-0 overflow-y-auto border-r border-slate-700/50"
        style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
      >
        {/* Mission Brief Header */}
        <div className="p-4 border-b border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">SAR MISSION BRIEF</h2>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Large aircraft missing over Gatineau Park. Initial coordinates from
            Mission Control. Deploy SCOUT-1 drone for search, ORNGE-01 on
            standby for rescue operations.
          </p>
        </div>

        {/* Initial Crash Coordinates - Pilot can define on map */}
        <div className="p-4 border-b border-slate-700/50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-red-400" />
              <h3 className="text-sm font-semibold text-white">
                Search Area Center
              </h3>
            </div>
            <Button
              size="sm"
              variant={pilotInteractionMode === "search-area" ? "default" : "outline"}
              className={`text-xs h-7 ${pilotInteractionMode === "search-area" ? "bg-amber-600 hover:bg-amber-500" : "bg-transparent"}`}
              onClick={() => setPilotInteractionMode(pilotInteractionMode === "search-area" ? "none" : "search-area")}
            >
              <MousePointer className="w-3 h-3 mr-1" />
              {pilotInteractionMode === "search-area" ? "Cancel" : "Define on Map"}
            </Button>
          </div>
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-red-300">Search Center:</span>
              <Badge variant="outline" className="text-red-400 border-red-500/50">
                PILOT DEFINED
              </Badge>
            </div>
            <div className="mt-2 font-mono text-lg text-red-400">
              {mission.initialCrashCoords?.lat.toFixed(4)}N{" "}
              {Math.abs(mission.initialCrashCoords?.lng || 0).toFixed(4)}W
            </div>
            {pilotInteractionMode === "search-area" && (
              <div className="mt-2 text-[10px] text-amber-400 animate-pulse">
                Click on the map to set search area center...
              </div>
            )}
          </div>
        </div>

        {/* Add Drone Waypoints */}
        <div className="p-4 border-b border-slate-700/50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">
                Drone Waypoints
              </h3>
            </div>
            <Button
              size="sm"
              variant={pilotInteractionMode === "drone-waypoint" ? "default" : "outline"}
              className={`text-xs h-7 ${pilotInteractionMode === "drone-waypoint" ? "bg-cyan-600 hover:bg-cyan-500" : "bg-transparent"}`}
              onClick={() => setPilotInteractionMode(pilotInteractionMode === "drone-waypoint" ? "none" : "drone-waypoint")}
            >
              <Plus className="w-3 h-3 mr-1" />
              {pilotInteractionMode === "drone-waypoint" ? "Cancel" : "Add Waypoint"}
            </Button>
          </div>
          <div className="space-y-1">
            {mission.missionPlan?.droneFlightPlan.waypoints.map((wp, i) => (
              <div
                key={wp.id}
                className="flex items-center justify-between text-xs px-2 py-1.5 bg-slate-800/50 rounded"
              >
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 flex items-center justify-center rounded bg-cyan-500/20 text-cyan-400 text-[10px] font-bold">
                    {i + 1}
                  </span>
                  <span className="text-slate-300">{wp.name}</span>
                </div>
                <span className="text-slate-500 font-mono text-[10px]">
                  {wp.lat.toFixed(3)}N
                </span>
              </div>
            ))}
          </div>
          {pilotInteractionMode === "drone-waypoint" && (
            <div className="mt-2 text-[10px] text-cyan-400 animate-pulse">
              Click on the map to add waypoint...
            </div>
          )}
        </div>

        {/* Search Configuration */}
        <div className="p-4 border-b border-slate-700/50">
          <div className="flex items-center gap-2 mb-3">
            <Settings className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-white">
              Drone Search Configuration
            </h3>
          </div>

          {/* Search Pattern Selection */}
          <div className="mb-4">
            <Label className="text-xs text-slate-400 mb-2 block">
              Search Pattern
            </Label>
            <RadioGroup
              value={selectedPattern}
              onValueChange={(v) => handlePatternChange(v as SearchPattern)}
              className="grid grid-cols-2 gap-2"
            >
              <div
                className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all ${
                  selectedPattern === "grid"
                    ? "bg-cyan-500/20 border-cyan-500/50"
                    : "bg-slate-800/50 border-slate-700/50 hover:border-slate-600"
                }`}
                onClick={() => handlePatternChange("grid")}
              >
                <RadioGroupItem value="grid" id="grid" />
                <Grid3X3 className="w-4 h-4 text-cyan-400" />
                <Label htmlFor="grid" className="text-xs text-slate-200 cursor-pointer">
                  Grid
                </Label>
              </div>
              <div
                className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all ${
                  selectedPattern === "expanding-square"
                    ? "bg-cyan-500/20 border-cyan-500/50"
                    : "bg-slate-800/50 border-slate-700/50 hover:border-slate-600"
                }`}
                onClick={() => handlePatternChange("expanding-square")}
              >
                <RadioGroupItem value="expanding-square" id="expanding" />
                <Expand className="w-4 h-4 text-cyan-400" />
                <Label htmlFor="expanding" className="text-xs text-slate-200 cursor-pointer">
                  Expanding
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Search Altitude */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <Label className="text-xs text-slate-400">Search Altitude</Label>
              <span className="text-xs font-mono text-cyan-400">
                {searchAltitude} ft AGL
              </span>
            </div>
            <Slider
              value={[searchAltitude]}
              onValueChange={handleAltitudeChange}
              min={200}
              max={600}
              step={50}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>200 ft</span>
              <span>600 ft</span>
            </div>
          </div>

          {/* Search Radius */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-xs text-slate-400">Search Radius</Label>
              <span className="text-xs font-mono text-cyan-400">
                {searchRadius} m
              </span>
            </div>
            <Slider
              value={[searchRadius]}
              onValueChange={handleRadiusChange}
              min={400}
              max={2000}
              step={100}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>400 m</span>
              <span>2000 m</span>
            </div>
          </div>
        </div>

        {/* Pre-Flight Checks */}
        <div className="p-4 border-b border-slate-700/50">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">
              Pre-Flight Checks
            </h3>
          </div>

          <div className="space-y-2">
            {/* Drone Check */}
            <div
              className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                mission.droneReady
                  ? "bg-emerald-500/10 border-emerald-500/30"
                  : "bg-slate-800/50 border-slate-700/50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                  <Plane className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">SCOUT-1</div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <Battery className="w-3 h-3" /> 100%
                    <Satellite className="w-3 h-3 ml-1" /> 98%
                    <Wifi className="w-3 h-3 ml-1" /> -45dBm
                  </div>
                </div>
              </div>
              {mission.droneReady ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs h-7 bg-transparent"
                  onClick={() => confirmPreflightCheck("drone")}
                >
                  Verify
                </Button>
              )}
            </div>

            {/* Helicopter Check */}
            <div
              className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                mission.helicopterReady
                  ? "bg-emerald-500/10 border-emerald-500/30"
                  : "bg-slate-800/50 border-slate-700/50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <Navigation className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">ORNGE-01</div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <Battery className="w-3 h-3" /> 100%
                    <MapPin className="w-3 h-3 ml-1" /> CYOW
                  </div>
                </div>
              </div>
              {mission.helicopterReady ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs h-7 bg-transparent"
                  onClick={() => confirmPreflightCheck("helicopter")}
                >
                  Verify
                </Button>
              )}
            </div>

            {/* Data Link Check */}
            <div
              className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                mission.dataLinkConfirmed
                  ? "bg-emerald-500/10 border-emerald-500/30"
                  : "bg-slate-800/50 border-slate-700/50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <Radio className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">Data Link</div>
                  <div className="text-[10px] text-slate-400">
                    Drone - UI - Helicopter sync
                  </div>
                </div>
              </div>
              {mission.dataLinkConfirmed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs h-7 bg-transparent"
                  onClick={() => confirmDataLink()}
                >
                  Confirm
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Launch Button */}
        <div className="p-4">
          <Button
            className={`w-full h-12 text-base font-bold transition-all ${
              canLaunch
                ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                : "bg-slate-700 text-slate-400 cursor-not-allowed"
            }`}
            disabled={!canLaunch}
            onClick={launchMission}
          >
            <Play className="w-5 h-5 mr-2" />
            {canLaunch ? "LAUNCH MISSION" : "Complete All Checks"}
          </Button>
          {!canLaunch && (
            <p className="text-[10px] text-center text-slate-500 mt-2">
              Complete all pre-flight checks to enable launch
            </p>
          )}
        </div>
      </div>

      {/* Right Panel - Map with Flight Plans */}
      <div className="flex-1 relative min-h-[300px] lg:min-h-0">
        <MapWrapper showBriefingOverlay />
      </div>
    </div>
  );
}
