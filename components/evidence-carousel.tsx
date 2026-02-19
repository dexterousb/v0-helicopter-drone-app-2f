"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useMission } from "@/lib/mission-context";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  HelpCircle,
  AlertTriangle,
  MapPin,
  Compass,
  Clock,
  Target,
  Eye,
  Minimize2,
  CheckCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ImageVerdict, EvidenceImage } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/* ---------- Simulated Aerial Image ---------- */
function AerialThumbnail({
  image,
  index,
  size = "sm",
}: {
  image: EvidenceImage;
  index: number;
  size?: "sm" | "lg";
}) {
  const isLarge = size === "lg";
  const verdictLabel =
    image.verdict === "crash"
      ? "CRASH SITE"
      : image.verdict === "no-crash"
        ? "NO CRASH"
        : "UNSURE";

  return (
    <div className="relative w-full h-full bg-slate-900 overflow-hidden">
      {/* Terrain */}
      <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 via-neutral-700 to-neutral-900">
        <div className="absolute inset-0 opacity-30">
          <svg className="w-full h-full">
            {Array.from({ length: 8 }).map((_, i) => (
              <line
                key={`h-${index}-${i}`}
                x1="0"
                y1={`${(i + 1) * 12.5}%`}
                x2="100%"
                y2={`${(i + 1) * 12.5}%`}
                stroke="#065f46"
                strokeWidth="0.5"
              />
            ))}
          </svg>
        </div>
        <div className="absolute inset-2">
          {Array.from({ length: isLarge ? 12 : 5 }).map((_, i) => (
            <div
              key={`t-${index}-${i}`}
              className="absolute bg-emerald-900/50 rounded-full"
              style={{
                width: `${14 + ((index * 7 + i * 13) % 20)}px`,
                height: `${14 + ((index * 7 + i * 13) % 20)}px`,
                top: `${((index * 17 + i * 31) % 80) + 5}%`,
                left: `${((index * 23 + i * 37) % 80) + 5}%`,
              }}
            />
          ))}
        </div>
        {image.isCrashSite && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <div
                className="absolute bg-slate-400/60 rounded"
                style={{
                  width: isLarge ? 64 : 24,
                  height: isLarge ? 24 : 8,
                  transform: "rotate(12deg) translate(-50%,-50%)",
                }}
              />
              <div
                className="absolute bg-amber-600/50 rounded"
                style={{
                  width: isLarge ? 32 : 12,
                  height: isLarge ? 16 : 6,
                  transform: "rotate(-6deg) translate(30%,-40%)",
                }}
              />
              <div
                className="absolute border-2 border-amber-500/30 rounded-full animate-pulse"
                style={{
                  width: isLarge ? 80 : 32,
                  height: isLarge ? 80 : 32,
                  transform: "translate(-50%,-50%)",
                }}
              />
            </div>
            {isLarge && (
              <div className="absolute top-3 right-3 bg-red-600/90 text-white text-[10px] font-bold px-2 py-1 rounded animate-pulse">
                POTENTIAL CRASH
              </div>
            )}
          </div>
        )}
      </div>
      {/* Crosshair overlay */}
      {isLarge && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-0 right-0 h-px bg-cyan-400/20" />
          <div className="absolute top-0 bottom-0 left-1/2 w-px bg-cyan-400/20" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 border border-cyan-400/30 rounded-full" />
        </div>
      )}
      {/* Verdict overlay */}
      {image.verdict && (
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center",
            image.verdict === "crash" && "bg-red-500/30",
            image.verdict === "no-crash" && "bg-emerald-500/30",
            image.verdict === "unsure" && "bg-amber-500/30"
          )}
        >
          {isLarge ? (
            <div
              className={cn(
                "px-4 py-2 rounded-full font-bold text-sm",
                image.verdict === "crash" && "bg-red-500 text-white",
                image.verdict === "no-crash" && "bg-emerald-500 text-white",
                image.verdict === "unsure" && "bg-amber-500 text-slate-900"
              )}
            >
              {verdictLabel}
            </div>
          ) : (
            <div className="flex items-center justify-center">
              {image.verdict === "crash" && <Check className="w-4 h-4 text-red-400" />}
              {image.verdict === "no-crash" && <X className="w-3 h-3 text-emerald-400" />}
              {image.verdict === "unsure" && <HelpCircle className="w-3 h-3 text-amber-400" />}
            </div>
          )}
        </div>
      )}
      {/* Image label */}
      <div
        className="absolute top-1 left-1 bg-slate-900/80 text-cyan-400 font-mono px-1 py-0.5 rounded"
        style={{ fontSize: isLarge ? 11 : 8 }}
      >
        {"IMG-"}
        {(index + 1).toString().padStart(3, "0")}
      </div>
      {/* AI ping */}
      {image.isCrashSite && !image.verdict && (
        <div className="absolute top-1 right-1">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" style={{ animationDuration: "1.5s" }} />
          <div className="absolute inset-0 w-2 h-2 rounded-full bg-red-500" />
        </div>
      )}
    </div>
  );
}

