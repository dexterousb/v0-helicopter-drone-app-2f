"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type {
  MissionState,
  AppScreen,
  DroneMode,
  ImageVerdict,
  SearchPattern,
  Alert,
  MissionPhase,
  Waypoint,
  HelicopterMode,
  Obstacle,
} from "./types";
import { mockAlerts, mockEvidenceQueue, mockCrashCandidates, mockLZCandidates } from "./mock-data";
import { mockMissionState } from "./mock-data";

interface MissionContextType {
  mission: MissionState;
  currentScreen: AppScreen;
  setCurrentScreen: (screen: AppScreen) => void;
  updateDroneMode: (mode: DroneMode) => void;
  updateSearchArea: (
    areaId: string,
    center: { lat: number; lng: number }
  ) => void;
  markImageVerdict: (imageId: string, verdict: ImageVerdict) => void;
  acknowledgeAlert: (alertId: string) => void;
  selectLZ: (lzId: string) => void;
  startTask: (
    taskType: "search" | "lz-scan" | "inspect" | "relay" | "rtb"
  ) => void;
  setSearchPattern: (pattern: SearchPattern) => void;
  selectedLZ: string | null;
  currentEvidenceIndex: number;
  setCurrentEvidenceIndex: (index: number) => void;
  overlayMinimized: boolean;
  setOverlayMinimized: (minimized: boolean) => void;
  addAlert: (alert: Omit<Alert, "id" | "timestamp" | "acknowledged">) => void;
  // Phase management
  advancePhase: () => void;
  confirmCrashSite: (lat: number, lng: number) => void;
  selectLandingZone: (lzId: string) => void;
  // Mission planning
  setSearchArea: (center: { lat: number; lng: number }, radius: number) => void;
  setDroneConfig: (config: { searchPattern: SearchPattern; searchAltitude: number }) => void;
  confirmPreflightCheck: (aircraft: "drone" | "helicopter") => void;
  confirmDataLink: () => void;
  // Launch controls
  launchMission: () => void;
  updateAircraftPosition: (aircraft: "drone" | "helicopter", position: { lat: number; lng: number; altitude: number; heading: number }) => void;
  // Waypoint management
  addWaypoint: (aircraft: "drone" | "helicopter", waypoint: Omit<Waypoint, "id">) => void;
  // Waypoint progression
  completeWaypoint: (aircraft: "drone" | "helicopter", waypointId: string) => void;
  updateWaypointProgress: (aircraft: "drone" | "helicopter", progress: number) => void;
  // Crash site marking
  markCrashSite: (lat: number, lng: number) => void;
  confirmMarkedCrashSite: (siteId: string) => void;
  // Obstacles
  addObstacle: (obstacle: Omit<Obstacle, "id" | "timestamp">) => void;
  // Simulation controls
  simulateTransit: () => void;
  startSearchPhase: () => void;
  triggerImageReview: () => void;
  // Pilot map interaction
  pilotInteractionMode: "none" | "search-area" | "drone-waypoint" | "heli-waypoint";
  setPilotInteractionMode: (mode: "none" | "search-area" | "drone-waypoint" | "heli-waypoint") => void;
  setPilotDefinedSearchArea: (center: { lat: number; lng: number }) => void;
  addPilotWaypoint: (aircraft: "drone" | "helicopter", lat: number, lng: number, name?: string) => void;
  // Auto-search triggers
  droneArrivesSearchArea: () => void;
  searchComplete: () => void;
  imagesReadyForReview: boolean;
  // LZ selection with helicopter routing
  selectLZAndRouteHelicopter: (lzId: string) => void;
  confirmHelicopterLanding: () => void;
  // LZ confirmation from map
  pendingLZConfirmation: string | null;
  setPendingLZConfirmation: (lzId: string | null) => void;
  confirmLZFromMap: (lzId: string) => void;
  // Dynamic telemetry
  droneTelemetry: { alt: number; gs: number; hdg: number };
  heliTelemetry: { alt: number; gs: number; hdg: number };
  updateDroneTelemetry: (telemetry: { alt: number; gs: number; hdg: number }) => void;
  updateHeliTelemetry: (telemetry: { alt: number; gs: number; hdg: number }) => void;
  // Flight plan editing
  deleteWaypoint: (aircraft: "drone" | "helicopter", waypointId: string) => void;
  reorderWaypoint: (aircraft: "drone" | "helicopter", waypointId: string, direction: "up" | "down") => void;
  updateWaypointAltitude: (aircraft: "drone" | "helicopter", waypointId: string, altitude: number) => void;
  // Drone post-landing decision
  showDronePostLandingOptions: boolean;
  setDronePostLandingAction: (action: "orbit" | "rtb") => void;
}

