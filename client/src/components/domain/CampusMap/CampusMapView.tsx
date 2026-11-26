import { useEffect, useState, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Tooltip,
  useMap,
  ZoomControl,
  Polyline,
} from "react-leaflet";
import L from "leaflet";
import { CAMPUS_LOCATIONS, CAMPUS_CENTER, CampusLocation } from "@/lib/geoJsonData";
import { ALL_EVENTS, UniversityEvent } from "@/lib/eventsData";
import {
  getIconByType,
  CampusCenterIcon,
  SelectedCampusCenterIcon,
  UserLocationIcon,
  RouteOriginIcon,
  RouteDestinationIcon,
} from "./MapIcons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  Navigation,
  MapPin,
  Layers,
  Globe,
  Map as MapIcon,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ExternalLink,
  Building2,
  Clock,
  X,
  Calendar,
  Layers3,
  CalendarDays,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import "leaflet/dist/leaflet.css";

// Programmatic map controller
function MapController({
  targetCoordinates,
  zoom = 17,
}: {
  targetCoordinates: [number, number] | null;
  zoom?: number;
}) {
  const map = useMap();
  useEffect(() => {
    if (targetCoordinates) {
      map.flyTo(targetCoordinates, zoom, { duration: 1.2 });
    }
  }, [targetCoordinates, zoom, map]);
  return null;
}

// Auto-fit route bounding box controller
function RouteBoundsFitter({
  coordinates,
}: {
  coordinates: [number, number][] | null;
}) {
  const map = useMap();
  useEffect(() => {
    if (coordinates && coordinates.length > 0) {
      const bounds = L.latLngBounds(coordinates);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 18 });
    }
  }, [coordinates, map]);
  return null;
}

interface CampusMapViewProps {
  selectedLocationId?: string;
  onLocationSelect?: (location: CampusLocation | null) => void;
  onGetDirectionsClick?: (location: CampusLocation) => void;
  height?: string;
  interactive?: boolean;
  showControls?: boolean;
  initialCenter?: [number, number];
  singleMarker?: boolean;
  customLocation?: CampusLocation;
  userLocation?: [number, number] | null;
  targetCoords?: [number, number] | null;
  targetZoom?: number;
  routeCoordinates?: [number, number][] | null;
  routeOrigin?: [number, number] | null;
  routeDestination?: [number, number] | null;
  showDetailsOverlay?: boolean;
}