/* ---------- Modal View ---------- */
function ModalView({
  mission,
  currentImage,
  currentEvidenceIndex,
  totalImages,
  reviewedCount,
  markedSites,
  hasUnconfirmedSites,
  setCurrentEvidenceIndex,
  goNext,
  goPrev,
  handleVerdict,
  handleConfirmSite,
  setModalOpen,
  setCurrentScreen,
  addAlert,
}: {
  mission: any;
  currentImage: EvidenceImage;
  currentEvidenceIndex: number;
  totalImages: number;
  reviewedCount: number;
  markedSites: any[];
  hasUnconfirmedSites: boolean;
  setCurrentEvidenceIndex: (i: number) => void;
  goNext: () => void;
  goPrev: () => void;
  handleVerdict: (v: ImageVerdict) => void;
  handleConfirmSite: (id: string) => void;
  setModalOpen: (open: boolean) => void;
  setCurrentScreen: (s: string) => void;
  addAlert: (a: any) => void;
}) {
  const verdictLabel =
    currentImage.verdict === "crash"
      ? "CRASH SITE"
      : currentImage.verdict === "no-crash"
        ? "NO CRASH"
        : "UNSURE";

  return (
    <div
      className="fixed inset-0 z-[1100] flex"
      style={{ backgroundColor: "rgba(5, 10, 20, 0.96)" }}
    >
      {/* Left thumbnail rail */}
      <div
        className="w-24 shrink-0 border-r border-slate-700/60 overflow-y-auto py-2 px-1.5 scrollbar-hide"
        style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
      >
        <div className="flex flex-col gap-1.5">
          {mission.evidenceQueue.map((img: EvidenceImage, i: number) => (
            <button
              key={img.id}
              onClick={() => setCurrentEvidenceIndex(i)}
              className={cn(
                "shrink-0 w-full aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all relative",
                i === currentEvidenceIndex
                  ? "border-cyan-400 ring-1 ring-cyan-400/30"
                  : img.verdict === "crash"
                    ? "border-red-500/60"
                    : img.verdict === "no-crash"
                      ? "border-emerald-500/40"
                      : img.verdict === "unsure"
                        ? "border-amber-500/40"
                        : img.isCrashSite
                          ? "border-amber-500/40"
                          : "border-slate-600 hover:border-slate-500"
              )}
            >
              <AerialThumbnail image={img} index={i} size="sm" />
            </button>
          ))}
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header bar */}
        <div
          className="flex items-center justify-between px-4 py-2 border-b border-slate-700/60 shrink-0"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
        >
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-bold text-white">EVIDENCE REVIEW</span>
            <Badge variant="outline" className="border-slate-600 text-slate-300 text-[10px] py-0 px-1.5">
              {currentEvidenceIndex + 1} / {totalImages}
            </Badge>
            <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 text-[10px]">
              {reviewedCount} reviewed
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-[10px] px-2 bg-transparent border-slate-600 text-slate-400 hover:text-white"
              onClick={() => {
                setModalOpen(false);
                setCurrentScreen("evidence");
              }}
            >
              Full Review
            </Button>
            <button
              onClick={() => setModalOpen(false)}
              className="w-7 h-7 flex items-center justify-center rounded hover:bg-slate-700 text-slate-500 hover:text-white transition-colors"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Image + sidebar */}
        <div className="flex-1 flex min-h-0">
          {/* Large image */}
          <div className="flex-1 relative min-w-0">
            <div className="absolute inset-0">
              <AerialThumbnail image={currentImage} index={currentEvidenceIndex} size="lg" />
            </div>
            <button
              onClick={goPrev}
              disabled={currentEvidenceIndex === 0}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-slate-900/70 hover:bg-slate-800/90 text-white disabled:opacity-30 disabled:pointer-events-none transition-colors z-10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={goNext}
              disabled={currentEvidenceIndex === totalImages - 1}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-slate-900/70 hover:bg-slate-800/90 text-white disabled:opacity-30 disabled:pointer-events-none transition-colors z-10"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="absolute bottom-2 left-2 flex flex-col gap-1 z-10">
              <div className="flex items-center gap-3 bg-slate-900/85 backdrop-blur rounded px-2 py-1">
                <span className="flex items-center gap-1 text-[10px]">
                  <MapPin className="w-3 h-3 text-cyan-400" />
                  <span className="font-mono text-white">
                    {currentImage.lat.toFixed(4)}N {Math.abs(currentImage.lng).toFixed(4)}W
                  </span>
                </span>
                <span className="flex items-center gap-1 text-[10px]">
                  <Compass className="w-3 h-3 text-cyan-400" />
                  <span className="font-mono text-white">{currentImage.heading}&deg;</span>
                </span>
                <span className="flex items-center gap-1 text-[10px]">
                  <Clock className="w-3 h-3 text-cyan-400" />
                  <span className="text-slate-300">{currentImage.timestamp.toLocaleTimeString()}</span>
                </span>
              </div>
              {currentImage.isCrashSite && !currentImage.verdict && (
                <div className="flex items-center gap-1 bg-red-900/80 backdrop-blur rounded px-2 py-1 w-fit">
                  <AlertTriangle className="w-3 h-3 text-red-400" />
                  <span className="text-[10px] text-red-300 font-semibold">AI: Potential crash detected</span>
                </div>
              )}
            </div>
          </div>

          {/* Right sidebar - verdicts */}
          <div
            className="w-48 shrink-0 border-l border-slate-700/60 flex flex-col p-3 gap-3 overflow-y-auto"
            style={{ backgroundColor: "rgba(15, 23, 42, 0.98)" }}
          >
            {!currentImage.verdict && (
              <div className="space-y-2">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Verdict</span>
                <button
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded border border-red-500/50 bg-red-500/10 hover:bg-red-500/20 transition-colors"
                  onClick={() => handleVerdict("crash")}
                >
                  <Check className="w-4 h-4 text-red-400" />
                  <span className="text-xs font-bold text-red-400">CRASH</span>
                </button>
                <button
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded border border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500/20 transition-colors"
                  onClick={() => handleVerdict("no-crash")}
                >
                  <X className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-emerald-400">NO CRASH</span>
                </button>
                <button
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded border border-amber-500/50 bg-amber-500/10 hover:bg-amber-500/20 transition-colors"
                  onClick={() => handleVerdict("unsure")}
                >
                  <HelpCircle className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-amber-400">UNSURE</span>
                </button>
              </div>
            )}

            {currentImage.verdict && (
              <div className="text-center py-3">
                <div
                  className={cn(
                    "inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold",
                    currentImage.verdict === "crash" && "bg-red-500 text-white",
                    currentImage.verdict === "no-crash" && "bg-emerald-500 text-white",
                    currentImage.verdict === "unsure" && "bg-amber-500 text-slate-900"
                  )}
                >
                  {verdictLabel}
                </div>
              </div>
            )}

            {currentImage.verdict === "unsure" && (
              <button
                className="w-full flex items-center gap-2 px-3 py-2 rounded border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-medium transition-colors"
                onClick={() =>
                  addAlert({
                    type: "review-needed",
                    severity: "info",
                    message: "Requesting closer pass for uncertain image",
                  })
                }
              >
                <Target className="w-3 h-3" />
                Request Closer Look
              </button>
            )}

            {hasUnconfirmedSites && (
              <div className="pt-2 border-t border-slate-700/60 space-y-2">
                <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Confirm Site
                </span>
                {markedSites
                  .filter((s) => !s.confirmed)
                  .map((site) => (
                    <div key={site.id} className="p-2 rounded border border-amber-500/30 bg-amber-500/5 space-y-2">
                      <div className="flex items-center gap-1 text-[10px] font-mono text-amber-400">
                        <MapPin className="w-3 h-3" />
                        {site.lat.toFixed(4)}N
                      </div>
                      <div className="flex gap-1">
                        <button
                          className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold transition-colors"
                          onClick={() => handleConfirmSite(site.id)}
                        >
                          <CheckCircle className="w-3 h-3" />
                          Confirm
                        </button>
                        <button
                          className="px-2 py-1.5 rounded border border-slate-600 hover:bg-slate-700 text-slate-400 text-[10px] transition-colors"
                          onClick={() =>
                            addAlert({
                              type: "review-needed",
                              severity: "info",
                              message: "Site dismissed - continue reviewing images",
                            })
                          }
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            <div className="mt-auto pt-2 border-t border-slate-700/60 space-y-1">
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-400">Progress</span>
                <span className="text-white font-mono">
                  {reviewedCount}/{totalImages}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-cyan-500 transition-all"
                  style={{ width: `${(reviewedCount / totalImages) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Main Carousel Component ---------- */
export function EvidenceCarousel() {
  const {
    mission,
    currentEvidenceIndex,
    setCurrentEvidenceIndex,
    markImageVerdict,
    addAlert,
    markCrashSite,
    confirmMarkedCrashSite,
    setCurrentScreen,
  } = useMission();

  const [modalOpen, setModalOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);

  const totalImages = mission.evidenceQueue.length;
  const reviewedCount = mission.evidenceQueue.filter((e: EvidenceImage) => e.verdict).length;
  const pendingImages = mission.evidenceQueue.filter((e: EvidenceImage) => !e.verdict);
  const hasPending = pendingImages.length > 0;
  const currentImage: EvidenceImage | null = mission.evidenceQueue[currentEvidenceIndex] ?? null;
  const markedSites = mission.markedCrashSites || [];
  const hasUnconfirmedSites = markedSites.some((s: any) => !s.confirmed);

  const goNext = useCallback(() => {
    setCurrentEvidenceIndex(Math.min(totalImages - 1, currentEvidenceIndex + 1));
  }, [totalImages, currentEvidenceIndex, setCurrentEvidenceIndex]);

  const goPrev = useCallback(() => {
    setCurrentEvidenceIndex(Math.max(0, currentEvidenceIndex - 1));
  }, [currentEvidenceIndex, setCurrentEvidenceIndex]);

  const handleVerdict = useCallback(
    (verdict: ImageVerdict) => {
      if (!currentImage) return;
      markImageVerdict(currentImage.id, verdict);
      if (verdict === "crash") {
        markCrashSite(currentImage.lat, currentImage.lng);
        addAlert({
          type: "candidate-found",
          severity: "warning",
          message: `Potential crash site marked at ${currentImage.lat.toFixed(4)}N - confirm to proceed`,
        });
      }
    },
    [currentImage, markImageVerdict, markCrashSite, addAlert]
  );

  const handleConfirmSite = useCallback(
    (siteId: string) => {
      confirmMarkedCrashSite(siteId);
      addAlert({
        type: "candidate-found",
        severity: "critical",
        message: "CRASH SITE CONFIRMED - Helicopter redirecting, drone scanning for LZ",
      });
      setModalOpen(false);
    },
    [confirmMarkedCrashSite, addAlert]
  );

  // Auto-scroll thumbnail strip
  useEffect(() => {
    if (!stripRef.current) return;
    const el = stripRef.current.children[currentEvidenceIndex] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [currentEvidenceIndex]);

  // Keyboard nav in modal
  useEffect(() => {
    if (!modalOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [modalOpen, goNext, goPrev]);

  if (totalImages === 0) return null;

  // ---------- MINIMIZED BAR ----------
  if (minimized) {
    return (
      <button
        onClick={() => setMinimized(false)}
        className="flex items-center gap-2 px-3 py-1.5 border-t border-amber-500/30"
        style={{
          backgroundColor: "rgba(15, 23, 42, 0.95)",
          animation: hasPending ? "fms-pulse 2s ease-in-out infinite" : undefined,
        }}
      >
        <Eye className="w-3.5 h-3.5 text-amber-400" />
        <span className="text-[11px] font-semibold text-amber-400">
          {reviewedCount}/{totalImages} REVIEWED
        </span>
        {hasPending && (
          <span className="text-[10px] text-amber-300/70 ml-1">
            {pendingImages.length} pending
          </span>
        )}
        <ChevronLeft className="w-3 h-3 text-slate-500 ml-auto rotate-90" />
      </button>
    );
  }

  // ---------- MODAL ----------
  if (modalOpen && currentImage) {
    return (
      <ModalView
        mission={mission}
        currentImage={currentImage}
        currentEvidenceIndex={currentEvidenceIndex}
        totalImages={totalImages}
        reviewedCount={reviewedCount}
        markedSites={markedSites}
        hasUnconfirmedSites={hasUnconfirmedSites}
        setCurrentEvidenceIndex={setCurrentEvidenceIndex}
        goNext={goNext}
        goPrev={goPrev}
        handleVerdict={handleVerdict}
        handleConfirmSite={handleConfirmSite}
        setModalOpen={setModalOpen}
        setCurrentScreen={setCurrentScreen}
        addAlert={addAlert}
      />
    );
  }

  // ---------- CAROUSEL (1/4 screen) ----------
  return (
    <div
      className="border-t border-slate-700/60 shrink-0"
      style={{ backgroundColor: "rgba(15, 23, 42, 0.96)", height: "25dvh" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <Eye className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-[11px] font-bold text-white">DRONE IMAGERY</span>
          <Badge variant="outline" className="border-slate-600 text-slate-300 text-[9px] py-0 px-1.5">
            {reviewedCount}/{totalImages}
          </Badge>
          {hasPending && (
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-[9px] text-amber-400 font-medium">{pendingImages.length} pending</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="h-6 text-[9px] px-2 bg-transparent border-slate-600 text-slate-400 hover:text-white"
            onClick={() => setCurrentScreen("evidence")}
          >
            Full Review
          </Button>
          <button
            onClick={() => setMinimized(true)}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-slate-700 text-slate-500 hover:text-white transition-colors"
          >
            <Minimize2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Thumbnail strip */}
      <div className="px-2 py-2 h-[calc(100%-32px)]">
        <div ref={stripRef} className="flex gap-2 overflow-x-auto h-full scrollbar-hide pb-1">
          {mission.evidenceQueue.map((img: EvidenceImage, i: number) => (
            <button
              key={img.id}
              onClick={() => {
                setCurrentEvidenceIndex(i);
                setModalOpen(true);
              }}
              className={cn(
                "shrink-0 h-full aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all relative group",
                i === currentEvidenceIndex && !img.verdict
                  ? "border-cyan-400 ring-1 ring-cyan-400/30"
                  : img.verdict === "crash"
                    ? "border-red-500/60"
                    : img.verdict === "no-crash"
                      ? "border-emerald-500/40"
                      : img.verdict === "unsure"
                        ? "border-amber-500/40"
                        : img.isCrashSite
                          ? "border-amber-500/40"
                          : "border-slate-600 hover:border-slate-500"
              )}
            >
              <AerialThumbnail image={img} index={i} size="sm" />
              <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                <Eye className="w-4 h-4 text-white" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