const MissionContext = createContext<MissionContextType | null>(null);

export function MissionProvider({ children }: { children: ReactNode }) {
  const [mission, setMission] = useState<MissionState>(mockMissionState);
  const [currentScreen, setCurrentScreen] = useState<AppScreen>("nav");
  const [selectedLZ, setSelectedLZ] = useState<string | null>(null);
  const [currentEvidenceIndex, setCurrentEvidenceIndex] = useState(0);
  const [overlayMinimized, setOverlayMinimized] = useState(false);
  const [pilotInteractionMode, setPilotInteractionMode] = useState<"none" | "search-area" | "drone-waypoint" | "heli-waypoint">("none");
  const [imagesReadyForReview, setImagesReadyForReview] = useState(false);
  const [pendingLZConfirmation, setPendingLZConfirmation] = useState<string | null>(null);
  
  // Dynamic aircraft telemetry (updated by map animation)
  const [droneTelemetry, setDroneTelemetry] = useState({ alt: 0, gs: 0, hdg: 0 });
  const [heliTelemetry, setHeliTelemetry] = useState({ alt: 0, gs: 0, hdg: 0 });
  
  // Drone post-landing decision
  const [showDronePostLandingOptions, setShowDronePostLandingOptions] = useState(false);

  const updateDroneMode = useCallback((mode: DroneMode) => {
    setMission((prev) => ({
      ...prev,
      drone: { ...prev.drone, mode },
    }));
  }, []);

  const updateSearchArea = useCallback(
    (areaId: string, center: { lat: number; lng: number }) => {
      setMission((prev) => ({
        ...prev,
        searchAreas: prev.searchAreas.map((area) =>
          area.id === areaId ? { ...area, center } : area
        ),
      }));
    },
    []
  );

  const markImageVerdict = useCallback((imageId: string, verdict: ImageVerdict) => {
    setMission((prev) => ({
      ...prev,
      evidenceQueue: prev.evidenceQueue.map((img) =>
        img.id === imageId ? { ...img, verdict } : img
      ),
    }));
    // Auto advance to next image
    setCurrentEvidenceIndex((prev) =>
      Math.min(prev + 1, mission.evidenceQueue.length - 1)
    );
  }, [mission.evidenceQueue.length]);

  const acknowledgeAlert = useCallback((alertId: string) => {
    setMission((prev) => ({
      ...prev,
      alerts: prev.alerts.map((alert) =>
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      ),
    }));
  }, []);

  const selectLZ = useCallback((lzId: string) => {
    setSelectedLZ(lzId);
  }, []);

  const startTask = useCallback(
    (taskType: "search" | "lz-scan" | "inspect" | "relay" | "rtb") => {
      const modeMap: Record<typeof taskType, DroneMode> = {
        search: "search",
        "lz-scan": "inspect-lz",
        inspect: "inspect-lz",
        relay: "relay-orbit",
        rtb: "rtb",
      };

      const taskLabels: Record<typeof taskType, string> = {
        search: "Grid Search",
        "lz-scan": "LZ Scan",
        inspect: "Inspect Target",
        relay: "Relay Orbit",
        rtb: "Return to Base",
      };

      setMission((prev) => ({
        ...prev,
        drone: {
          ...prev.drone,
          mode: modeMap[taskType],
          currentTask: {
            label: taskLabels[taskType],
            description: `Executing ${taskLabels[taskType].toLowerCase()}`,
            sector: prev.drone.currentTask.sector,
          },
        },
      }));
    },
    []
  );

  const setSearchPattern = useCallback((pattern: SearchPattern) => {
    setMission((prev) => ({
      ...prev,
      searchAreas: prev.searchAreas.map((area, index) =>
        index === 0 ? { ...area, pattern } : area
      ),
    }));
  }, []);

  const addAlert = useCallback(
    (alert: Omit<Alert, "id" | "timestamp" | "acknowledged">) => {
      const newAlert: Alert = {
        ...alert,
        id: `a${Date.now()}`,
        timestamp: new Date(),
        acknowledged: false,
      };
      setMission((prev) => ({
        ...prev,
        alerts: [newAlert, ...prev.alerts],
      }));
    },
    []
  );

  // Phase progression logic
  const advancePhase = useCallback(() => {
    setMission((prev) => {
      const phaseOrder: MissionPhase[] = [
        "briefing", "launch", "transit", "search", 
        "crash-located", "lz-scan", "approach", "landing", "mission-complete"
      ];
      const currentIndex = phaseOrder.indexOf(prev.phase);
      const nextPhase = phaseOrder[Math.min(currentIndex + 1, phaseOrder.length - 1)];
      return { ...prev, phase: nextPhase };
    });
  }, []);

  // Confirm crash site - triggers helicopter redirect
  const confirmCrashSite = useCallback((lat: number, lng: number) => {
    setMission((prev) => ({
      ...prev,
      phase: "crash-located" as MissionPhase,
      crashSiteConfirmed: true,
      confirmedCrashCoords: { lat, lng },
      helicopter: {
        ...prev.helicopter,
        destination: { lat, lng, name: "Confirmed Crash Site" },
        mode: "transit",
      },
      drone: {
        ...prev.drone,
        mode: "relay-orbit",
        currentTask: {
          label: "Orbiting Crash Site",
          description: "Maintaining orbit, scanning for LZ candidates",
          sector: "Crash Zone",
        },
      },
    }));
    // Add alert
    addAlert({
      type: "candidate-found",
      severity: "critical",
      message: `CRASH SITE CONFIRMED at ${lat.toFixed(4)}N ${Math.abs(lng).toFixed(4)}W - Helicopter redirecting`,
    });
  }, [addAlert]);

  // Select landing zone
  const selectLandingZone = useCallback((lzId: string) => {
    const lz = mission.lzCandidates.find(l => l.id === lzId);
    if (lz) {
      setMission((prev) => ({
        ...prev,
        phase: "approach" as MissionPhase,
        selectedLZ: lzId,
        helicopter: {
          ...prev.helicopter,
          destination: { lat: lz.lat, lng: lz.lng, name: lz.name },
          mode: "approach",
        },
      }));
      setSelectedLZ(lzId);
      addAlert({
        type: "review-needed",
        severity: "info",
        message: `${lz.name} selected - Helicopter beginning approach`,
      });
    }
  }, [mission.lzCandidates, addAlert]);

  // Set search area
  const setSearchArea = useCallback((center: { lat: number; lng: number }, radius: number) => {
    setMission((prev) => ({
      ...prev,
      missionPlan: prev.missionPlan ? {
        ...prev.missionPlan,
        searchBox: { center, radius },
      } : null,
      searchAreas: prev.searchAreas.map((area, i) => 
        i === 0 ? { ...area, center, radius } : area
      ),
    }));
  }, []);

  // Set drone config
  const setDroneConfig = useCallback((config: { searchPattern: SearchPattern; searchAltitude: number }) => {
    setMission((prev) => ({
      ...prev,
      missionPlan: prev.missionPlan ? {
        ...prev.missionPlan,
        droneConfig: {
          ...prev.missionPlan.droneConfig,
          searchPattern: config.searchPattern,
          searchAltitude: config.searchAltitude,
        },
      } : null,
      searchAreas: prev.searchAreas.map((area, i) =>
        i === 0 ? { ...area, pattern: config.searchPattern } : area
      ),
    }));
  }, []);

  // Confirm preflight check
  const confirmPreflightCheck = useCallback((aircraft: "drone" | "helicopter") => {
    setMission((prev) => ({
      ...prev,
      droneReady: aircraft === "drone" ? true : prev.droneReady,
      helicopterReady: aircraft === "helicopter" ? true : prev.helicopterReady,
    }));
    addAlert({
      type: "review-needed",
      severity: "info",
      message: `${aircraft === "drone" ? "SCOUT-1" : "ORNGE-01"} preflight checks complete`,
    });
  }, [addAlert]);

  // Confirm data link
  const confirmDataLink = useCallback(() => {
    setMission((prev) => ({
      ...prev,
      dataLinkConfirmed: true,
    }));
    addAlert({
      type: "review-needed",
      severity: "info",
      message: "Data link established - All systems nominal",
    });
  }, [addAlert]);

  // Launch mission - transitions from briefing to launch
  const launchMission = useCallback(() => {
    setMission((prev) => ({
      ...prev,
      phase: "launch" as MissionPhase,
      missionTime: 1,
      drone: {
        ...prev.drone,
        mode: "takeoff" as DroneMode,
        health: {
          ...prev.drone.health,
          sensors: { eo: "active", ir: "active", lidar: "standby" },
        },
        currentTask: {
          label: "Launch Sequence",
          description: "Executing takeoff and climb to transit altitude",
          sector: "MOB",
        },
      },
      helicopter: {
        ...prev.helicopter,
        mode: "takeoff" as HelicopterMode,
        destination: prev.missionPlan?.helicopterFlightPlan.waypoints[1] 
          ? { 
              lat: prev.missionPlan.helicopterFlightPlan.waypoints[1].lat,
              lng: prev.missionPlan.helicopterFlightPlan.waypoints[1].lng,
              name: prev.missionPlan.helicopterFlightPlan.waypoints[1].name
            }
          : null,
      },
      alerts: [
        ...mockAlerts,
        {
          id: `a${Date.now()}`,
          type: "review-needed" as const,
          severity: "critical" as const,
          message: "MISSION LAUNCHED - Both aircraft departing bases",
          timestamp: new Date(),
          acknowledged: false,
        },
      ],
    }));
  }, []);

  // Update aircraft position (for simulation)
  const updateAircraftPosition = useCallback((
    aircraft: "drone" | "helicopter", 
    position: { lat: number; lng: number; altitude: number; heading: number }
  ) => {
    setMission((prev) => ({
      ...prev,
      [aircraft === "drone" ? "drone" : "helicopter"]: aircraft === "drone"
        ? { ...prev.drone, position }
        : { ...prev.helicopter, position: { ...position } },
    }));
  }, []);

  // Add waypoint
  const addWaypoint = useCallback((aircraft: "drone" | "helicopter", waypoint: Omit<Waypoint, "id">) => {
    const newWaypoint: Waypoint = {
      ...waypoint,
      id: `${aircraft[0]}-wp${Date.now()}`,
    };
    setMission((prev) => ({
      ...prev,
      missionPlan: prev.missionPlan ? {
        ...prev.missionPlan,
        [aircraft === "drone" ? "droneFlightPlan" : "helicopterFlightPlan"]: {
          ...prev.missionPlan[aircraft === "drone" ? "droneFlightPlan" : "helicopterFlightPlan"],
          waypoints: [
            ...prev.missionPlan[aircraft === "drone" ? "droneFlightPlan" : "helicopterFlightPlan"].waypoints,
            newWaypoint,
          ],
        },
      } : null,
    }));
  }, []);

  // Complete waypoint
  const completeWaypoint = useCallback((aircraft: "drone" | "helicopter", waypointId: string) => {
    const progressKey = aircraft === "drone" ? "droneWaypointProgress" : "helicopterWaypointProgress";
    setMission((prev) => {
      const currentProgress = prev[progressKey];
      const flightPlan = prev.missionPlan?.[aircraft === "drone" ? "droneFlightPlan" : "helicopterFlightPlan"];
      const nextIndex = Math.min(currentProgress.currentWaypointIndex + 1, (flightPlan?.waypoints.length || 1) - 1);
      
      return {
        ...prev,
        [progressKey]: {
          ...currentProgress,
          currentWaypointIndex: nextIndex,
          completedWaypoints: [...currentProgress.completedWaypoints, waypointId],
          progress: 0,
        },
      };
    });
    
    addAlert({
      type: "review-needed",
      severity: "info", 
      message: `${aircraft === "drone" ? "SCOUT-1" : "ORNGE-01"} reached waypoint`,
    });
  }, [addAlert]);

  // Update waypoint progress (0-100 between waypoints)
  const updateWaypointProgress = useCallback((aircraft: "drone" | "helicopter", progress: number) => {
    const progressKey = aircraft === "drone" ? "droneWaypointProgress" : "helicopterWaypointProgress";
    setMission((prev) => ({
      ...prev,
      [progressKey]: {
        ...prev[progressKey],
        progress: Math.min(100, Math.max(0, progress)),
      },
    }));
  }, []);

  // Mark a potential crash site from image review
  const markCrashSite = useCallback((lat: number, lng: number) => {
    const siteId = `cs-${Date.now()}`;
    setMission((prev) => ({
      ...prev,
      markedCrashSites: [...prev.markedCrashSites, { id: siteId, lat, lng, confirmed: false }],
    }));
    addAlert({
      type: "candidate-found",
      severity: "warning",
      message: `Potential crash site marked at ${lat.toFixed(4)}N ${Math.abs(lng).toFixed(4)}W`,
    });
  }, [addAlert]);

  // Confirm a marked crash site as the actual crash
  const confirmMarkedCrashSite = useCallback((siteId: string) => {
    setMission((prev) => {
      const site = prev.markedCrashSites.find(s => s.id === siteId);
      if (!site) return prev;
      
      return {
        ...prev,
        markedCrashSites: prev.markedCrashSites.map(s => 
          s.id === siteId ? { ...s, confirmed: true } : s
        ),
        crashSiteConfirmed: true,
        confirmedCrashCoords: { lat: site.lat, lng: site.lng },
        phase: "crash-located" as MissionPhase,
        lzCandidates: mockLZCandidates,
      };
    });
  }, []);

  // Add obstacle
  const addObstacle = useCallback((obstacle: Omit<Obstacle, "id" | "timestamp">) => {
    const newObstacle: Obstacle = {
      ...obstacle,
      id: `obs-${Date.now()}`,
      timestamp: new Date(),
    };
    setMission((prev) => ({
      ...prev,
      obstacles: [...prev.obstacles, newObstacle],
    }));
    addAlert({
      type: "collision",
      severity: "warning",
      message: `Obstacle detected: ${obstacle.type} at ${obstacle.lat.toFixed(4)}N`,
    });
  }, [addAlert]);

  // Simulate transit phase with waypoint completion
  const simulateTransit = useCallback(() => {
    setMission((prev) => ({
      ...prev,
      phase: "transit" as MissionPhase,
      drone: {
        ...prev.drone,
        mode: "transit" as DroneMode,
        currentTask: {
          label: "Transit to Search Area",
          description: "En route to crash site search area",
          sector: "Transit",
        },
      },
      helicopter: {
        ...prev.helicopter,
        mode: "transit" as HelicopterMode,
      },
    }));
  }, []);

  // Start search phase - drone begins search pattern
  const startSearchPhase = useCallback(() => {
    setMission((prev) => ({
      ...prev,
      phase: "search" as MissionPhase,
      drone: {
        ...prev.drone,
        mode: "search" as DroneMode,
        currentTask: {
          label: "Grid Search Active",
          description: "Scanning for crash site",
          sector: "Search Area Alpha",
        },
      },
      searchAreas: prev.searchAreas.map((area, i) =>
        i === 0 ? { ...area, coverage: 0 } : area
      ),
    }));
  }, []);

  // Trigger image review - adds evidence images during search
  const triggerImageReview = useCallback(() => {
    setMission((prev) => ({
      ...prev,
      evidenceQueue: mockEvidenceQueue,
      crashCandidates: mockCrashCandidates,
    }));
    addAlert({
      type: "review-needed",
      severity: "critical",
      message: "IMAGES RECEIVED - Review required for potential crash sites",
    });
  }, [addAlert]);

  // Drone automatically starts search when arriving at search area
  const droneArrivesSearchArea = useCallback(() => {
    setMission((prev) => ({
      ...prev,
      phase: "search" as MissionPhase,
      drone: {
        ...prev.drone,
        mode: "search" as DroneMode,
        position: {
          ...prev.drone.position,
          altitude: 400,
        },
        currentTask: {
          label: "Grid Search Active",
          description: "Automatically scanning for crash site",
          sector: "Search Area Alpha",
        },
      },
      searchAreas: prev.searchAreas.map((area, i) =>
        i === 0 ? { ...area, coverage: 0 } : area
      ),
      helicopter: {
        ...prev.helicopter,
        mode: "hold" as HelicopterMode,
      },
    }));
    addAlert({
      type: "review-needed",
      severity: "critical",
      message: "SCOUT-1 IN SEARCH AREA - Grid search pattern initiated automatically",
    });
  }, [addAlert]);

  // Search complete - automatically sends images for review
  const searchComplete = useCallback(() => {
    setMission((prev) => ({
      ...prev,
      evidenceQueue: mockEvidenceQueue,
      crashCandidates: mockCrashCandidates,
      searchAreas: prev.searchAreas.map((area, i) =>
        i === 0 ? { ...area, coverage: 100 } : area
      ),
      drone: {
        ...prev.drone,
        mode: "relay-orbit" as DroneMode,
        currentTask: {
          label: "Search Complete - Orbiting",
          description: "12 images transmitted for pilot review",
          sector: "Search Area Alpha",
        },
      },
    }));
    setImagesReadyForReview(true);
    addAlert({
      type: "review-needed",
      severity: "critical",
      message: "SEARCH COMPLETE - 12 images ready for review. Tap REVIEW to identify crash site.",
    });
  }, [addAlert]);

  // Select LZ and automatically route helicopter to it (keeps drone in search area orbit)
  const selectLZAndRouteHelicopter = useCallback((lzId: string) => {
    const lz = mission.lzCandidates.find(l => l.id === lzId);
    if (lz) {
      // Find the recommended LZ (best score)
      const recommendedLZ = mission.lzCandidates.reduce((best, current) => {
        const scoreOrder: Record<string, number> = { A: 4, B: 3, C: 2, D: 1 };
        return (scoreOrder[current.score] || 0) > (scoreOrder[best.score] || 0) ? current : best;
      }, mission.lzCandidates[0]);
      
      const isRecommended = lz.id === recommendedLZ.id;
      const searchCenter = mission.missionPlan?.searchBox?.center || { lat: 45.485, lng: -75.91 };
      
      setMission((prev) => ({
        ...prev,
        phase: "approach" as MissionPhase,
        selectedLZ: lzId,
        helicopter: {
          ...prev.helicopter,
          destination: { lat: lz.lat, lng: lz.lng, name: lz.name },
          mode: "approach" as HelicopterMode,
          speed: 80,
          // Don't reset helicopter position - let it continue from current position
        },
        drone: {
          ...prev.drone,
          mode: "relay-orbit" as DroneMode,
          currentTask: {
            label: "Overwatch Orbit",
            description: `Monitoring helicopter approach to ${lz.name}`,
            sector: "Search Area",
          },
          // Keep drone in search area orbit, not at LZ
        },
        // Add LZ waypoint to helicopter flight plan without resetting progress
        missionPlan: prev.missionPlan ? {
          ...prev.missionPlan,
          helicopterFlightPlan: {
            ...prev.missionPlan.helicopterFlightPlan,
            waypoints: [
              ...prev.missionPlan.helicopterFlightPlan.waypoints,
              {
                id: `h-wp-lz-${Date.now()}`,
                name: lz.name,
                lat: lz.lat,
                lng: lz.lng,
                eta: 0,
                altitude: 100,
                type: "transit" as const,
              },
            ],
          },
        } : null,
      }));
      
      setSelectedLZ(lzId);
      addAlert({
        type: "candidate-found",
        severity: isRecommended ? "info" : "warning",
        message: `${lz.name} selected${isRecommended ? " (RECOMMENDED)" : ""} - ORNGE-01 proceeding to LZ`,
      });
    }
  }, [mission.lzCandidates, mission.missionPlan?.searchBox?.center, addAlert]);

  // Confirm helicopter landing - updates helicopter status with ground values
  const confirmHelicopterLanding = useCallback(() => {
    const selectedLzData = mission.lzCandidates.find(lz => lz.id === mission.selectedLZ);
    
    setMission((prev) => ({
      ...prev,
      phase: "landing" as MissionPhase,
      helicopter: {
        ...prev.helicopter,
        mode: "landing" as HelicopterMode,
        speed: 0,
        position: selectedLzData ? {
          lat: selectedLzData.lat,
          lng: selectedLzData.lng,
          altitude: 0,
          heading: prev.helicopter.position.heading,
        } : {
          ...prev.helicopter.position,
          altitude: 0,
        },
      },
      drone: {
        ...prev.drone,
        mode: "relay-orbit" as DroneMode,
        currentTask: {
          label: "Overwatch Orbit",
          description: "Providing aerial support during landing",
          sector: "Search Area",
        },
      },
    }));
    
    // Update telemetry for landed state
    setHeliTelemetry({ alt: 0, gs: 0, hdg: heliTelemetry.hdg });
    
    addAlert({
      type: "candidate-found",
      severity: "critical",
      message: "ORNGE-01 LANDING - Medical team deploying to crash site",
    });
    
    // Transition to on-ground after 3s, then prompt for drone decision
    setTimeout(() => {
      setMission((prev) => ({
        ...prev,
        helicopter: {
          ...prev.helicopter,
          mode: "on-ground" as HelicopterMode,
        },
      }));
      addAlert({
        type: "review-needed",
        severity: "info",
        message: "ORNGE-01 ON GROUND - Medical team deployed",
      });
      // Show drone decision card
      setShowDronePostLandingOptions(true);
      addAlert({
        type: "review-needed",
        severity: "warning",
        message: "SCOUT-1 AWAITING ORDERS - Select overwatch orbit or return to base",
      });
    }, 3000);
  }, [mission.lzCandidates, mission.selectedLZ, heliTelemetry.hdg, addAlert]);

  // Pilot decides what the drone does after helicopter lands
  const setDronePostLandingAction = useCallback((action: "orbit" | "rtb") => {
    setShowDronePostLandingOptions(false);
    
    if (action === "orbit") {
      setMission((prev) => ({
        ...prev,
        phase: "mission-complete" as MissionPhase,
        drone: {
          ...prev.drone,
          mode: "relay-orbit" as DroneMode,
          currentTask: {
            label: "Overwatch Orbit",
            description: "Maintaining aerial overwatch for ground team",
            sector: "LZ Area",
          },
        },
      }));
      addAlert({
        type: "review-needed",
        severity: "info",
        message: "SCOUT-1 maintaining overwatch orbit - MISSION COMPLETE",
      });
    } else {
      setMission((prev) => ({
        ...prev,
        phase: "mission-complete" as MissionPhase,
        drone: {
          ...prev.drone,
          mode: "rtb" as DroneMode,
          currentTask: {
            label: "Return to Base",
            description: "Returning to launch point",
            sector: "Transit",
          },
        },
      }));
      addAlert({
        type: "review-needed",
        severity: "info",
        message: "SCOUT-1 RTB initiated - MISSION COMPLETE",
      });
    }
  }, [addAlert]);

  // Confirm LZ from map click (shows confirmation dialog first)
  const confirmLZFromMap = useCallback((lzId: string) => {
    const lz = mission.lzCandidates.find(l => l.id === lzId);
    if (lz && mission.phase === "approach") {
      confirmHelicopterLanding();
    } else if (lz) {
      // Set pending confirmation
      setPendingLZConfirmation(lzId);
    }
  }, [mission.lzCandidates, mission.phase, confirmHelicopterLanding]);

  // Telemetry update functions for map animation sync
  const updateDroneTelemetry = useCallback((telemetry: { alt: number; gs: number; hdg: number }) => {
    setDroneTelemetry(telemetry);
  }, []);

  const updateHeliTelemetry = useCallback((telemetry: { alt: number; gs: number; hdg: number }) => {
    setHeliTelemetry(telemetry);
  }, []);

  // Pilot defines search area by clicking on map
  const setPilotDefinedSearchArea = useCallback((center: { lat: number; lng: number }) => {
    setMission((prev) => ({
      ...prev,
      missionPlan: prev.missionPlan ? {
        ...prev.missionPlan,
        searchBox: { center, radius: prev.missionPlan.searchBox.radius },
        // Update drone flight plan to end at search area
        droneFlightPlan: {
          ...prev.missionPlan.droneFlightPlan,
          waypoints: prev.missionPlan.droneFlightPlan.waypoints.map((wp, i, arr) => 
            i === arr.length - 1 ? { ...wp, lat: center.lat, lng: center.lng, name: "Search Area" } : wp
          ),
        },
      } : null,
      searchAreas: prev.searchAreas.map((area, i) =>
        i === 0 ? { ...area, center } : area
      ),
      initialCrashCoords: center,
    }));
    setPilotInteractionMode("none");
    addAlert({
      type: "review-needed",
      severity: "info",
      message: `Search area defined at ${center.lat.toFixed(4)}N ${Math.abs(center.lng).toFixed(4)}W`,
    });
  }, [addAlert]);

  // Pilot adds a waypoint by clicking on map
  const addPilotWaypoint = useCallback((aircraft: "drone" | "helicopter", lat: number, lng: number, name?: string) => {
    const flightPlanKey = aircraft === "drone" ? "droneFlightPlan" : "helicopterFlightPlan";
    const wpCount = mission.missionPlan?.[flightPlanKey].waypoints.length || 0;
    const wpName = name || `WP-${wpCount + 1}`;
    
    setMission((prev) => ({
      ...prev,
      missionPlan: prev.missionPlan ? {
        ...prev.missionPlan,
        [flightPlanKey]: {
          ...prev.missionPlan[flightPlanKey],
          waypoints: [
            ...prev.missionPlan[flightPlanKey].waypoints,
            {
              id: `${aircraft[0]}-wp-pilot-${Date.now()}`,
              name: wpName,
              lat,
              lng,
              eta: 0,
              altitude: aircraft === "drone" ? 400 : 2500,
              type: "transit" as const,
            },
          ],
        },
      } : null,
    }));
    setPilotInteractionMode("none");
    addAlert({
      type: "review-needed",
      severity: "info",
      message: `Waypoint "${wpName}" added for ${aircraft === "drone" ? "SCOUT-1" : "ORNGE-01"}`,
    });
  }, [addAlert, mission.missionPlan]);

  // Delete waypoint from flight plan
  const deleteWaypoint = useCallback((aircraft: "drone" | "helicopter", waypointId: string) => {
    const flightPlanKey = aircraft === "drone" ? "droneFlightPlan" : "helicopterFlightPlan";
    const progressKey = aircraft === "drone" ? "droneWaypointProgress" : "helicopterWaypointProgress";
    
    setMission((prev) => {
      const currentWaypoints = prev.missionPlan?.[flightPlanKey].waypoints || [];
      const deletedIndex = currentWaypoints.findIndex(wp => wp.id === waypointId);
      const currentProgress = prev[progressKey];
      
      // Don't delete completed waypoints or current active waypoint
      if (deletedIndex <= currentProgress.currentWaypointIndex) {
        return prev;
      }
      
      return {
        ...prev,
        missionPlan: prev.missionPlan ? {
          ...prev.missionPlan,
          [flightPlanKey]: {
            ...prev.missionPlan[flightPlanKey],
            waypoints: currentWaypoints.filter(wp => wp.id !== waypointId),
          },
        } : null,
      };
    });
    
    addAlert({
      type: "review-needed",
      severity: "warning",
      message: `Waypoint removed from ${aircraft === "drone" ? "SCOUT-1" : "ORNGE-01"} flight plan`,
    });
  }, [addAlert]);

  // Reorder waypoint in flight plan
  const reorderWaypoint = useCallback((aircraft: "drone" | "helicopter", waypointId: string, direction: "up" | "down") => {
    const flightPlanKey = aircraft === "drone" ? "droneFlightPlan" : "helicopterFlightPlan";
    const progressKey = aircraft === "drone" ? "droneWaypointProgress" : "helicopterWaypointProgress";
    
    setMission((prev) => {
      const currentWaypoints = [...(prev.missionPlan?.[flightPlanKey].waypoints || [])];
      const waypointIndex = currentWaypoints.findIndex(wp => wp.id === waypointId);
      const currentProgress = prev[progressKey];
      
      // Don't reorder completed waypoints or current active waypoint
      if (waypointIndex <= currentProgress.currentWaypointIndex) {
        return prev;
      }
      
      const newIndex = direction === "up" ? waypointIndex - 1 : waypointIndex + 1;
      
      // Check bounds and don't move past active waypoint
      if (newIndex < 0 || newIndex >= currentWaypoints.length || newIndex <= currentProgress.currentWaypointIndex) {
        return prev;
      }
      
      // Swap waypoints
      [currentWaypoints[waypointIndex], currentWaypoints[newIndex]] = 
        [currentWaypoints[newIndex], currentWaypoints[waypointIndex]];
      
      return {
        ...prev,
        missionPlan: prev.missionPlan ? {
          ...prev.missionPlan,
          [flightPlanKey]: {
            ...prev.missionPlan[flightPlanKey],
            waypoints: currentWaypoints,
          },
        } : null,
      };
    });
    
    addAlert({
      type: "review-needed",
      severity: "info",
      message: `Waypoint reordered in ${aircraft === "drone" ? "SCOUT-1" : "ORNGE-01"} flight plan`,
    });
  }, [addAlert]);

  // Update waypoint altitude
  const updateWaypointAltitude = useCallback((aircraft: "drone" | "helicopter", waypointId: string, altitude: number) => {
    const flightPlanKey = aircraft === "drone" ? "droneFlightPlan" : "helicopterFlightPlan";
    
    setMission((prev) => {
      const currentWaypoints = prev.missionPlan?.[flightPlanKey].waypoints || [];
      
      return {
        ...prev,
        missionPlan: prev.missionPlan ? {
          ...prev.missionPlan,
          [flightPlanKey]: {
            ...prev.missionPlan[flightPlanKey],
            waypoints: currentWaypoints.map(wp => 
              wp.id === waypointId ? { ...wp, altitude: Math.max(0, altitude) } : wp
            ),
          },
        } : null,
      };
    });
  }, []);

  return (
    <MissionContext.Provider
      value={{
        mission,
        currentScreen,
        setCurrentScreen,
        updateDroneMode,
        updateSearchArea,
        markImageVerdict,
        acknowledgeAlert,
        selectLZ,
        startTask,
        setSearchPattern,
        selectedLZ,
        currentEvidenceIndex,
        setCurrentEvidenceIndex,
        overlayMinimized,
        setOverlayMinimized,
        addAlert,
        advancePhase,
        confirmCrashSite,
        selectLandingZone,
        setSearchArea,
        setDroneConfig,
        confirmPreflightCheck,
        confirmDataLink,
        launchMission,
        updateAircraftPosition,
        addWaypoint,
        completeWaypoint,
        updateWaypointProgress,
        markCrashSite,
        confirmMarkedCrashSite,
        addObstacle,
        simulateTransit,
        startSearchPhase,
        triggerImageReview,
        pilotInteractionMode,
        setPilotInteractionMode,
        setPilotDefinedSearchArea,
        addPilotWaypoint,
        droneArrivesSearchArea,
        searchComplete,
        imagesReadyForReview,
        selectLZAndRouteHelicopter,
        confirmHelicopterLanding,
        pendingLZConfirmation,
        setPendingLZConfirmation,
        confirmLZFromMap,
        droneTelemetry,
        heliTelemetry,
        updateDroneTelemetry,
        updateHeliTelemetry,
        deleteWaypoint,
        reorderWaypoint,
        updateWaypointAltitude,
        showDronePostLandingOptions,
        setDronePostLandingAction,
      }}
    >
      {children}
    </MissionContext.Provider>
  );
}

export function useMission() {
  const context = useContext(MissionContext);
  if (!context) {
    throw new Error("useMission must be used within a MissionProvider");
  }
  return context;
}
