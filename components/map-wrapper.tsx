"use client";

import dynamic from "next/dynamic";

// Dynamic import with SSR disabled for Mapbox GL
const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => (
    <div 
      className="h-full w-full absolute inset-0 flex items-center justify-center" 
      style={{ backgroundColor: "#0f172a" }}
    >
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-cyan-400 text-sm font-mono">Initializing map...</span>
      </div>
    </div>
  ),
});

interface MapWrapperProps {
  compact?: boolean;
  showCoverage?: boolean;
  showCandidates?: boolean;
  showBriefingOverlay?: boolean;
  showFlightPaths?: boolean;
}

export function MapWrapper({ 
  compact = false, 
  showCoverage = true, 
  showCandidates = true,
  showBriefingOverlay = false,
  showFlightPaths = true,
}: MapWrapperProps) {
  return (
    <LeafletMap 
      compact={compact} 
      showCoverage={showCoverage} 
      showCandidates={showCandidates}
      showBriefingOverlay={showBriefingOverlay}
      showFlightPaths={showFlightPaths}
    />
  );
}
