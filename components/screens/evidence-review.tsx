"use client";

import { useMission } from "@/lib/mission-context";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  HelpCircle,
  Eye,
  MapPin,
  Compass,
  Clock,
  Target,
  Navigation,
  Send,
  Search,
  AlertTriangle,
  CheckCircle,
  ZoomIn,
  ZoomOut,
  Crosshair,
  Plane,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import type { ImageVerdict, LZScore } from "@/lib/types";

// Simulated image visualization based on crash site status
function ImageCard({
  imageUrl,
  verdict,
  isCrashSite,
  index,
}: {
  imageUrl: string;
  verdict?: ImageVerdict;
  isCrashSite?: boolean;
  index: number;
}) {
  return (
    <div className="relative aspect-[4/3] bg-slate-900 rounded-lg overflow-hidden">
      {/* Simulated aerial imagery */}
      <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 via-neutral-700 to-neutral-900">
        {/* Terrain base */}
        <div className="absolute inset-0 opacity-40">
          <svg className="w-full h-full">
            {[...Array(12)].map((_, i) => (
              <line
                key={`h${i}`}
                x1="0"
                y1={`${(i + 1) * 8.3}%`}
                x2="100%"
                y2={`${(i + 1) * 8.3}%`}
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-emerald-800/50"
              />
            ))}
            {[...Array(15)].map((_, i) => (
              <line
                key={`v${i}`}
                x1={`${(i + 1) * 6.7}%`}
                y1="0"
                x2={`${(i + 1) * 6.7}%`}
                y2="100%"
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-emerald-800/50"
              />
            ))}
          </svg>
        </div>

        {/* Random forest/terrain elements */}
        <div className="absolute inset-4">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute bg-emerald-900/60 rounded-full"
              style={{
                width: `${20 + Math.random() * 30}px`,
                height: `${20 + Math.random() * 30}px`,
                top: `${10 + Math.random() * 70}%`,
                left: `${10 + Math.random() * 70}%`,
              }}
            />
          ))}
        </div>

        {/* Crash site visualization */}
        {isCrashSite && (
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Wreckage pattern */}
            <div className="relative">
              {/* Main wreckage */}
              <div className="absolute w-16 h-6 bg-slate-400/60 rounded transform rotate-12 -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute w-8 h-4 bg-amber-600/50 rounded transform -rotate-6 translate-x-4 -translate-y-2" />
              {/* Debris scatter */}
              <div className="absolute w-3 h-3 bg-slate-500/50 rounded-full -translate-x-8 translate-y-4" />
              <div className="absolute w-2 h-2 bg-amber-500/50 rounded-full translate-x-6 translate-y-6" />
              <div className="absolute w-4 h-2 bg-slate-400/40 rounded translate-x-10 -translate-y-4" />
              {/* Impact mark */}
              <div className="absolute w-20 h-20 border-2 border-amber-500/30 rounded-full -translate-x-1/2 -translate-y-1/2 animate-pulse" />
            </div>
            {/* CRASH indicator */}
            <div className="absolute top-3 right-3 bg-red-600/90 text-white text-[10px] font-bold px-2 py-1 rounded animate-pulse">
              POTENTIAL CRASH
            </div>
          </div>
        )}

        {/* No crash - clear terrain */}
        {!isCrashSite && (
          <div className="absolute bottom-3 right-3 bg-emerald-600/80 text-white text-[10px] font-bold px-2 py-1 rounded">
            TERRAIN ONLY
          </div>
        )}
      </div>

      {/* Verdict overlay */}
      {verdict && (
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center",
            verdict === "crash" && "bg-red-500/30",
            verdict === "no-crash" && "bg-emerald-500/30",
            verdict === "unsure" && "bg-amber-500/30"
          )}
        >
          <div
            className={cn(
              "px-4 py-2 rounded-full font-bold text-sm",
              verdict === "crash" && "bg-red-500 text-white",
              verdict === "no-crash" && "bg-emerald-500 text-white",
              verdict === "unsure" && "bg-amber-500 text-slate-900"
            )}
          >
            {verdict === "crash" && "CRASH SITE"}
            {verdict === "no-crash" && "NO CRASH"}
            {verdict === "unsure" && "UNSURE"}
          </div>
        </div>
      )}

      {/* Crosshair overlay */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-0 right-0 h-px bg-cyan-400/30" />
        <div className="absolute top-0 bottom-0 left-1/2 w-px bg-cyan-400/30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 border border-cyan-400/50 rounded-full" />
      </div>

      {/* Image index */}
      <div className="absolute top-2 left-2 bg-slate-900/80 text-cyan-400 text-xs font-mono px-2 py-1 rounded">
        IMG-{(index + 1).toString().padStart(3, '0')}
      </div>
    </div>
  );
}

