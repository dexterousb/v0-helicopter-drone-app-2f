"use client";

import { useMission } from "@/lib/mission-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  X,
  Navigation,
  Plane,
  Plus,
  Trash2,
  Edit2,
  Check,
  MapPin,
  ChevronUp,
  ChevronDown,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useCallback } from "react";
import type { Waypoint } from "@/lib/types";

interface FlightPlanPanelProps {
  onClose: () => void;
}

// Calculate distance between two points (in nm)
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3440.065;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// ForeFlight-style waypoint row with inline altitude editing
function WaypointRow({
  waypoint,
  index,
  isActive,
  isCompleted,
  distance,
  eta,
  isEditing,
  editingAltWpId,
  editAltValue,
  onStartEditAlt,
  onChangeAltValue,
  onCommitAlt,
  onCancelAlt,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
  canEdit,
  aircraft,
}: {
  waypoint: Waypoint;
  index: number;
  isActive: boolean;
  isCompleted: boolean;
  distance: number;
  eta: number;
  isEditing: boolean;
  editingAltWpId: string | null;
  editAltValue: string;
  onStartEditAlt: (wpId: string, currentAlt: number) => void;
  onChangeAltValue: (val: string) => void;
  onCommitAlt: () => void;
  onCancelAlt: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  canEdit: boolean;
  aircraft: "drone" | "helicopter";
}) {
  const activeColor = aircraft === "drone" ? "text-cyan-400" : "text-blue-400";
  const isEditingThisAlt = editingAltWpId === waypoint.id;

  return (
    <div 
      className={cn(
        "border-b border-slate-700/50 transition-colors",
        isActive && "bg-slate-700/30",
        isCompleted && "opacity-50"
      )}
    >
      {/* Main row */}
      <div className="flex items-center gap-0 px-3 py-2">
        {/* Index */}
        <div className="w-7 shrink-0">
          <span className={cn(
            "text-xs font-mono font-bold",
            isActive ? activeColor : isCompleted ? "text-emerald-400" : "text-slate-500"
          )}>
            {(index + 1).toString().padStart(2, '0')}
          </span>
        </div>

        {/* Waypoint name + coords */}
        <div className="flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-1">
            {isCompleted ? (
              <Check className="w-3 h-3 text-emerald-400 shrink-0" />
            ) : (
              <MapPin className={cn("w-3 h-3 shrink-0", isActive ? activeColor : "text-slate-600")} />
            )}
            <span className={cn(
              "text-xs font-medium truncate",
              isActive ? "text-white" : isCompleted ? "text-slate-500" : "text-slate-300"
            )}>
              {waypoint.name}
            </span>
          </div>
          <span className="text-[9px] font-mono text-slate-600 ml-4">
            {waypoint.lat.toFixed(4)}N {Math.abs(waypoint.lng).toFixed(4)}W
          </span>
        </div>

        {/* Dist */}
        <div className="w-12 text-right shrink-0">
          <span className="text-[11px] font-mono text-slate-400">{distance.toFixed(1)}</span>
          <span className="text-[9px] text-slate-600 ml-0.5">nm</span>
        </div>

        {/* ETA */}
        <div className="w-10 text-right shrink-0">
          <span className="text-[11px] font-mono text-amber-400">{eta}</span>
          <span className="text-[9px] text-slate-600 ml-0.5">m</span>
        </div>

        {/* Altitude - clickable to edit in edit mode */}
        <div className="w-14 text-right shrink-0">
          {isEditingThisAlt ? (
            <div className="flex items-center justify-end">
              <input
                type="number"
                value={editAltValue}
                onChange={(e) => onChangeAltValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onCommitAlt();
                  if (e.key === "Escape") onCancelAlt();
                }}
                onBlur={onCommitAlt}
                autoFocus
                className="w-14 h-5 text-[11px] font-mono text-right bg-slate-700 text-emerald-400 border border-emerald-500/50 rounded px-1 outline-none focus:border-emerald-400"
                step={100}
                min={0}
              />
            </div>
          ) : (
            <button
              type="button"
              className={cn(
                "text-[11px] font-mono",
                isEditing && canEdit ? "text-emerald-400 hover:text-emerald-300 cursor-pointer underline decoration-dotted underline-offset-2" : "text-slate-400 cursor-default"
              )}
              onClick={() => {
                if (isEditing && canEdit) {
                  onStartEditAlt(waypoint.id, waypoint.altitude || 0);
                }
              }}
              disabled={!isEditing || !canEdit}
            >
              {waypoint.altitude || 0}
              <span className="text-[9px] text-slate-600 ml-0.5">ft</span>
            </button>
          )}
        </div>
      </div>

      {/* Edit controls row - shown below the waypoint when editing */}
      {isEditing && canEdit && !isCompleted && (
        <div className="flex items-center justify-end gap-1 px-3 pb-2">
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0 text-slate-400 hover:text-white hover:bg-slate-700"
            onClick={onMoveUp}
            disabled={!canMoveUp}
            title="Move up"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0 text-slate-400 hover:text-white hover:bg-slate-700"
            onClick={onMoveDown}
            disabled={!canMoveDown}
            title="Move down"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </Button>
          <div className="w-px h-4 bg-slate-700 mx-0.5" />
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0 text-red-500/70 hover:text-red-400 hover:bg-red-500/10"
            onClick={onDelete}
            title="Delete waypoint"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}

export function FlightPlanPanel({ onClose }: FlightPlanPanelProps) {
  const { 
    mission, 
    pilotInteractionMode, 
    setPilotInteractionMode,
    addAlert,
    deleteWaypoint,
    reorderWaypoint,
    updateWaypointAltitude,
  } = useMission();
  const [selectedAircraft, setSelectedAircraft] = useState<"drone" | "helicopter">("drone");
  const [isEditing, setIsEditing] = useState(false);
  const [editingAltWpId, setEditingAltWpId] = useState<string | null>(null);
  const [editAltValue, setEditAltValue] = useState<string>("");

  const flightPlan = selectedAircraft === "drone" 
    ? mission.missionPlan?.droneFlightPlan 
    : mission.missionPlan?.helicopterFlightPlan;
  
  const waypointProgress = selectedAircraft === "drone"
    ? mission.droneWaypointProgress
    : mission.helicopterWaypointProgress;

  const waypoints = flightPlan?.waypoints || [];

  // Calculate total distance and ETA
  let totalDistance = 0;
  const waypointDistances = waypoints.map((wp, i) => {
    if (i === 0) return 0;
    const prevWp = waypoints[i - 1];
    const dist = calculateDistance(prevWp.lat, prevWp.lng, wp.lat, wp.lng);
    totalDistance += dist;
    return dist;
  });

  // Estimate ETAs (simple calculation based on average speed)
  const avgSpeed = selectedAircraft === "drone" ? 30 : 120; // knots
  const waypointETAs = waypointDistances.map(dist => Math.ceil((dist / avgSpeed) * 60));

  const handleAddWaypoint = () => {
    setPilotInteractionMode(selectedAircraft === "drone" ? "drone-waypoint" : "heli-waypoint");
    addAlert({
      type: "review-needed",
      severity: "info",
      message: `Tap map to add waypoint for ${selectedAircraft === "drone" ? "SCOUT-1" : "ORNGE-01"}`,
    });
  };

  const handleDeleteWaypoint = (wpId: string) => {
    deleteWaypoint(selectedAircraft, wpId);
  };

  const handleMoveWaypoint = (wpId: string, direction: "up" | "down") => {
    reorderWaypoint(selectedAircraft, wpId, direction);
  };

  const handleStartEditAlt = useCallback((wpId: string, currentAlt: number) => {
    setEditingAltWpId(wpId);
    setEditAltValue(String(currentAlt));
  }, []);

  const handleCommitAlt = useCallback(() => {
    if (editingAltWpId) {
      const newAlt = parseInt(editAltValue, 10);
      if (!isNaN(newAlt) && newAlt >= 0) {
        updateWaypointAltitude(selectedAircraft, editingAltWpId, newAlt);
      }
    }
    setEditingAltWpId(null);
    setEditAltValue("");
  }, [editingAltWpId, editAltValue, selectedAircraft, updateWaypointAltitude]);

  const handleCancelAlt = useCallback(() => {
    setEditingAltWpId(null);
    setEditAltValue("");
  }, []);

  // When exiting edit mode, cancel any in-progress alt edits
  const handleToggleEditing = () => {
    if (isEditing) {
      setEditingAltWpId(null);
      setEditAltValue("");
    }
    setIsEditing(!isEditing);
  };

  return (
    <div 
      className="absolute top-3 right-3 z-[1001] w-80 max-w-[calc(100vw-24px)] max-h-[calc(100%-24px)] flex flex-col backdrop-blur rounded-lg border border-emerald-500/40 overflow-hidden"
      style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-700/80">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-emerald-400" />
          <span className="text-sm font-bold text-emerald-400">FMS</span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            className={cn(
              "h-7 px-2 text-xs",
              isEditing 
                ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30" 
                : "text-slate-300 hover:bg-slate-700"
            )}
            onClick={handleToggleEditing}
          >
            <Edit2 className="w-3 h-3 mr-1" />
            {isEditing ? "Done" : "Edit"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0 hover:bg-slate-700 text-slate-400"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Aircraft Selector Tabs */}
      <div className="flex border-b border-slate-700/80">
        <button
          type="button"
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold transition-colors",
            selectedAircraft === "drone" 
              ? "bg-cyan-500/10 text-cyan-400 border-b-2 border-cyan-400" 
              : "text-slate-500 hover:bg-slate-800/50 hover:text-slate-300"
          )}
          onClick={() => setSelectedAircraft("drone")}
        >
          <Navigation className="w-3.5 h-3.5" />
          SCOUT-1
        </button>
        <button
          type="button"
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold transition-colors",
            selectedAircraft === "helicopter" 
              ? "bg-blue-500/10 text-blue-400 border-b-2 border-blue-400" 
              : "text-slate-500 hover:bg-slate-800/50 hover:text-slate-300"
          )}
          onClick={() => setSelectedAircraft("helicopter")}
        >
          <Plane className="w-3.5 h-3.5" />
          ORNGE-01
        </button>
      </div>

      {/* Column Headers */}
      <div className="flex items-center gap-0 px-3 py-1 text-[9px] text-slate-600 uppercase tracking-wider border-b border-slate-700/50 bg-slate-800/30">
        <span className="w-7 shrink-0">#</span>
        <span className="flex-1">Waypoint</span>
        <span className="w-12 text-right shrink-0">Dist</span>
        <span className="w-10 text-right shrink-0">ETA</span>
        <span className="w-14 text-right shrink-0">Alt</span>
      </div>

      {/* Waypoint List */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {waypoints.map((wp, index) => {
          const isCompleted = waypointProgress.completedWaypoints.includes(wp.id);
          const isActive = index === waypointProgress.currentWaypointIndex && !isCompleted;
          const canEdit = index > waypointProgress.currentWaypointIndex;
          
          return (
            <WaypointRow
              key={wp.id}
              waypoint={wp}
              index={index}
              isActive={isActive}
              isCompleted={isCompleted}
              distance={waypointDistances[index]}
              eta={waypointETAs[index]}
              isEditing={isEditing}
              editingAltWpId={editingAltWpId}
              editAltValue={editAltValue}
              onStartEditAlt={handleStartEditAlt}
              onChangeAltValue={setEditAltValue}
              onCommitAlt={handleCommitAlt}
              onCancelAlt={handleCancelAlt}
              onDelete={() => handleDeleteWaypoint(wp.id)}
              onMoveUp={() => handleMoveWaypoint(wp.id, "up")}
              onMoveDown={() => handleMoveWaypoint(wp.id, "down")}
              canMoveUp={index > 0 && index > waypointProgress.currentWaypointIndex}
              canMoveDown={index < waypoints.length - 1 && index > waypointProgress.currentWaypointIndex}
              canEdit={canEdit}
              aircraft={selectedAircraft}
            />
          );
        })}
      </div>

      {/* Summary Footer */}
      <div className="px-3 py-2 border-t border-slate-700/80 bg-slate-800/30">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-slate-500">Total:</span>
              <span className="font-mono text-white ml-1">{totalDistance.toFixed(1)} nm</span>
            </div>
            <div>
              <span className="text-slate-500">WPs:</span>
              <span className="font-mono text-white ml-1">
                {waypointProgress.completedWaypoints.length}/{waypoints.length}
              </span>
            </div>
          </div>
          <Badge className={cn(
            "text-[9px]",
            selectedAircraft === "drone" ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/40" : "bg-blue-500/20 text-blue-400 border-blue-500/40"
          )}>
            {flightPlan?.searchPattern?.toUpperCase() || "DIRECT"}
          </Badge>
        </div>
      </div>

      {/* Add Waypoint Button */}
      {isEditing && (
        <div className="px-3 py-2 border-t border-slate-700/80">
          <Button
            size="sm"
            className={cn(
              "w-full h-8 text-xs font-semibold",
              pilotInteractionMode.includes("waypoint") 
                ? "bg-amber-500 hover:bg-amber-600 text-slate-900" 
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            )}
            onClick={handleAddWaypoint}
          >
            <Plus className="w-4 h-4 mr-1" />
            {pilotInteractionMode.includes("waypoint") ? "Tap Map to Add" : "Add Waypoint"}
          </Button>
        </div>
      )}
    </div>
  );
}
