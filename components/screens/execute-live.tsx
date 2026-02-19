"use client";

import { useMission } from "@/lib/mission-context";
import { MapWrapper as MissionMap } from "@/components/map-wrapper";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useState, useEffect } from "react";
import {
  Maximize2,
  Minimize2,
  Video,
  Camera,
  Pause,
  Play,
  Plus,
  Eye,
  Layers,
  Target,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

function VideoFeed({ expanded }: { expanded: boolean }) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [timestamp, setTimestamp] = useState(new Date());

  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setTimestamp(new Date());
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isPlaying]);

  return (
    <div
      className={cn(
        "bg-map-bg relative overflow-hidden transition-all duration-300",
        expanded ? "h-full" : "h-40"
      )}
    >
      {/* Simulated video feed */}
      <div className="absolute inset-0 bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900">
        {/* Scan lines effect */}
        <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] pointer-events-none" />

        {/* Center crosshair */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            <div className="w-16 h-16 border border-primary/50 rounded-full" />
            <div className="absolute top-1/2 left-0 w-full h-px bg-primary/30" />
            <div className="absolute top-0 left-1/2 w-px h-full bg-primary/30" />
          </div>
        </div>

        {/* Simulated terrain/search view */}
        <div className="absolute inset-4 border border-primary/20 rounded">
          <div className="absolute bottom-4 left-4 right-4 grid grid-cols-8 gap-1 opacity-30">
            {[...Array(24)].map((_, i) => (
              <div
                key={i}
                className="h-2 bg-primary/40 rounded"
                style={{ opacity: Math.random() * 0.5 + 0.5 }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Video overlay HUD */}
      <div className="absolute top-2 left-2 right-2 flex justify-between">
        <div className="bg-background/80 backdrop-blur rounded px-2 py-1 text-xs font-mono flex items-center gap-2">
          <Video className="w-3 h-3 text-status-critical animate-pulse" />
          <span>LIVE</span>
        </div>
        <div className="bg-background/80 backdrop-blur rounded px-2 py-1 text-xs font-mono">
          {timestamp.toLocaleTimeString()}
        </div>
      </div>

      {/* Camera info */}
      <div className="absolute bottom-2 left-2 bg-background/80 backdrop-blur rounded px-2 py-1 text-xs">
        <div className="flex items-center gap-2">
          <Camera className="w-3 h-3" />
          <span className="font-mono">EO-1 | F2.8 | ISO-800</span>
        </div>
      </div>

      {/* Video controls */}
      <div className="absolute bottom-2 right-2 flex items-center gap-1">
        <Button
          variant="secondary"
          size="sm"
          className="h-7 w-7 p-0"
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? (
            <Pause className="w-3 h-3" />
          ) : (
            <Play className="w-3 h-3" />
          )}
        </Button>
      </div>
    </div>
  );
}

function CandidateFoundCard({
  onAddToQueue,
  onDismiss,
}: {
  onAddToQueue: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="absolute bottom-4 left-4 right-4 bg-status-warning/20 backdrop-blur border border-status-warning rounded-lg p-3 animate-in slide-in-from-bottom">
      <div className="flex items-start gap-3">
        <div className="w-16 h-12 bg-neutral-800 rounded overflow-hidden flex-shrink-0">
          <div className="w-full h-full bg-gradient-to-br from-neutral-700 to-neutral-900 flex items-center justify-center">
            <Target className="w-4 h-4 text-status-warning" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-status-warning">
            Candidate Found
          </p>
          <p className="text-xs text-muted-foreground">
            Potential crash site detected
          </p>
        </div>
      </div>
      <div className="flex gap-2 mt-3">
        <Button
          size="sm"
          className="flex-1 h-8 bg-status-warning text-background hover:bg-status-warning/90"
          onClick={onAddToQueue}
        >
          <Plus className="w-3 h-3 mr-1" />
          Add to Review
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-8 bg-transparent"
          onClick={onDismiss}
        >
          Dismiss
        </Button>
      </div>
    </div>
  );
}

export function ExecuteLiveScreen() {
  const { mission, setCurrentScreen, addAlert } = useMission();
  const [videoExpanded, setVideoExpanded] = useState(false);
  const [showCoverage, setShowCoverage] = useState(true);
  const [showCandidates, setShowCandidates] = useState(true);
  const [showCandidateCard, setShowCandidateCard] = useState(false);

  // Simulate a candidate being found
  useEffect(() => {
    const timer = setTimeout(() => {
      if (mission.drone.mode === "search") {
        setShowCandidateCard(true);
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [mission.drone.mode]);

  const handleAddToQueue = () => {
    addAlert({
      type: "review-needed",
      severity: "info",
      message: "New image added to review queue",
    });
    setShowCandidateCard(false);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header with toggles - ForeFlight style */}
      <div className="px-3 py-2 border-b border-slate-700" style={{ backgroundColor: "rgba(15, 23, 42, 0.95)" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium text-white">Live Execution</span>
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <Switch
                id="coverage-live"
                checked={showCoverage}
                onCheckedChange={setShowCoverage}
                className="scale-75"
              />
              <label htmlFor="coverage-live" className="text-xs text-slate-300">
                Coverage
              </label>
            </div>
            <div className="flex items-center gap-1.5">
              <Switch
                id="candidates-live"
                checked={showCandidates}
                onCheckedChange={setShowCandidates}
                className="scale-75"
              />
              <label htmlFor="candidates-live" className="text-xs text-slate-300">
                Candidates
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Video Feed (40%) */}
      <div className="relative">
        <VideoFeed expanded={videoExpanded} />
        <Button
          variant="secondary"
          size="sm"
          className="absolute top-2 right-2 h-7 w-7 p-0"
          onClick={() => setVideoExpanded(!videoExpanded)}
        >
          {videoExpanded ? (
            <Minimize2 className="w-3 h-3" />
          ) : (
            <Maximize2 className="w-3 h-3" />
          )}
        </Button>

        {/* Candidate found overlay */}
        {showCandidateCard && (
          <CandidateFoundCard
            onAddToQueue={handleAddToQueue}
            onDismiss={() => setShowCandidateCard(false)}
          />
        )}
      </div>

      {/* Map (60%) */}
      <div className="flex-1 relative">
        <MissionMap showCoverage={showCoverage} showCandidates={showCandidates} />

        {/* Task progress overlay - ForeFlight style */}
        <div className="absolute top-3 left-3 backdrop-blur rounded-lg border border-cyan-500/30 p-2 z-[1000]" style={{ backgroundColor: "rgba(15, 23, 42, 0.95)" }}>
          <div className="flex items-center gap-2 text-xs">
            <Target className="w-3 h-3 text-cyan-400" />
            <span className="font-medium text-white">{mission.drone.currentTask.label}</span>
          </div>
          <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
            <div className="flex items-center gap-1">
              <Layers className="w-3 h-3" />
              <span>Leg 4/8</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span className="text-amber-400">~12 min left</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick actions bar - ForeFlight style */}
      <div className="px-3 py-2 border-t border-slate-700" style={{ backgroundColor: "rgba(15, 23, 42, 0.95)" }}>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 bg-transparent"
            onClick={() => setCurrentScreen("nav")}
          >
            Map Only
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 bg-transparent"
            onClick={() => setCurrentScreen("evidence")}
          >
            <Eye className="w-3 h-3 mr-1" />
            Review ({mission.evidenceQueue.filter((e) => !e.verdict).length})
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="text-status-warning border-status-warning/50"
          >
            Hold
          </Button>
        </div>
      </div>
    </div>
  );
}