// Interactive map showing image capture location
function LocationMapPreview({
  lat,
  lng,
  heading,
  searchAreaCenter,
  crashSiteConfirmed,
  confirmedCrashCoords,
}: {
  lat: number;
  lng: number;
  heading: number;
  searchAreaCenter?: { lat: number; lng: number };
  crashSiteConfirmed: boolean;
  confirmedCrashCoords?: { lat: number; lng: number } | null;
}) {
  const [zoom, setZoom] = useState(1);
  
  // Calculate relative position within search area
  const centerLat = searchAreaCenter?.lat || 45.483;
  const centerLng = searchAreaCenter?.lng || -75.912;
  const relativeX = ((lng - centerLng) * 5000 * zoom) + 50;
  const relativeY = 50 - ((lat - centerLat) * 5000 * zoom);
  
  // Crash site position if confirmed
  const crashX = confirmedCrashCoords 
    ? ((confirmedCrashCoords.lng - centerLng) * 5000 * zoom) + 50 
    : 50;
  const crashY = confirmedCrashCoords 
    ? 50 - ((confirmedCrashCoords.lat - centerLat) * 5000 * zoom) 
    : 50;

  return (
    <div className="relative h-40 bg-slate-900 rounded-lg overflow-hidden border border-slate-700">
      {/* Map grid background */}
      <div className="absolute inset-0">
        <svg className="w-full h-full opacity-20">
          {[...Array(10)].map((_, i) => (
            <line
              key={`h${i}`}
              x1="0"
              y1={`${(i + 1) * 10}%`}
              x2="100%"
              y2={`${(i + 1) * 10}%`}
              stroke="#22d3ee"
              strokeWidth="0.5"
            />
          ))}
          {[...Array(10)].map((_, i) => (
            <line
              key={`v${i}`}
              x1={`${(i + 1) * 10}%`}
              y1="0"
              x2={`${(i + 1) * 10}%`}
              y2="100%"
              stroke="#22d3ee"
              strokeWidth="0.5"
            />
          ))}
        </svg>
      </div>

      {/* Search area circle */}
      <div 
        className="absolute w-24 h-24 border-2 border-dashed border-cyan-500/40 rounded-full"
        style={{ 
          left: '50%', 
          top: '50%', 
          transform: `translate(-50%, -50%) scale(${zoom})` 
        }}
      />

      {/* Confirmed crash site marker */}
      {crashSiteConfirmed && confirmedCrashCoords && (
        <div 
          className="absolute z-10"
          style={{ 
            left: `${crashX}%`, 
            top: `${crashY}%`, 
            transform: 'translate(-50%, -50%)' 
          }}
        >
          <div className="relative">
            <div className="w-6 h-6 bg-red-500 rounded-full animate-pulse flex items-center justify-center">
              <X className="w-4 h-4 text-white" />
            </div>
            <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[8px] text-red-400 font-mono whitespace-nowrap">
              CRASH
            </span>
          </div>
        </div>
      )}

      {/* Image capture location marker */}
      <div 
        className="absolute z-20"
        style={{ 
          left: `${Math.max(5, Math.min(95, relativeX))}%`, 
          top: `${Math.max(5, Math.min(95, relativeY))}%`, 
          transform: `translate(-50%, -50%) rotate(${heading}deg)` 
        }}
      >
        <div className="relative">
          <div className="w-5 h-5 bg-cyan-500 rounded transform rotate-45 border-2 border-white shadow-lg shadow-cyan-500/50" />
          <div className="absolute -top-3 left-1/2 w-0.5 h-3 bg-cyan-400 -translate-x-1/2" />
        </div>
      </div>

      {/* Center crosshair */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none">
        <div className="absolute top-1/2 left-0 right-0 h-px bg-slate-500" />
        <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-500" />
      </div>

      {/* Zoom controls */}
      <div className="absolute top-2 right-2 flex flex-col gap-1">
        <Button
          size="sm"
          variant="secondary"
          className="h-6 w-6 p-0 bg-slate-800/80 hover:bg-slate-700"
          onClick={() => setZoom(Math.min(3, zoom + 0.5))}
        >
          <ZoomIn className="w-3 h-3" />
        </Button>
        <Button
          size="sm"
          variant="secondary"
          className="h-6 w-6 p-0 bg-slate-800/80 hover:bg-slate-700"
          onClick={() => setZoom(Math.max(0.5, zoom - 0.5))}
        >
          <ZoomOut className="w-3 h-3" />
        </Button>
      </div>

      {/* Coordinates display */}
      <div className="absolute bottom-1 left-1 text-[9px] font-mono bg-slate-900/90 px-1.5 py-0.5 rounded text-cyan-400">
        {lat.toFixed(4)}N {Math.abs(lng).toFixed(4)}W
      </div>

      {/* Legend */}
      <div className="absolute bottom-1 right-1 flex items-center gap-2 text-[8px] bg-slate-900/90 px-1.5 py-0.5 rounded">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-cyan-500 rounded transform rotate-45" />
          <span className="text-slate-400">Image</span>
        </div>
        {crashSiteConfirmed && (
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-red-500 rounded-full" />
            <span className="text-slate-400">Crash</span>
          </div>
        )}
      </div>
    </div>
  );
}

function LZCard({
  lz,
  selected,
  isRecommended,
  onSelect,
  onInspect,
  onSendToHeli,
}: {
  lz: {
    id: string;
    name: string;
    score: LZScore;
    slopeGrade: number;
    obstaclesClear: boolean;
    approachHeading: number;
    dimensions: { length: number; width: number };
  };
  selected: boolean;
  isRecommended: boolean;
  onSelect: () => void;
  onInspect: () => void;
  onSendToHeli: () => void;
}) {
  const scoreColors = {
    A: "bg-emerald-500 text-white",
    B: "bg-blue-500 text-white",
    C: "bg-amber-500 text-slate-900",
    D: "bg-red-500 text-white",
  };

  return (
    <Card
      className={cn(
        "p-3 cursor-pointer transition-all border-2",
        selected 
          ? "border-cyan-500 bg-cyan-500/10" 
          : isRecommended 
            ? "border-emerald-500/50 bg-emerald-500/5 hover:border-emerald-500" 
            : "border-slate-700 hover:border-slate-600"
      )}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <Badge className={cn("font-bold", scoreColors[lz.score])}>{lz.score}</Badge>
          <span className="font-semibold text-sm text-white">{lz.name}</span>
          {isRecommended && (
            <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/40 text-[9px]">
              RECOMMENDED
            </Badge>
          )}
        </div>
        <Navigation
          className="w-4 h-4 text-slate-400"
          style={{ transform: `rotate(${lz.approachHeading}deg)` }}
        />
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs text-slate-400 mb-2">
        <div>
          <span className="block text-white font-mono">
            {lz.slopeGrade}%
          </span>
          <span>Slope</span>
        </div>
        <div>
          <span
            className={cn(
              "block font-semibold",
              lz.obstaclesClear ? "text-emerald-400" : "text-amber-400"
            )}
          >
            {lz.obstaclesClear ? "Clear" : "Check"}
          </span>
          <span>Obstacles</span>
        </div>
        <div>
          <span className="block text-white font-mono">
            {lz.dimensions.length}x{lz.dimensions.width}m
          </span>
          <span>Size</span>
        </div>
      </div>
      {selected && (
        <div className="flex gap-2 mt-2 pt-2 border-t border-slate-700">
          <Button size="sm" variant="outline" className="flex-1 bg-transparent border-slate-600" onClick={onInspect}>
            <Search className="w-3 h-3 mr-1" />
            Inspect
          </Button>
          <Button size="sm" className="flex-1 bg-cyan-600 hover:bg-cyan-700" onClick={onSendToHeli}>
            <Plane className="w-3 h-3 mr-1" />
            Route Heli
          </Button>
        </div>
      )}
    </Card>
  );
}

export function EvidenceReviewScreen() {
  const {
    mission,
    currentEvidenceIndex,
    setCurrentEvidenceIndex,
    markImageVerdict,
    selectedLZ,
    selectLZ,
    startTask,
    setCurrentScreen,
    addAlert,
    markCrashSite,
    confirmMarkedCrashSite,
    selectLZAndRouteHelicopter,
  } = useMission();

  const currentImage = mission.evidenceQueue[currentEvidenceIndex];
  const totalImages = mission.evidenceQueue.length;
  const reviewedCount = mission.evidenceQueue.filter((e) => e.verdict).length;
  const crashCount = mission.evidenceQueue.filter((e) => e.verdict === "crash").length;
  const markedSites = mission.markedCrashSites || [];
  const hasUnconfirmedSites = markedSites.some(s => !s.confirmed);

  const handleVerdict = (verdict: ImageVerdict) => {
    markImageVerdict(currentImage.id, verdict);
    if (verdict === "crash" && currentImage) {
      markCrashSite(currentImage.lat, currentImage.lng);
      addAlert({
        type: "candidate-found",
        severity: "warning",
        message: `Potential crash site marked at ${currentImage.lat.toFixed(4)}N - confirm to proceed`,
      });
    }
  };

  const handleConfirmSite = (siteId: string) => {
    confirmMarkedCrashSite(siteId);
    addAlert({
      type: "candidate-found",
      severity: "critical",
      message: "CRASH SITE CONFIRMED - Helicopter redirecting, drone scanning for LZ",
    });
  };

  const handleInspectLZ = () => {
    startTask("inspect");
    setCurrentScreen("execute");
  };

  const handleSendToHeli = (lzId: string) => {
    selectLZAndRouteHelicopter(lzId);
    addAlert({
      type: "candidate-found",
      severity: "info",
      message: `Route confirmed - ORNGE-01 proceeding to LZ`,
    });
  };

  // Find recommended LZ (best score)
  const recommendedLZ = mission.lzCandidates.length > 0 
    ? mission.lzCandidates.reduce((best, current) => {
        const scoreOrder: Record<LZScore, number> = { A: 4, B: 3, C: 2, D: 1 };
        return (scoreOrder[current.score] || 0) > (scoreOrder[best.score] || 0) ? current : best;
      }, mission.lzCandidates[0])
    : null;

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-700/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-bold text-white">Evidence Review</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Badge variant="outline" className="border-slate-600 text-slate-300">
              {reviewedCount}/{totalImages} reviewed
            </Badge>
            {crashCount > 0 && (
              <Badge className="bg-red-500/20 text-red-400 border-red-500/40">
                {crashCount} crash
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Image Review Section */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-4">
          {/* Main Image Card */}
          <div className="relative">
            <ImageCard
              imageUrl={currentImage?.url || ""}
              verdict={currentImage?.verdict}
              isCrashSite={currentImage?.isCrashSite}
              index={currentEvidenceIndex}
            />

            {/* Navigation arrows */}
            <Button
              variant="secondary"
              size="sm"
              className="absolute left-2 top-1/2 -translate-y-1/2 h-10 w-10 p-0 bg-slate-800/90 hover:bg-slate-700"
              onClick={() =>
                setCurrentEvidenceIndex(Math.max(0, currentEvidenceIndex - 1))
              }
              disabled={currentEvidenceIndex === 0}
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 p-0 bg-slate-800/90 hover:bg-slate-700"
              onClick={() =>
                setCurrentEvidenceIndex(
                  Math.min(totalImages - 1, currentEvidenceIndex + 1)
                )
              }
              disabled={currentEvidenceIndex === totalImages - 1}
            >
              <ChevronRight className="w-5 h-5" />
            </Button>

            {/* Image counter */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur px-3 py-1 rounded-full">
              <span className="text-xs font-mono text-white">
                {currentEvidenceIndex + 1} / {totalImages}
              </span>
            </div>
          </div>

          {/* Image metadata and map */}
          {currentImage && (
            <div className="grid grid-cols-2 gap-4">
              {/* Map Preview - shows where image was taken */}
              <LocationMapPreview
                lat={currentImage.lat}
                lng={currentImage.lng}
                heading={currentImage.heading}
                searchAreaCenter={mission.searchAreas[0]?.center}
                crashSiteConfirmed={mission.crashSiteConfirmed}
                confirmedCrashCoords={mission.confirmedCrashCoords}
              />
              
              {/* Metadata Card */}
              <div className="space-y-2 bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                <div className="flex items-center gap-2 text-xs">
                  <MapPin className="w-3 h-3 text-cyan-400" />
                  <span className="font-mono text-white">
                    {currentImage.lat.toFixed(4)}N
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <MapPin className="w-3 h-3 text-cyan-400" />
                  <span className="font-mono text-white">
                    {Math.abs(currentImage.lng).toFixed(4)}W
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <Compass className="w-3 h-3 text-cyan-400" />
                  <span className="font-mono text-white">{currentImage.heading}&deg; HDG</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <Clock className="w-3 h-3 text-cyan-400" />
                  <span className="text-slate-300">{currentImage.timestamp.toLocaleTimeString()}</span>
                </div>
                {currentImage.isCrashSite && (
                  <div className="flex items-center gap-2 text-xs pt-1 border-t border-slate-700">
                    <AlertTriangle className="w-3 h-3 text-red-400" />
                    <span className="text-red-400 font-semibold">AI: Potential crash detected</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Verdict Buttons */}
          {currentImage && !currentImage.verdict && (
            <div className="grid grid-cols-3 gap-2">
              <Button
                className="h-14 flex flex-col gap-1 bg-red-600 hover:bg-red-700 text-white"
                onClick={() => handleVerdict("crash")}
              >
                <Check className="w-5 h-5" />
                <span className="text-xs font-bold">CRASH</span>
              </Button>
              <Button
                className="h-14 flex flex-col gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => handleVerdict("no-crash")}
              >
                <X className="w-5 h-5" />
                <span className="text-xs font-bold">NO CRASH</span>
              </Button>
              <Button
                variant="secondary"
                className="h-14 flex flex-col gap-1 bg-amber-500 hover:bg-amber-600 text-slate-900"
                onClick={() => handleVerdict("unsure")}
              >
                <HelpCircle className="w-5 h-5" />
                <span className="text-xs font-bold">UNSURE</span>
              </Button>
            </div>
          )}

          {/* Request another look */}
          {currentImage && currentImage.verdict === "unsure" && (
            <Button
              variant="outline"
              className="w-full text-cyan-400 border-cyan-500/50 bg-transparent hover:bg-cyan-500/10"
              onClick={() => {
                addAlert({
                  type: "review-needed",
                  severity: "info",
                  message: "Requesting closer pass for uncertain image",
                });
              }}
            >
              <Target className="w-4 h-4 mr-2" />
              Request Closer Look
            </Button>
          )}

          {/* Image Thumbnails Strip */}
          <div className="pt-2 border-t border-slate-700">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {mission.evidenceQueue.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setCurrentEvidenceIndex(i)}
                  className={cn(
                    "flex-shrink-0 w-14 h-10 rounded border-2 overflow-hidden relative",
                    i === currentEvidenceIndex 
                      ? "border-cyan-400" 
                      : img.verdict === "crash" 
                        ? "border-red-500/50" 
                        : img.verdict 
                          ? "border-emerald-500/50" 
                          : "border-slate-600"
                  )}
                >
                  <div className={cn(
                    "absolute inset-0",
                    img.isCrashSite ? "bg-amber-900/50" : "bg-slate-800"
                  )}>
                    {img.verdict === "crash" && (
                      <div className="absolute inset-0 bg-red-500/30 flex items-center justify-center">
                        <Check className="w-4 h-4 text-red-400" />
                      </div>
                    )}
                    {img.verdict === "no-crash" && (
                      <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
                        <X className="w-3 h-3 text-emerald-400" />
                      </div>
                    )}
                  </div>
                  <span className="absolute bottom-0 right-0 text-[8px] font-mono bg-slate-900/90 px-1 text-slate-400">
                    {i + 1}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Marked Crash Sites - Need Confirmation */}
          {hasUnconfirmedSites && (
            <div className="pt-4 border-t border-slate-700">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-white">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Confirm Crash Site to Proceed
              </h3>
              <div className="space-y-2">
                {markedSites.filter(s => !s.confirmed).map((site) => (
                  <Card key={site.id} className="p-3 border-amber-500/30 bg-amber-500/5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-amber-500" />
                        <span className="text-sm font-mono text-amber-400">
                          {site.lat.toFixed(4)}N, {Math.abs(site.lng).toFixed(4)}W
                        </span>
                      </div>
                      <Badge variant="outline" className="border-amber-500/50 text-amber-400 text-[10px]">
                        PENDING
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => handleConfirmSite(site.id)}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Confirm Crash Site
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-transparent border-slate-600"
                        onClick={() => {
                          addAlert({
                            type: "review-needed",
                            severity: "info",
                            message: "Site dismissed - continue reviewing images",
                          });
                        }}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* LZ Selection Panel - appears after crash confirmation */}
          {mission.crashSiteConfirmed && mission.lzCandidates.length > 0 && (
            <div className="pt-4 border-t border-slate-700">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-white">
                <MapPin className="w-4 h-4 text-cyan-400" />
                Select Landing Zone
              </h3>
              <p className="text-xs text-slate-400 mb-3">
                Drone recommends {recommendedLZ?.name} (Score: {recommendedLZ?.score}) for helicopter approach
              </p>
              <div className="space-y-2">
                {mission.lzCandidates.map((lz) => (
                  <LZCard
                    key={lz.id}
                    lz={lz}
                    selected={selectedLZ === lz.id}
                    isRecommended={recommendedLZ?.id === lz.id}
                    onSelect={() => selectLZ(lz.id)}
                    onInspect={handleInspectLZ}
                    onSendToHeli={() => handleSendToHeli(lz.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