export function CampusMapView({
  selectedLocationId,
  onLocationSelect,
  onGetDirectionsClick,
  height = "100%",
  interactive = true,
  showControls = true,
  initialCenter = CAMPUS_CENTER,
  singleMarker = false,
  customLocation,
  userLocation = null,
  targetCoords = null,
  targetZoom = 17,
  routeCoordinates = null,
  routeOrigin = null,
  routeDestination = null,
  showDetailsOverlay = true,
}: CampusMapViewProps) {
  const [activeLocation, setActiveLocation] = useState<CampusLocation | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const [mapStyle, setMapStyle] = useState<"satellite" | "street">("satellite");
  const [flyTarget, setFlyTarget] = useState<[number, number] | null>(targetCoords);
  const [flyZoom, setFlyZoom] = useState<number>(targetZoom);
  const isMobile = useIsMobile();

  // Close panel on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeLocation) {
        handleCloseDetails();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeLocation]);

  // Sync external target coordinates
  useEffect(() => {
    if (targetCoords) {
      setFlyTarget(targetCoords);
      setFlyZoom(targetZoom);
    }
  }, [targetCoords, targetZoom]);

  // Sync internal active location with prop
  useEffect(() => {
    if (selectedLocationId) {
      const loc = CAMPUS_LOCATIONS.find((l) => l.id === selectedLocationId);
      if (loc) {
        setActiveLocation(loc);
        if (loc.coordinates) {
          setFlyTarget(loc.coordinates);
          setFlyZoom(18);
        } else {
          setFlyTarget(CAMPUS_CENTER);
          setFlyZoom(17);
        }
      }
    } else {
      setActiveLocation(null);
    }
  }, [selectedLocationId]);

  const handleMarkerClick = (location: CampusLocation) => {
    if (!interactive) return;
    setActiveLocation(location);
    if (location.coordinates) {
      setFlyTarget(location.coordinates);
      setFlyZoom(18);
    }
    if (onLocationSelect) onLocationSelect(location);
  };

  const handleCloseDetails = () => {
    setActiveLocation(null);
    if (onLocationSelect) onLocationSelect(null);
  };

  const handleResetToCampus = () => {
    setActiveLocation(null);
    setFlyTarget(CAMPUS_CENTER);
    setFlyZoom(17);
    if (onLocationSelect) onLocationSelect(null);
  };

  const handleExternalDirections = (loc: CampusLocation) => {
    const coords = loc.coordinates || CAMPUS_CENTER;
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${coords[0]},${coords[1]}&travelmode=walking`,
      "_blank"
    );
  };

  // Query events associated with the selected building
  const upcomingEventsForLocation = useMemo((): UniversityEvent[] => {
    if (!activeLocation) return [];

    const directEventIds = new Set(activeLocation.events || []);

    return ALL_EVENTS.filter((event) => {
      if (directEventIds.has(event.id)) return true;

      const venue = (event.venue || event.location || "").toLowerCase();

      if (activeLocation.id === "main-auditorium" && venue.includes("auditorium")) return true;
      if (activeLocation.id === "sports-arena" && (venue.includes("ground") || venue.includes("sports"))) return true;
      if (activeLocation.id === "itm-academic" && (venue.includes("seminar hall") || venue.includes("computer lab"))) return true;
      if (activeLocation.id === "arch-design" && (venue.includes("design") || venue.includes("gallery"))) return true;
      if (activeLocation.id === "pharmacy-school" && venue.includes("pharmacy")) return true;

      return false;
    });
  }, [activeLocation]);

  // Determine which verified locations to render as markers
  let locationsToRender: CampusLocation[] = CAMPUS_LOCATIONS.filter(
    (loc) => loc.coordinates !== null
  );

  if (customLocation && customLocation.coordinates) {
    locationsToRender = [customLocation];
  } else if (singleMarker && activeLocation && activeLocation.coordinates) {
    locationsToRender = [activeLocation];
  }

  return (
    <div
      className="relative w-full h-full overflow-hidden rounded-md border border-slate-200 dark:border-slate-800 shadow-xs bg-slate-100 dark:bg-slate-900 group isolate"
      style={{ height }}
    >
      {!isMapReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/10 z-10">
          <Skeleton className="w-full h-full" />
          <div className="absolute flex flex-col items-center gap-2 text-slate-700 dark:text-slate-200">
            <Building2 className="h-6 w-6 animate-pulse text-blue-600" />
            <span className="text-sm font-medium">Loading ITM SLS Baroda Campus Map...</span>
          </div>
        </div>
      )}

      {/* Control Tools - Top Left positioned safely next to zoom controls */}
      {interactive && showControls && (
        <div className="absolute top-4 left-14 z-[400] flex items-center gap-2">
          {/* Re-center Campus Button */}
          <Button
            variant="secondary"
            size="sm"
            onClick={handleResetToCampus}
            className="shadow-sm bg-white/95 dark:bg-slate-900/95 backdrop-blur hover:bg-white text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 h-8 px-2.5 text-xs font-medium"
            title="Re-center map on ITM SLS Baroda University Campus"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
            Center Campus
          </Button>

          {/* Layer Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="secondary"
                size="sm"
                className="shadow-sm bg-white/95 dark:bg-slate-900/95 backdrop-blur hover:bg-white text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 h-8 px-2.5 text-xs font-medium"
              >
                <Layers className="h-3.5 w-3.5 mr-1.5 text-blue-600" />
                {mapStyle === "satellite" ? "Satellite" : "Street"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="z-[500] text-xs">
              <DropdownMenuItem onClick={() => setMapStyle("satellite")}>
                <Globe className="h-3.5 w-3.5 mr-2 text-blue-600" /> Esri World Imagery (Satellite)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setMapStyle("street")}>
                <MapIcon className="h-3.5 w-3.5 mr-2 text-blue-600" /> OpenStreetMap (Street View)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      <MapContainer
        center={initialCenter}
        zoom={17}
        style={{ height: "100%", width: "100%" }}
        whenReady={() => setIsMapReady(true)}
        scrollWheelZoom={interactive}
        dragging={interactive}
        touchZoom={interactive}
        doubleClickZoom={interactive}
        zoomControl={false}
      >
        {showControls && <ZoomControl position="topleft" />}

        {mapStyle === "satellite" ? (
          <TileLayer
            attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            maxZoom={19}
          />
        ) : (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
        )}

        <MapController targetCoordinates={flyTarget} zoom={flyZoom} />
        <RouteBoundsFitter coordinates={routeCoordinates} />

        {/* Walking Route Polylines matching Google Maps walking directions */}
        {routeCoordinates && routeCoordinates.length > 0 && (
          <>
            {/* White underlay line for crisp contrast against satellite tiles */}
            <Polyline
              positions={routeCoordinates}
              pathOptions={{
                color: "#ffffff",
                weight: 10,
                opacity: 0.9,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
            {/* Google Maps Blue Dotted Walking Path */}
            <Polyline
              positions={routeCoordinates}
              pathOptions={{
                color: "#1d4ed8",
                weight: 6,
                opacity: 1,
                dashArray: "1, 14",
                lineCap: "round",
                lineJoin: "round",
              }}
            />

            {/* Walking Time Pill at Route Midpoint */}
            {routeCoordinates.length > 1 && (
              <Marker
                position={routeCoordinates[Math.floor(routeCoordinates.length / 2)]}
                icon={L.divIcon({
                  html: `
                    <div class="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 shadow-xl text-[11px] font-bold text-slate-900 dark:text-white flex items-center gap-1.5 whitespace-nowrap">
                      <span class="text-blue-600">🚶</span>
                      <span>2 min</span>
                      <span class="text-slate-400 font-normal text-[10px]">130m</span>
                    </div>
                  `,
                  className: "route-time-pill",
                  iconSize: [88, 28],
                  iconAnchor: [44, 14],
                })}
              />
            )}
          </>
        )}

        {/* Route Origin Marker (A) */}
        {routeOrigin && (
          <Marker position={routeOrigin} icon={RouteOriginIcon}>
            <Popup>
              <div className="text-xs font-semibold text-blue-900">Starting Point (A)</div>
              <div className="text-[11px] font-mono text-slate-500">
                {routeOrigin[0].toFixed(6)}° N, {routeOrigin[1].toFixed(6)}° E
              </div>
            </Popup>
          </Marker>
        )}

        {/* Route Destination Marker (B) */}
        {routeDestination && (
          <Marker position={routeDestination} icon={RouteDestinationIcon}>
            <Popup>
              <div className="text-xs font-semibold text-rose-800">Destination (B)</div>
              <div className="text-[11px] font-mono text-slate-500">
                {routeDestination[0].toFixed(6)}° N, {routeDestination[1].toFixed(6)}° E
              </div>
            </Popup>
          </Marker>
        )}

        {/* Verified Campus Building Markers with Highlight Support */}
        {locationsToRender.map((loc) => {
          if (!loc.coordinates) return null;
          const isSelected = activeLocation?.id === loc.id;
          let icon: L.DivIcon;

          if (loc.id === "itmbu-main") {
            icon = isSelected ? SelectedCampusCenterIcon : CampusCenterIcon;
          } else {
            icon = getIconByType(loc.type, isSelected, loc.id);
          }

          return (
            <Marker
              key={loc.id}
              position={loc.coordinates}
              icon={icon}
              zIndexOffset={isSelected ? 1000 : 0}
              eventHandlers={{
                click: () => handleMarkerClick(loc),
              }}
            >
              <Tooltip
                direction="top"
                offset={[0, -10]}
                opacity={0.95}
                permanent={false}
                className="custom-leaflet-tooltip"
              >
                <span className="text-xs font-semibold text-slate-900">{loc.name}</span>
              </Tooltip>
            </Marker>
          );
        })}

        {/* User Current Location Marker */}
        {userLocation && (
          <Marker position={userLocation} icon={UserLocationIcon}>
            <Popup>
              <div className="text-xs font-semibold text-slate-900">Your Current Location</div>
              <div className="text-[11px] text-slate-500 font-mono">
                {userLocation[0].toFixed(6)}° N, {userLocation[1].toFixed(6)}° E
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* =========================================================================
          Desktop Responsive Compact Building Details Panel (Right-Side Docked)
          Width: 340px, stays strictly inside map viewport without covering center
          ========================================================================= */}
      {showDetailsOverlay && interactive && !isMobile && activeLocation && (
        <div className="absolute top-3 right-3 bottom-3 z-[400] w-[340px] max-w-[calc(100%-1rem)] pointer-events-none animate-in slide-in-from-right-4 duration-200">
          <Card className="h-full pointer-events-auto shadow-2xl border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-md overflow-hidden flex flex-col">
            {/* Building Photo (displayed ONLY when available) */}
            {activeLocation.photoUrl && (
              <div className="relative h-32 w-full overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                <img
                  src={activeLocation.photoUrl}
                  alt={activeLocation.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-2 h-7 w-7 p-0 bg-slate-900/70 hover:bg-slate-900 text-white rounded-full"
                  onClick={handleCloseDetails}
                  title="Close Details (Esc)"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}

            <CardHeader className={`p-3.5 pb-2 relative shrink-0 ${!activeLocation.photoUrl ? "pt-3.5" : ""}`}>
              {!activeLocation.photoUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-2 h-7 w-7 p-0 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  onClick={handleCloseDetails}
                  title="Close Details (Esc)"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}

              <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                <Badge
                  variant="outline"
                  className="text-[10px] uppercase font-semibold text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-950/40 rounded px-1.5"
                >
                  {activeLocation.category}
                </Badge>
                {activeLocation.isVerified ? (
                  <Badge className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] px-1.5 py-0 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Verified Coordinates
                  </Badge>
                ) : (
                  <Badge className="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[10px] px-1.5 py-0 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> Awaiting Verification
                  </Badge>
                )}
              </div>

              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {activeLocation.name}
              </CardTitle>

              {/* Exact Coordinates */}
              {activeLocation.coordinates ? (
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-blue-500 shrink-0" />
                  <span>
                    {activeLocation.coordinates[0].toFixed(6)}° N, {activeLocation.coordinates[1].toFixed(6)}° E
                  </span>
                </div>
              ) : (
                <div className="text-[11px] text-amber-600 dark:text-amber-400 font-sans mt-0.5">
                  Coordinates pending field survey
                </div>
              )}
            </CardHeader>

            <CardContent className="p-3.5 pt-1 space-y-3 text-xs flex-1 overflow-y-auto">
              {/* Opening Hours (displayed ONLY when available) */}
              {activeLocation.openingHours && (
                <div className="flex items-center gap-1.5 p-2 rounded bg-blue-50/60 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 text-blue-900 dark:text-blue-200 text-[11px]">
                  <Clock className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                  <span className="font-medium">Hours: {activeLocation.openingHours}</span>
                </div>
              )}

              {activeLocation.description && (
                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                  {activeLocation.description}
                </p>
              )}

              {/* Verified Facilities or Rooms */}
              {activeLocation.rooms && activeLocation.rooms.length > 0 ? (
                <div className="space-y-1">
                  <span className="font-semibold text-slate-900 dark:text-slate-200 block text-[11px]">
                    Verified Rooms:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {activeLocation.rooms.map((room, idx) => (
                      <span
                        key={idx}
                        className="inline-block px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] border border-slate-200 dark:border-slate-700 font-mono"
                      >
                        {room}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-2 rounded bg-slate-50 dark:bg-slate-800/60 text-[11px] text-slate-500 border border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
                  <Layers3 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>Floor and room information has not been verified yet.</span>
                </div>
              )}

              {/* Verified Facilities */}
              {activeLocation.facilities && activeLocation.facilities.length > 0 && (
                <div className="space-y-1">
                  <span className="font-semibold text-slate-900 dark:text-slate-200 block text-[11px]">
                    Key Facilities:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {activeLocation.facilities.map((fac, idx) => (
                      <span
                        key={idx}
                        className="inline-block px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] border border-slate-200 dark:border-slate-700"
                      >
                        {fac}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Upcoming Events Section matching database query */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-slate-200 text-[11px] flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-blue-600" />
                    Upcoming Events ({upcomingEventsForLocation.length})
                  </span>
                </div>

                {upcomingEventsForLocation.length > 0 ? (
                  <div className="space-y-2">
                    {upcomingEventsForLocation.map((evt) => (
                      <div
                        key={evt.id}
                        className="p-2 rounded border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850/60 space-y-1"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span className="font-semibold text-[11px] text-slate-900 dark:text-white leading-tight">
                            {evt.title}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-semibold shrink-0">
                            {evt.category}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <CalendarDays className="h-3 w-3 text-slate-400 shrink-0" />
                          <span>{evt.formattedDate}</span>
                        </div>
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                          Registration Open
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/60 text-[11px] text-slate-500 border border-slate-100 dark:border-slate-800">
                    No upcoming events scheduled at this location.
                  </div>
                )}
              </div>

              {/* Prominent Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button
                  className="w-full text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold shadow-xs"
                  onClick={() =>
                    onGetDirectionsClick
                      ? onGetDirectionsClick(activeLocation)
                      : handleExternalDirections(activeLocation)
                  }
                >
                  <Navigation className="h-3.5 w-3.5 mr-1.5" /> Get Directions
                </Button>
                <Button
                  variant="outline"
                  className="w-full text-xs h-7 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                  onClick={() => handleExternalDirections(activeLocation)}
                >
                  <ExternalLink className="h-3 w-3 mr-1.5" /> Open in Google Maps
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* =========================================================================
          Mobile Responsive Details Sheet (Limited to ~50% viewport height)
          ========================================================================= */}
      {showDetailsOverlay && interactive && isMobile && (
        <Sheet open={!!activeLocation} onOpenChange={(open) => !open && handleCloseDetails()}>
          <SheetContent side="bottom" className="rounded-t-lg z-[1000] p-0 max-h-[50vh] overflow-y-auto">
            {/* Available Photo */}
            {activeLocation?.photoUrl && (
              <div className="relative h-28 w-full overflow-hidden bg-slate-100">
                <img
                  src={activeLocation.photoUrl}
                  alt={activeLocation.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-4 space-y-3">
              <SheetHeader className="text-left space-y-1 pb-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Badge variant="outline" className="text-[10px] uppercase font-semibold">
                    {activeLocation?.category}
                  </Badge>
                  {activeLocation?.isVerified ? (
                    <Badge className="bg-emerald-50 text-emerald-700 text-[10px] py-0 border-emerald-200">
                      <CheckCircle2 className="h-3 w-3 mr-1" /> Verified Coordinates
                    </Badge>
                  ) : (
                    <Badge className="bg-amber-50 text-amber-700 text-[10px] py-0 border-amber-200">
                      <AlertTriangle className="h-3 w-3 mr-1" /> Awaiting Verification
                    </Badge>
                  )}
                </div>
                <SheetTitle className="text-sm font-bold leading-tight">
                  {activeLocation?.name}
                </SheetTitle>
                {activeLocation?.coordinates && (
                  <div className="text-[11px] text-slate-500 font-mono">
                    {activeLocation.coordinates[0].toFixed(6)}° N, {activeLocation.coordinates[1].toFixed(6)}° E
                  </div>
                )}
              </SheetHeader>

              {/* Opening Hours */}
              {activeLocation?.openingHours && (
                <div className="flex items-center gap-1.5 p-2 rounded bg-blue-50 text-blue-900 text-[11px]">
                  <Clock className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                  <span>Hours: {activeLocation.openingHours}</span>
                </div>
              )}

              {/* Rooms status */}
              {activeLocation?.rooms && activeLocation.rooms.length > 0 ? (
                <div className="space-y-1 text-xs">
                  <span className="font-semibold block text-[11px]">Verified Rooms:</span>
                  <div className="flex flex-wrap gap-1">
                    {activeLocation.rooms.map((room, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] border">
                        {room}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-[11px] text-slate-500">
                  Floor and room information has not been verified yet.
                </div>
              )}

              {/* Events */}
              <div className="space-y-1 pt-1 border-t">
                <span className="font-semibold text-[11px] block">
                  Upcoming Events:
                </span>
                {upcomingEventsForLocation.length > 0 ? (
                  <div className="space-y-1">
                    {upcomingEventsForLocation.map((evt) => (
                      <div key={evt.id} className="text-[11px] p-1.5 rounded bg-slate-50 border">
                        <span className="font-semibold">{evt.title}</span> — {evt.formattedDate}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-500">
                    No upcoming events scheduled at this location.
                  </div>
                )}
              </div>

              {/* Buttons */}
              <div className="space-y-2 pt-2 border-t">
                <Button
                  className="w-full text-xs h-9 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold"
                  onClick={() => {
                    if (activeLocation) {
                      if (onGetDirectionsClick) {
                        onGetDirectionsClick(activeLocation);
                      } else {
                        handleExternalDirections(activeLocation);
                      }
                    }
                  }}
                >
                  <Navigation className="h-3.5 w-3.5 mr-1.5" /> Get Directions
                </Button>
                <Button
                  variant="outline"
                  className="w-full text-xs h-8 rounded"
                  onClick={() => activeLocation && handleExternalDirections(activeLocation)}
                >
                  <ExternalLink className="h-3 w-3 mr-1.5" /> Open in Google Maps
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
