/**
 * MapView — Satellite Leaflet map for event location.
 * Uses Esri World Imagery tiles (no API key required, proper attribution included).
 * Animates flyTo on first load, when event changes, and allows manual replay.
 */
import { useEffect, useRef, useMemo, useState, useCallback } from "react";
import L from "leaflet";
import { MapPin, ExternalLink, AlertTriangle, Compass, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import "leaflet/dist/leaflet.css";

// ─── Types ───────────────────────────────────────────────────────────────────

interface MapViewProps {
  /** Human-readable venue name string */
  location: string;
  /** Coordinates — accepts {lat,lng} object (from API) or [lat,lng] tuple (from local data) */
  coordinates?:
    | { lat: number; lng: number }
    | [number, number]
    | null;
  /** Whether coordinates have been field-verified */
  verified?: boolean;
  /** Used to detect event changes and trigger re-fly animation */
  eventId?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function resolveLatLng(
  coordinates: MapViewProps["coordinates"]
): { lat: number; lng: number } | null {
  if (!coordinates) return null;
  if (Array.isArray(coordinates)) {
    const [lat, lng] = coordinates;
    if (typeof lat !== "number" || typeof lng !== "number") return null;
    if (!isFinite(lat) || !isFinite(lng)) return null;
    return { lat, lng };
  }
  if (typeof coordinates === "object" && "lat" in coordinates) {
    const { lat, lng } = coordinates;
    if (typeof lat !== "number" || typeof lng !== "number") return null;
    if (!isFinite(lat) || !isFinite(lng)) return null;
    return { lat, lng };
  }
  return null;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const ESRI_SATELLITE_URL =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const ESRI_ATTRIBUTION =
  "Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community";

const ESRI_LABELS_URL =
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}";

const CAMPUS_CENTER: [number, number] = [22.450187513059607, 73.35411248020124];
const OVERVIEW_ZOOM = 14;
const TARGET_ZOOM = 18.5;
const FLY_DURATION = 2.2; // seconds

/** Custom pulsating pinpoint marker with radar glow */
function createEventIcon(verified: boolean): L.DivIcon {
  const color = verified ? "#ef4444" : "#f59e0b";
  return L.divIcon({
    className: "custom-venue-pin",
    html: `
      <div style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;">
        <!-- Pulsing radar glow -->
        <div style="
          position:absolute;
          width:52px;height:52px;
          border-radius:50%;
          background:${color}35;
          border:1.5px solid ${color}80;
          animation:leafletPulse 2s cubic-bezier(0,0,0.2,1) infinite;
          pointer-events:none;
        "></div>
        <!-- Pin teardrop -->
        <div style="
          position:relative;
          width:26px;height:26px;
          background:${color};
          border:2.5px solid white;
          border-radius:50% 50% 50% 0;
          transform:rotate(-45deg);
          box-shadow:0 3px 10px rgba(0,0,0,0.55);
        "></div>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -36],
  });
}

// ─── Component ───────────────────────────────────────────────────────────────

export function MapView({
  location,
  coordinates,
  verified = true,
  eventId,
}: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const prevCoordKeyRef = useRef<string>("");
  const [isFlying, setIsFlying] = useState(false);

  const latLng = useMemo(() => resolveLatLng(coordinates), [
    JSON.stringify(coordinates),
  ]);

  const prefersReducedMotion =
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  const viewInMapsUrl = latLng
    ? `https://www.google.com/maps/search/?api=1&query=${latLng.lat},${latLng.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        location + " ITM SLS Baroda University Vadodara"
      )}`;

  // Function to perform the satellite dive zoom animation
  const flyToTarget = useCallback((target: [number, number], smooth: boolean = true) => {
    const map = mapInstanceRef.current;
    if (!map) return;

    map.invalidateSize();

    if (!smooth || prefersReducedMotion) {
      map.setView(target, TARGET_ZOOM);
      markerRef.current?.openPopup();
      return;
    }

    setIsFlying(true);

    // Step 1: Start from altitude overview zoom
    map.setView(CAMPUS_CENTER, OVERVIEW_ZOOM, { animate: false });

    // Step 2: Smoothly fly down to the exact venue building
    const timer = setTimeout(() => {
      map.flyTo(target, TARGET_ZOOM, {
        duration: FLY_DURATION,
        easeLinearity: 0.25,
      });

      map.once("moveend", () => {
        setIsFlying(false);
        markerRef.current?.openPopup();
      });
    }, 200);

    return () => clearTimeout(timer);
  }, [prefersReducedMotion]);

  // ── Initialize Map Once ───────────────────────────────────────────────────
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Inject pulse animation CSS keyframes if not present
    if (!document.getElementById("leaflet-pulse-style")) {
      const style = document.createElement("style");
      style.id = "leaflet-pulse-style";
      style.innerHTML = `
        @keyframes leafletPulse {
          0% { transform: scale(0.6); opacity: 0.9; }
          100% { transform: scale(1.4); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }

    const map = L.map(mapContainerRef.current, {
      center: CAMPUS_CENTER,
      zoom: OVERVIEW_ZOOM,
      zoomControl: true,
      attributionControl: true,
      scrollWheelZoom: true,
    });

    // Satellite base imagery tiles
    L.tileLayer(ESRI_SATELLITE_URL, {
      attribution: ESRI_ATTRIBUTION,
      maxZoom: 20,
      maxNativeZoom: 19,
    }).addTo(map);

    // Label overlay
    L.tileLayer(ESRI_LABELS_URL, {
      maxZoom: 20,
      maxNativeZoom: 19,
      opacity: 0.85,
      attribution: "",
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // ── Handle Coordinate Changes and Auto-trigger Zoom Animation ─────────────
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Remove existing marker
    if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }

    if (!latLng) {
      map.setView(CAMPUS_CENTER, OVERVIEW_ZOOM);
      prevCoordKeyRef.current = "";
      return;
    }

    const target: [number, number] = [latLng.lat, latLng.lng];
    const coordKey = `${eventId || ""}_${latLng.lat.toFixed(5)}_${latLng.lng.toFixed(5)}`;
    const coordChanged = prevCoordKeyRef.current !== coordKey;
    prevCoordKeyRef.current = coordKey;

    // Add marker
    const icon = createEventIcon(verified);
    const marker = L.marker(target, { icon })
      .addTo(map)
      .bindPopup(
        `<div style="font-size:13px;font-weight:700;color:#0f172a;max-width:180px;">${location}</div>` +
          (!verified
            ? '<div style="font-size:11px;color:#d97706;margin-top:3px;font-weight:500;">⚠ Building Location (Field Survey Pending)</div>'
            : '<div style="font-size:11px;color:#16a34a;margin-top:3px;font-weight:500;">✓ Verified Campus Venue</div>')
      );
    markerRef.current = marker;

    // If coordinates or event loaded/changed, trigger smooth satellite flight
    if (coordChanged) {
      const cleanup = flyToTarget(target, true);
      return () => {
        if (cleanup) cleanup();
      };
    }
  }, [eventId, latLng?.lat, latLng?.lng, verified, location, flyToTarget]);

  // Handle container resizing
  useEffect(() => {
    const timer = setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 200);
    return () => clearTimeout(timer);
  });

  const handleManualReplay = () => {
    if (latLng) {
      flyToTarget([latLng.lat, latLng.lng], true);
    }
  };

  return (
    <div className="mt-6 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Event Venue Location
          </h3>
          <p className="text-muted-foreground text-sm mt-0.5">{location}</p>
        </div>

        {latLng && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleManualReplay}
            disabled={isFlying}
            className="text-xs gap-1.5 h-8 border-primary/30 text-primary hover:bg-primary/10"
            title="Replay Satellite Zoom Animation"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${isFlying ? "animate-spin" : ""}`} />
            {isFlying ? "Flying in..." : "Replay Zoom Animation"}
          </Button>
        )}
      </div>

      {/* No coordinates warning */}
      {!latLng && (
        <div className="flex items-start gap-2 text-amber-700 dark:text-amber-400 text-sm bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-md px-3 py-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Location coordinates are not available for this venue. The map
            shows the campus area only.
          </span>
        </div>
      )}

      {/* Awaiting verification warning */}
      {latLng && !verified && (
        <div className="flex items-start gap-2 text-amber-700 dark:text-amber-400 text-sm bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-md px-3 py-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Approximate campus building location shown. Field verification in progress.
          </span>
        </div>
      )}

      {/* Satellite Map Container */}
      <div className="relative rounded-xl overflow-hidden shadow-md border border-border/80">
        <div
          ref={mapContainerRef}
          className="w-full"
          style={{ height: "340px" }}
          role="img"
          aria-label={`Satellite map showing location of ${location}`}
        />

        {/* Satellite Mode Badge Overlay */}
        <div className="absolute top-3 right-3 z-[400] bg-black/70 backdrop-blur-xs text-white text-[11px] font-medium px-2.5 py-1 rounded-md shadow-xs flex items-center gap-1.5 border border-white/20 pointer-events-none">
          <Compass className="h-3 w-3 text-sky-400" />
          Satellite Imagery (Esri World)
        </div>
      </div>

      {/* Action Links */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button asChild variant="default" size="sm" className="h-8 text-xs gap-1.5">
          <a
            href={viewInMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {latLng ? "View on Google Maps" : "Search on Google Maps"}
          </a>
        </Button>
      </div>
    </div>
  );
}
