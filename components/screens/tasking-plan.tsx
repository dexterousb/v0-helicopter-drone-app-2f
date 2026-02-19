"use client";

import React from "react"

import { useMission } from "@/lib/mission-context";
import { MissionMap } from "@/components/mission-map";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState } from "react";
import {
  ArrowRight,
  Grid3X3,
  Circle,
  Maximize2,
  Route,
  Orbit,
  Square,
  Play,
  RotateCcw,
  Target,
  MapPin,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SearchPattern } from "@/lib/types";

const patternOptions: {
  id: SearchPattern;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: "grid", label: "Grid", icon: <Grid3X3 className="w-4 h-4" /> },
  {
    id: "expanding-square",
    label: "Expand Sq",
    icon: <Maximize2 className="w-4 h-4" />,
  },
  {
    id: "parallel-track",
    label: "Parallel",
    icon: <Route className="w-4 h-4" />,
  },
  { id: "orbit", label: "Orbit", icon: <Orbit className="w-4 h-4" /> },
  { id: "ring-scan", label: "Ring Scan", icon: <Circle className="w-4 h-4" /> },
  {
    id: "corridor-sweep",
    label: "Corridor",
    icon: <Square className="w-4 h-4" />,
  },
];

export function TaskingPlanScreen() {
  const { mission, setSearchPattern, startTask, setCurrentScreen, addAlert } =
    useMission();
  const [selectedPattern, setSelectedPattern] = useState<SearchPattern>("grid");
  const [altitudeBand, setAltitudeBand] = useState([300, 500]);
  const [trackSpacing, setTrackSpacing] = useState([50]);
  const [timeOnTask, setTimeOnTask] = useState([30]);
  const [showPreview, setShowPreview] = useState(false);

  const currentArea = mission.searchAreas.find((a) => !a.searched);

  const handleExecute = () => {
    setSearchPattern(selectedPattern);
    startTask("search");
    addAlert({
      type: "candidate-found",
      severity: "info",
      message: `Search pattern ${selectedPattern} initiated`,
    });
    setCurrentScreen("execute");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 bg-card border-b border-border">
        <h2 className="text-sm font-medium flex items-center gap-2">
          <Target className="w-4 h-4 text-primary" />
          Mission Tasking
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Configure drone search parameters
        </p>
      </div>

      {/* Map with draggable center */}
      <div className="h-48 relative border-b border-border">
        <MissionMap compact showCoverage showCandidates={false} />

        {/* Draggable center indicator */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
          <div className="relative">
            <div className="w-12 h-12 border-2 border-primary rounded-full flex items-center justify-center bg-primary/10">
              <MapPin className="w-5 h-5 text-primary" />
            </div>
            <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-xs text-primary whitespace-nowrap">
              Drag to recenter
            </span>
          </div>
        </div>

        {/* Before/After indicator */}
        {currentArea && (
          <div className="absolute top-2 left-2 bg-card/90 backdrop-blur rounded px-2 py-1 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Center:</span>
              <span className="font-mono">
                {currentArea.center.lat.toFixed(3)},{" "}
                {currentArea.center.lng.toFixed(3)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Task Configuration */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-4">
          {/* Pattern Selection */}
          <Card className="p-3">
            <Label className="text-xs text-muted-foreground mb-2 block">
              SEARCH PATTERN
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {patternOptions.map((pattern) => (
                <button
                  key={pattern.id}
                  onClick={() => setSelectedPattern(pattern.id)}
                  className={cn(
                    "flex flex-col items-center gap-1 p-2 rounded border transition-colors",
                    selectedPattern === pattern.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/50"
                  )}
                >
                  {pattern.icon}
                  <span className="text-xs">{pattern.label}</span>
                </button>
              ))}
            </div>
          </Card>

          {/* Altitude Band */}
          <Card className="p-3">
            <Label className="text-xs text-muted-foreground mb-3 block">
              ALTITUDE BAND (ft AGL)
            </Label>
            <Slider
              value={altitudeBand}
              onValueChange={setAltitudeBand}
              min={100}
              max={800}
              step={50}
              className="mb-2"
            />
            <div className="flex justify-between text-xs">
              <span className="font-mono text-primary">{altitudeBand[0]}ft</span>
              <span className="text-muted-foreground">to</span>
              <span className="font-mono text-primary">{altitudeBand[1]}ft</span>
            </div>
          </Card>

          {/* Track Spacing */}
          <Card className="p-3">
            <Label className="text-xs text-muted-foreground mb-3 block">
              TRACK SPACING (m)
            </Label>
            <Slider
              value={trackSpacing}
              onValueChange={setTrackSpacing}
              min={20}
              max={100}
              step={5}
            />
            <div className="flex justify-between text-xs mt-2">
              <span className="font-mono text-primary">{trackSpacing[0]}m</span>
              <span className="text-muted-foreground">
                ~{Math.ceil(500 / trackSpacing[0])} passes
              </span>
            </div>
          </Card>

          {/* Time on Task */}
          <Card className="p-3">
            <Label className="text-xs text-muted-foreground mb-3 block">
              TIME ON TASK (min)
            </Label>
            <Slider
              value={timeOnTask}
              onValueChange={setTimeOnTask}
              min={10}
              max={60}
              step={5}
            />
            <div className="flex justify-between text-xs mt-2">
              <span className="font-mono text-primary">{timeOnTask[0]} min</span>
              <span className="text-muted-foreground">
                Battery: ~{mission.drone.health.batteryTimeRemaining}min available
              </span>
            </div>
          </Card>

          {/* Geofence Warning */}
          <Card className="p-3 border-status-warning/50 bg-status-warning/5">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-status-warning flex-shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="text-status-warning font-medium">Geofence Active</p>
                <p className="text-muted-foreground mt-0.5">
                  Drone will remain within 1.5km of crash center. Lost-link
                  policy: RTB after 30s.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 bg-card border-t border-border space-y-2">
        <Button
          variant="outline"
          className="w-full bg-transparent"
          onClick={() => setShowPreview(!showPreview)}
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Preview Path
        </Button>
        <Button className="w-full" onClick={handleExecute}>
          <Play className="w-4 h-4 mr-2" />
          EXECUTE
        </Button>
      </div>
    </div>
  );
}
