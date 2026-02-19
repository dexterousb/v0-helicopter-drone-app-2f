"use client";

import { useMission } from "@/lib/mission-context";
import {
  Battery,
  Wifi,
  Navigation,
  Eye,
  AlertTriangle,
  Plane,
  Target,
  Satellite,
  Radio,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

function StatusBadge({
  status,
  label,
}: {
  status: "good" | "warning" | "critical" | "info";
  label: string;
}) {
  const colors = {
    good: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
    warning: "bg-amber-500/20 text-amber-400 border-amber-500/40",
    critical: "bg-red-500/20 text-red-400 border-red-500/40",
    info: "bg-cyan-500/20 text-cyan-400 border-cyan-500/40",
  };

  return (
    <span
      className={cn(
        "px-2 py-0.5 rounded text-xs font-mono uppercase border",
        colors[status]
      )}
    >
      {label}
    </span>
  );
}

function LinkQualityIndicator({ quality }: { quality: "good" | "marginal" | "poor" }) {
  const bars = quality === "good" ? 4 : quality === "marginal" ? 2 : 1;
  const color = quality === "good" ? "bg-emerald-400" : quality === "marginal" ? "bg-amber-400" : "bg-red-400";
  return (
    <div className="flex items-end gap-0.5 h-4">
      {[1, 2, 3, 4].map((bar) => (
        <div
          key={bar}
          className={cn(
            "w-1 rounded-sm transition-colors",
            bar <= bars ? color : "bg-slate-600",
            bar === 1 && "h-1",
            bar === 2 && "h-2",
            bar === 3 && "h-3",
            bar === 4 && "h-4"
          )}
        />
      ))}
    </div>
  );
}

function SensorIndicator({
  name,
  status,
}: {
  name: string;
  status: "active" | "standby" | "fault";
}) {
  const colors = {
    active: "text-emerald-400",
    standby: "text-slate-500",
    fault: "text-red-400",
  };
  return (
    <span className={cn("text-xs font-mono", colors[status])}>
      {name.toUpperCase()}
    </span>
  );
}

export function DroneMissionStrip() {
  const { mission, overlayMinimized } = useMission();
  const { drone, alerts } = mission;

  const unacknowledgedAlerts = alerts.filter((a) => !a.acknowledged);
  const criticalAlerts = unacknowledgedAlerts.filter(
    (a) => a.severity === "critical"
  );

  const connectionStatusMap = {
    connected: { status: "good" as const, label: "CONNECTED" },
    degraded: { status: "warning" as const, label: "DEGRADED" },
    "lost-link": { status: "critical" as const, label: "LOST LINK" },
  };

  const modeLabels = {
    transit: "TRANSIT",
    search: "SEARCH",
    "inspect-lz": "INSPECT LZ",
    "relay-orbit": "RELAY ORBIT",
    rtb: "RTB",
    hold: "HOLD",
  };

  const autonomyLabels = {
    "auto-pattern": "AUTO-PATTERN",
    "auto-reroute": "AUTO-REROUTE",
    "manual-override-ready": "MANUAL READY",
  };

  if (overlayMinimized) {
    return (
      <div 
        className="backdrop-blur border-b border-slate-700/80 px-2 sm:px-4 py-1.5 sm:py-2" 
        style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <StatusBadge
              status={connectionStatusMap[drone.connectionStatus].status}
              label={modeLabels[drone.mode]}
            />
            <span className="text-xs text-slate-400 font-mono">
              {drone.currentTask.label}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-xs text-slate-300">
              <Battery className="w-3 h-3" />
              <span className="font-mono">{drone.health.batteryPercent}%</span>
            </div>
            <LinkQualityIndicator quality={drone.health.linkQuality} />
            {criticalAlerts.length > 0 && (
              <div className="flex items-center gap-1 text-red-400 animate-pulse">
                <AlertTriangle className="w-4 h-4" />
                <span className="text-xs font-mono">{criticalAlerts.length}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="backdrop-blur border-b border-slate-700/80" 
      style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
    >
      {/* Row 1: Status & Mode */}
      <div className="px-2 sm:px-4 py-1.5 sm:py-2 border-b border-slate-700/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "w-2 h-2 rounded-full animate-pulse",
                drone.connectionStatus === "connected" && "bg-emerald-500",
                drone.connectionStatus === "degraded" && "bg-amber-500",
                drone.connectionStatus === "lost-link" && "bg-red-500"
              )}
            />
            <StatusBadge
              status={connectionStatusMap[drone.connectionStatus].status}
              label={connectionStatusMap[drone.connectionStatus].label}
            />
            <StatusBadge status="info" label={modeLabels[drone.mode]} />
          </div>
          <StatusBadge status="info" label={autonomyLabels[drone.autonomyLevel]} />
        </div>
      </div>

      {/* Row 2: Health Indicators */}
      <div className="px-2 sm:px-4 py-1.5 sm:py-2 border-b border-slate-700/50">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 text-xs">
          {/* Battery */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1 text-slate-500">
              <Battery className="w-3 h-3" />
              <span>BAT</span>
            </div>
            <div className="flex items-center gap-1">
              <span
                className={cn(
                  "font-mono font-medium",
                  drone.health.batteryPercent > 50
                    ? "text-emerald-400"
                    : drone.health.batteryPercent > 25
                      ? "text-amber-400"
                      : "text-red-400"
                )}
              >
                {drone.health.batteryPercent}%
              </span>
              <span className="text-slate-500">
                {drone.health.batteryTimeRemaining}m
              </span>
            </div>
          </div>

          {/* GPS/NAV */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1 text-slate-500">
              <Satellite className="w-3 h-3" />
              <span>GPS</span>
            </div>
            <span
              className={cn(
                "font-mono font-medium",
                drone.health.gpsQuality > 80
                  ? "text-emerald-400"
                  : drone.health.gpsQuality > 60
                    ? "text-status-warning"
                    : "text-status-critical"
              )}
            >
              {drone.health.gpsQuality}%
            </span>
          </div>

          {/* Link */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Radio className="w-3 h-3" />
              <span>LINK</span>
            </div>
            <div className="flex items-center gap-2">
              <LinkQualityIndicator quality={drone.health.linkQuality} />
              <span className="font-mono text-muted-foreground">
                {drone.health.rssi}dBm
              </span>
            </div>
          </div>

          {/* Sensors */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Eye className="w-3 h-3" />
              <span>SENS</span>
            </div>
            <div className="flex items-center gap-2">
              <SensorIndicator name="EO" status={drone.health.sensors.eo} />
              <SensorIndicator name="IR" status={drone.health.sensors.ir} />
              <SensorIndicator name="Li" status={drone.health.sensors.lidar} />
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Current Task & Intent */}
      <div className="px-3 py-2 border-b border-border/50">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-3 h-3 text-primary" />
              <span className="text-xs font-medium text-primary">
                {drone.currentTask.label}
              </span>
              {drone.currentTask.sector && (
                <span className="text-xs text-muted-foreground">
                  {drone.currentTask.sector}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {drone.currentTask.description}
            </p>
          </div>
        </div>
      </div>

      {/* Row 4: Next Action & ETA */}
      <div className="px-3 py-2 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Navigation className="w-3 h-3 text-status-info" />
            <span className="text-xs">
              <span className="text-muted-foreground">Next: </span>
              <span className="font-medium">{drone.nextAction}</span>
            </span>
          </div>
          {drone.nextWaypoint && (
            <div className="flex items-center gap-1 text-xs">
              <Clock className="w-3 h-3 text-muted-foreground" />
              <span className="font-mono text-status-info">
                {drone.nextWaypoint.eta}s
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Row 5: Alerts (if any) */}
      {unacknowledgedAlerts.length > 0 && (
        <div className="px-3 py-2">
          <div className="space-y-1">
            {unacknowledgedAlerts.slice(0, 2).map((alert) => (
              <div
                key={alert.id}
                className={cn(
                  "flex items-center gap-2 px-2 py-1 rounded text-xs",
                  alert.severity === "critical" &&
                    "bg-status-critical/20 text-status-critical",
                  alert.severity === "warning" &&
                    "bg-status-warning/20 text-status-warning",
                  alert.severity === "info" && "bg-status-info/20 text-status-info"
                )}
              >
                <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{alert.message}</span>
              </div>
            ))}
            {unacknowledgedAlerts.length > 2 && (
              <span className="text-xs text-muted-foreground">
                +{unacknowledgedAlerts.length - 2} more alerts
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
