"use client";

import { useMission } from "@/lib/mission-context";
import { DroneMissionStrip } from "@/components/drone-mission-strip";
import { QuickActionDock } from "@/components/quick-action-dock";
import { NavOverviewScreen } from "@/components/screens/nav-overview";
import { TaskingPlanScreen } from "@/components/screens/tasking-plan";
import { ExecuteLiveScreen } from "@/components/screens/execute-live";
import { EvidenceReviewScreen } from "@/components/screens/evidence-review";
import { MissionBriefingScreen } from "@/components/screens/mission-briefing";
import { useEffect } from "react";

function ScreenTitle() {
  const { currentScreen, mission } = useMission();

  // Show phase-specific title during briefing/launch
  if (mission.phase === "briefing") {
    return (
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-50">
        <div 
          className="backdrop-blur px-4 py-1.5 rounded-b-lg border-x border-b text-amber-400 border-amber-500/50"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.95)" }}
        >
          <span className="text-[11px] font-mono uppercase tracking-widest font-semibold text-amber-400">
            MISSION BRIEFING
          </span>
        </div>
      </div>
    );
  }

  if (mission.phase === "launch") {
    return (
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-50">
        <div 
          className="backdrop-blur px-4 py-1.5 rounded-b-lg border-x border-b text-emerald-400 border-emerald-500/50"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.95)" }}
        >
          <span className="text-[11px] font-mono uppercase tracking-widest font-semibold text-emerald-400 animate-pulse">
            LAUNCH SEQUENCE
          </span>
        </div>
      </div>
    );
  }

  const titles: Record<string, { label: string; color: string }> = {
    nav: { label: "NAVIGATION", color: "text-cyan-400 border-cyan-500/50" },
    tasking: { label: "MISSION TASKING", color: "text-amber-400 border-amber-500/50" },
    execute: { label: "LIVE EXECUTION", color: "text-emerald-400 border-emerald-500/50" },
    evidence: { label: "EVIDENCE REVIEW", color: "text-red-400 border-red-500/50" },
  };

  const current = titles[currentScreen] || titles.nav;

  return (
    <div className="absolute top-0 left-1/2 -translate-x-1/2 z-50">
      <div 
        className={`backdrop-blur px-4 py-1.5 rounded-b-lg border-x border-b ${current.color}`}
        style={{ backgroundColor: "rgba(15, 23, 42, 0.95)" }}
      >
        <span className={`text-[11px] font-mono uppercase tracking-widest font-semibold ${current.color.split(' ')[0]}`}>
          {current.label}
        </span>
      </div>
    </div>
  );
}

function CurrentScreen() {
  const { currentScreen, mission } = useMission();

  // Phase-based screen selection
  if (mission.phase === "briefing") {
    return <MissionBriefingScreen />;
  }

  if (mission.phase === "launch") {
    return <LaunchSequenceScreen />;
  }

  switch (currentScreen) {
    case "nav":
      return <NavOverviewScreen />;
    case "tasking":
      return <TaskingPlanScreen />;
    case "execute":
      return <ExecuteLiveScreen />;
    case "evidence":
      return <EvidenceReviewScreen />;
    default:
      return <NavOverviewScreen />;
  }
}

// Launch sequence screen showing both aircraft departing
function LaunchSequenceScreen() {
  const { mission, advancePhase } = useMission();
  
  // Auto-advance to transit phase after a delay (simulating takeoff)
  useEffect(() => {
    const timer = setTimeout(() => {
      advancePhase(); // Move to transit phase
    }, 5000);
    return () => clearTimeout(timer);
  }, [advancePhase]);

  return (
    <div className="flex flex-col h-full">
      {/* Launch status overlay */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[1000] text-center"
        style={{ pointerEvents: "none" }}
      >
        <div 
          className="backdrop-blur rounded-xl border border-emerald-500/50 p-6"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.95)" }}
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
          <h2 className="text-xl font-bold text-emerald-400 mb-2">LAUNCH IN PROGRESS</h2>
          <p className="text-sm text-slate-300 mb-4">Both aircraft departing from bases</p>
          <div className="flex justify-center gap-6">
            <div className="text-center">
              <div className="text-cyan-400 font-mono text-sm">SCOUT-1</div>
              <div className="text-xs text-slate-400">Departing MOB</div>
            </div>
            <div className="text-center">
              <div className="text-blue-400 font-mono text-sm">ORNGE-01</div>
              <div className="text-xs text-slate-400">Departing CYOW</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Map showing both aircraft */}
      <div className="flex-1 relative">
        <NavOverviewScreen />
      </div>
    </div>
  );
}

export function CopilotApp() {
  // Prevent default touch behaviors for iPad-like experience
  useEffect(() => {
    const preventDefault = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };

    document.addEventListener("touchmove", preventDefault, { passive: false });
    return () => document.removeEventListener("touchmove", preventDefault);
  }, []);

  return (
    <div 
      className="h-[100dvh] w-screen flex flex-col overflow-hidden safe-area-top safe-area-bottom"
      style={{ backgroundColor: "#0a0f1a" }}
    >
      {/* Top: Persistent Drone Mission Strip */}
      <header className="flex-shrink-0">
        <DroneMissionStrip />
      </header>

      {/* Screen indicator - overlays the content */}
      <ScreenTitle />

      {/* Main Content Area - takes remaining space */}
      <main className="flex-1 overflow-hidden relative min-h-0">
        <CurrentScreen />
      </main>

      {/* Bottom: Quick Action Dock */}
      <footer className="flex-shrink-0">
        <QuickActionDock />
      </footer>
    </div>
  );
}
