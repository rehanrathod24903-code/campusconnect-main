import { useState, useMemo, useEffect } from "react";
import { CampusMapView } from "@/components/domain/CampusMap/CampusMapView";
import {
  CAMPUS_LOCATIONS,
  CAMPUS_CENTER,
  CAMPUS_CATEGORIES,
  ALL_FACILITIES,
  VERIFIED_LOCATIONS,
  LOCATIONS_WITH_COORDINATES,
  CampusLocation,
} from "@/lib/geoJsonData";
import {
  calculateWalkingRoute,
  getGoogleMapsWalkingUrl,
  RouteResult,
} from "@/lib/routingService";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Search,
  MapPin,
  Navigation,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Building2,
  ExternalLink,
  X,
  Compass,
  ArrowLeft,
  ArrowUpDown,
  Footprints,
  Clock,
  Loader2,
  Route as RouteIcon,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";

export default function CampusMap() {
  const { toast } = useToast();
  const isMobile = useIsMobile();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All Categories");
  const [selectedFacility, setSelectedFacility] = useState<string>("all");
  const [verificationFilter, setVerificationFilter] = useState<"all" | "verified" | "pending">("all");
  const [activeLocationId, setActiveLocationId] = useState<string | undefined>(undefined);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  // Directions Mode State
  const [isDirectionsMode, setIsDirectionsMode] = useState(false);
  const [startType, setStartType] = useState<"current" | "location">("location");
  const [startLocationId, setStartLocationId] = useState<string>("itm-academic");
  const [destLocationId, setDestLocationId] = useState<string>("itmbu-main");
  const [routeResult, setRouteResult] = useState<RouteResult | null>(null);
  const [isCalculatingRoute, setIsCalculatingRoute] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  // Auto-calculate route on directions mode entry
  useEffect(() => {
    if (isDirectionsMode && !routeResult && !isCalculatingRoute) {
      handleCalculateRoute();
    }
  }, [isDirectionsMode, startLocationId, destLocationId, startType]);

  // Active selected location object
  const activeLocation = useMemo(() => {
    if (!activeLocationId) return null;
    return CAMPUS_LOCATIONS.find((l) => l.id === activeLocationId) || null;
  }, [activeLocationId]);

  // Synchronized search and filtering
  const filteredLocations = useMemo(() => {
    return CAMPUS_LOCATIONS.filter((loc) => {
      // 1. Search query (matches name, shortName, description, rooms, or facilities)
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        query === "" ||
        loc.name.toLowerCase().includes(query) ||
        (loc.shortName?.toLowerCase().includes(query) ?? false) ||
        (loc.description?.toLowerCase().includes(query) ?? false) ||
        (loc.facilities?.some((f) => f.toLowerCase().includes(query)) ?? false) ||
        (loc.rooms?.some((r) => r.toLowerCase().includes(query)) ?? false);

      // 2. Category filter
      const matchesCategory =
        selectedCategory === "All Categories" || loc.category === selectedCategory;

      // 3. Facility filter
      const matchesFacility =
        selectedFacility === "all" ||
        (loc.facilities?.includes(selectedFacility) ?? false) ||
        (loc.rooms?.some((r) => r.includes(selectedFacility)) ?? false);

      // 4. Verification filter
      const matchesVerification =
        verificationFilter === "all" ||
        (verificationFilter === "verified" && loc.isVerified) ||
        (verificationFilter === "pending" && !loc.isVerified);

      return matchesSearch && matchesCategory && matchesFacility && matchesVerification;
    });
  }, [searchQuery, selectedCategory, selectedFacility, verificationFilter]);

  // Handle building selection from directory or map marker
  const handleLocationSelect = (loc: CampusLocation | null) => {
    if (loc) {
      setActiveLocationId(loc.id);
    } else {
      setActiveLocationId(undefined);
    }
  };

  // Reset all exploration filters
  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All Categories");
    setSelectedFacility("all");
    setVerificationFilter("all");
    setActiveLocationId(undefined);
  };

  // Locate Me with graceful browser geolocation
  const handleLocateMe = (callback?: (coords: [number, number]) => void) => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation Unsupported",
        description: "Your browser does not support geolocation.",
        variant: "destructive",
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const coords: [number, number] = [
          position.coords.latitude,
          position.coords.longitude,
        ];
        setUserLocation(coords);
        if (callback) {
          callback(coords);
        } else {
          toast({
            title: "Current Location Acquired",
            description: `Centered at ${coords[0].toFixed(6)}° N, ${coords[1].toFixed(6)}° E`,
          });
        }
      },
      (error) => {
        setIsLocating(false);
        let message = "Could not retrieve your current location.";
        if (error.code === error.PERMISSION_DENIED) {
          message =
            "Location permission was denied. Please allow location permissions in your browser settings or select a campus building.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = "Location signal is unavailable on your device.";
        } else if (error.code === error.TIMEOUT) {
          message = "Location request timed out. Please try again.";
        }
        toast({
          title: "Location Notice",
          description: message,
          variant: "destructive",
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  // Open Get Directions mode pre-filling destination
  const handleOpenDirectionsForLocation = (location: CampusLocation) => {
    setIsDirectionsMode(true);
    setDestLocationId(location.id);

    // If start is same as dest, pick a different start
    if (startLocationId === location.id) {
      const other = VERIFIED_LOCATIONS.find((l) => l.id !== location.id);
      if (other) setStartLocationId(other.id);
    }

    setRouteResult(null);
    setRouteError(null);
  };

  // Compute origin coordinates
  const getOriginCoordinates = (): [number, number] | null => {
    if (startType === "current") {
      return userLocation;
    }
    const loc = CAMPUS_LOCATIONS.find((l) => l.id === startLocationId);
    return loc?.coordinates || CAMPUS_CENTER;
  };

  // Compute destination coordinates
  const getDestinationCoordinates = (): [number, number] | null => {
    const loc = CAMPUS_LOCATIONS.find((l) => l.id === destLocationId);
    return loc?.coordinates || CAMPUS_CENTER;
  };

  // Calculate Walking Route
  const handleCalculateRoute = async () => {
    setRouteError(null);

    // If starting point is current location and not acquired yet, request it
    let origin = getOriginCoordinates();
    if (startType === "current" && !origin) {
      handleLocateMe(async (coords) => {
        await executeRouting(coords, getDestinationCoordinates());
      });
      return;
    }

    const destination = getDestinationCoordinates();
    await executeRouting(origin, destination);
  };

  const executeRouting = async (
    origin: [number, number] | null,
    destination: [number, number] | null
  ) => {
    if (!origin) {
      setRouteError("Starting point coordinates are missing. Please allow location access or choose a campus building.");
      return;
    }
    if (!destination) {
      setRouteError("Destination coordinates are missing. Please select a destination building.");
      return;
    }

    setIsCalculatingRoute(true);
    try {
      const result = await calculateWalkingRoute(origin, destination);
      setRouteResult(result);
      setRouteError(null);
      toast({
        title: "Walking Route Ready",
        description: `${result.formattedDistance} · approx. ${result.formattedDuration}`,
      });
    } catch (err: any) {
      setRouteResult(null);
      setRouteError(err?.message || "Walking route calculation failed. You can use external Google Maps walking directions.");
    } finally {
      setIsCalculatingRoute(false);
    }
  };

  // Swap starting location and destination
  const handleSwapRoutePoints = () => {
    if (startType === "current") {
      toast({
        title: "Swap Notice",
        description: "Cannot set your live device location as a destination. Switch starting point to a building first.",
      });
      return;
    }
    const prevStart = startLocationId;
    setStartLocationId(destLocationId);
    setDestLocationId(prevStart);
    setRouteResult(null);
    setRouteError(null);
  };

  // Exit directions mode
  const handleExitDirections = () => {
    setIsDirectionsMode(false);
    setRouteResult(null);
    setRouteError(null);
  };

  const currentOrigin = getOriginCoordinates();
  const currentDest = getDestinationCoordinates();
  const externalGoogleMapsUrl =
    currentOrigin && currentDest
      ? getGoogleMapsWalkingUrl(currentOrigin, currentDest)
      : `https://www.google.com/maps/search/?api=1&query=${CAMPUS_CENTER[0]},${CAMPUS_CENTER[1]}`;

  const verifiedCount = CAMPUS_LOCATIONS.filter((l) => l.isVerified).length;
  const pendingCount = CAMPUS_LOCATIONS.filter((l) => !l.isVerified).length;

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950">
      {/* Institutional Header & Navigation Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs z-10">
        <div className="container mx-auto px-4 py-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/" className="text-slate-500 hover:text-blue-600">
                      Home
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="font-semibold text-slate-900 dark:text-white">
                      Campus Map
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <h1 className="text-xl sm:text-2xl font-bold font-heading text-slate-900 dark:text-white mt-1">
                ITM SLS Baroda University Campus Map & Navigation
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                <span>Paldi, Jarod-Savli Road, Vadodara</span>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <span className="font-mono text-slate-600 dark:text-slate-300">
                  22.450188° N, 73.354112° E
                </span>
                <a
                  href="https://maps.app.goo.gl/8hQCGjWmM7yqYc7Q7"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium ml-1"
                >
                  Google Maps Pin
                  <ExternalLink className="h-3 w-3 inline" />
                </a>
              </p>
            </div>

            {/* Quick Action Badges / Mode Switch */}
            <div className="flex items-center gap-2 flex-wrap">
              {!isDirectionsMode ? (
                <Button
                  size="sm"
                  onClick={() => setIsDirectionsMode(true)}
                  className="h-8 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded-md font-semibold shadow-xs"
                >
                  <Navigation className="h-3.5 w-3.5 mr-1.5" /> Get Directions
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExitDirections}
                  className="h-8 text-xs rounded-md border-slate-200 dark:border-slate-700"
                >
                  <ArrowLeft className="h-3.5 w-3.5 mr-1.5" /> Back to Directory
                </Button>
              )}

              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span className="font-semibold">{verifiedCount} Verified Landmarks</span>
              </div>
            </div>
          </div>

          {/* Search & Filter Controls (active in exploration mode) */}
          {!isDirectionsMode && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 pt-1">
              {/* Search Input */}
              <div className="relative lg:col-span-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search buildings, rooms, facilities (e.g. AI, VC, Cricket)..."
                  className="pl-9 h-9 text-xs bg-slate-50/50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 rounded-md"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Category Dropdown */}
              <div className="lg:col-span-3">
                <Select
                  value={selectedCategory}
                  onValueChange={(val) => setSelectedCategory(val)}
                >
                  <SelectTrigger className="h-9 text-xs rounded-md border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent className="text-xs">
                    {CAMPUS_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Facility / Room Dropdown */}
              <div className="lg:col-span-3">
                <Select
                  value={selectedFacility}
                  onValueChange={(val) => setSelectedFacility(val)}
                >
                  <SelectTrigger className="h-9 text-xs rounded-md border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                    <SelectValue placeholder="All Facilities" />
                  </SelectTrigger>
                  <SelectContent className="text-xs max-h-60">
                    <SelectItem value="all">All Facilities & Rooms</SelectItem>
                    {ALL_FACILITIES.map((fac) => (
                      <SelectItem key={fac} value={fac}>
                        {fac}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Locate Me Action Button */}
              <div className="lg:col-span-2 flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleLocateMe()}
                  disabled={isLocating}
                  className="w-full h-9 text-xs rounded-md border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950 font-medium"
                >
                  <Navigation className={`h-3.5 w-3.5 mr-1.5 ${isLocating ? "animate-spin" : ""}`} />
                  {isLocating ? "Locating..." : "Locate Me"}
                </Button>

                {(searchQuery || selectedCategory !== "All Categories" || selectedFacility !== "all" || verificationFilter !== "all") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleResetFilters}
                    className="h-9 px-2 text-xs text-slate-500 hover:text-slate-800 shrink-0"
                    title="Clear all filters"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Map & Navigation Layout */}
      <div className="flex-1 flex flex-col md:flex-row relative overflow-hidden min-w-0">
        {/* Left Sidebar: Campus Directory OR Get Directions Panel (350px wide) */}
        <div className="w-full md:w-[350px] border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col shrink-0 max-h-[40vh] md:max-h-[calc(100vh-10.5rem)] overflow-hidden min-w-0">
          {/* =========================================================================
              VIEW A: GET DIRECTIONS PANEL
              ========================================================================= */}
          {isDirectionsMode ? (
            <div className="flex flex-col h-full overflow-y-auto p-4 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-md bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-blue-600">
                    <Navigation className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Campus Walking Directions
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Calculates genuine walking route on campus
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleExitDirections}
                  className="h-7 w-7 p-0 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Origin Selection */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-600 inline-block" />
                  Starting Point (A)
                </label>
                <div className="grid grid-cols-2 gap-1 mb-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant={startType === "location" ? "default" : "outline"}
                    className={`h-7 text-[11px] rounded ${
                      startType === "location" ? "bg-blue-600 text-white" : ""
                    }`}
                    onClick={() => setStartType("location")}
                  >
                    Campus Building
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={startType === "current" ? "default" : "outline"}
                    className={`h-7 text-[11px] rounded ${
                      startType === "current" ? "bg-blue-600 text-white" : ""
                    }`}
                    onClick={() => {
                      setStartType("current");
                      if (!userLocation) {
                        handleLocateMe();
                      }
                    }}
                  >
                    My Current Location
                  </Button>
                </div>

                {startType === "location" ? (
                  <Select
                    value={startLocationId}
                    onValueChange={(val) => {
                      setStartLocationId(val);
                      setRouteResult(null);
                    }}
                  >
                    <SelectTrigger className="h-8 text-xs rounded border-slate-200 dark:border-slate-700">
                      <SelectValue placeholder="Select Starting Building" />
                    </SelectTrigger>
                    <SelectContent className="text-xs">
                      {LOCATIONS_WITH_COORDINATES.map((loc) => (
                        <SelectItem key={loc.id} value={loc.id}>
                          {loc.shortName || loc.name}
                          {!loc.isVerified ? " (Coordinates Provided)" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="p-2 rounded bg-slate-50 dark:bg-slate-800 border text-[11px] flex items-center justify-between">
                    <span className="text-slate-700 dark:text-slate-300">
                      {userLocation
                        ? `GPS: ${userLocation[0].toFixed(5)}° N, ${userLocation[1].toFixed(5)}° E`
                        : "Location not yet acquired"}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleLocateMe()}
                      disabled={isLocating}
                      className="h-6 text-[10px] text-blue-600 px-1.5"
                    >
                      {isLocating ? "Locating..." : "Refresh GPS"}
                    </Button>
                  </div>
                )}
              </div>

              {/* Swap Button */}
              <div className="flex justify-center -my-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSwapRoutePoints}
                  className="h-7 px-2 text-[11px] text-slate-500 hover:text-blue-600"
                  title="Swap Starting Point and Destination"
                >
                  <ArrowUpDown className="h-3.5 w-3.5 mr-1" /> Swap Locations
                </Button>
              </div>

              {/* Destination Selection */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-600 inline-block" />
                  Destination Building (B)
                </label>
                <Select
                  value={destLocationId}
                  onValueChange={(val) => {
                    setDestLocationId(val);
                    setRouteResult(null);
                  }}
                >
                  <SelectTrigger className="h-8 text-xs rounded border-slate-200 dark:border-slate-700">
                    <SelectValue placeholder="Select Destination Building" />
                  </SelectTrigger>
                  <SelectContent className="text-xs">
                    {LOCATIONS_WITH_COORDINATES.map((loc) => (
                      <SelectItem key={loc.id} value={loc.id}>
                        {loc.shortName || loc.name}
                        {!loc.isVerified ? " (Coordinates Provided)" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Calculate Route Action */}
              <Button
                className="w-full text-xs h-9 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold"
                onClick={handleCalculateRoute}
                disabled={isCalculatingRoute}
              >
                {isCalculatingRoute ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                    Calculating Walking Route...
                  </>
                ) : (
                  <>
                    <Footprints className="h-3.5 w-3.5 mr-1.5" /> Find Walking Route
                  </>
                )}
              </Button>

              {/* Route Success Card */}
              {routeResult && (
                <Card className="p-3 bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-md space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span className="font-bold text-xs text-emerald-900 dark:text-emerald-200">
                      Walking Route Calculated
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded bg-white/90 dark:bg-slate-900/90 border border-emerald-100">
                      <span className="text-[10px] text-slate-500 block">Total Distance</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {routeResult.formattedDistance}
                      </span>
                    </div>
                    <div className="p-2 rounded bg-white/90 dark:bg-slate-900/90 border border-emerald-100">
                      <span className="text-[10px] text-slate-500 block">Est. Walking Time</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {routeResult.formattedDuration}
                      </span>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Engine: {routeResult.provider}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-xs h-8 bg-white hover:bg-slate-50"
                    onClick={() => window.open(externalGoogleMapsUrl, "_blank")}
                  >
                    <ExternalLink className="h-3 w-3 mr-1.5" /> Open in Google Maps
                  </Button>
                </Card>
              )}

              {/* Route Error Card with Google Maps Fallback */}
              {routeError && (
                <Card className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-md space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-xs text-amber-900 dark:text-amber-200 block">
                        Routing Service Notice
                      </span>
                      <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">
                        {routeError}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-xs h-8 bg-white hover:bg-slate-50 border-amber-300"
                    onClick={() => window.open(externalGoogleMapsUrl, "_blank")}
                  >
                    <ExternalLink className="h-3 w-3 mr-1.5" /> Open Walking Route in Google Maps
                  </Button>
                </Card>
              )}
            </div>
          ) : (
            /* =========================================================================
               VIEW B: CAMPUS DIRECTORY LIST (Exploration Mode)
               ========================================================================= */
            <>
              {/* Directory Header with Verification Filter Tabs */}
              <div className="p-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-blue-600" />
                    Campus Directory
                  </span>
                  <span className="text-[11px] font-normal text-slate-500">
                    {filteredLocations.length} locations
                  </span>
                </div>

                {/* Quick Status Filter Tabs */}
                <div className="flex items-center gap-1 text-[11px]">
                  <button
                    onClick={() => setVerificationFilter("all")}
                    className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${
                      verificationFilter === "all"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setVerificationFilter("verified")}
                    className={`px-2 py-0.5 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
                      verificationFilter === "verified"
                        ? "bg-emerald-600 text-white"
                        : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 hover:bg-emerald-100"
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    Verified ({verifiedCount})
                  </button>
                  <button
                    onClick={() => setVerificationFilter("pending")}
                    className={`px-2 py-0.5 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
                      verificationFilter === "pending"
                        ? "bg-amber-600 text-white"
                        : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/60 hover:bg-amber-100"
                    }`}
                  >
                    <AlertTriangle className="h-3 w-3" />
                    Pending ({pendingCount})
                  </button>
                </div>
              </div>

              {/* Scrollable Location List */}
              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 p-2 space-y-1.5">
                {filteredLocations.length === 0 ? (
                  <div className="py-8 text-center text-slate-500 text-xs space-y-2">
                    <MapPin className="h-6 w-6 mx-auto text-slate-400" />
                    <p>No campus facilities match the selected filters.</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleResetFilters}
                      className="text-xs h-7 rounded"
                    >
                      Reset Filters
                    </Button>
                  </div>
                ) : (
                  filteredLocations.map((loc) => {
                    const isSelected = activeLocationId === loc.id;
                    return (
                      <div
                        key={loc.id}
                        className={`w-full text-left p-3 rounded-md transition-all border ${
                          isSelected
                            ? "bg-blue-50/80 dark:bg-blue-950/40 border-blue-400 dark:border-blue-700 shadow-xs ring-1 ring-blue-300 dark:ring-blue-800"
                            : "bg-white dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-800 hover:border-blue-200 hover:bg-slate-50/50"
                        }`}
                      >
                        <button
                          onClick={() => handleLocationSelect(loc)}
                          className="w-full text-left"
                        >
                          <div className="flex items-start justify-between gap-1.5 mb-1">
                            <span className="font-semibold text-xs text-slate-900 dark:text-white leading-tight">
                              {loc.name}
                            </span>
                            {loc.isVerified ? (
                              <span className="shrink-0 inline-flex items-center gap-0.5 text-[10px] text-emerald-700 dark:text-emerald-400 font-medium bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-200/60">
                                <CheckCircle2 className="h-2.5 w-2.5" />
                                Verified
                              </span>
                            ) : (
                              <span className="shrink-0 inline-flex items-center gap-0.5 text-[10px] text-amber-700 dark:text-amber-400 font-medium bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-200/60">
                                <AlertTriangle className="h-2.5 w-2.5" />
                                Survey Pending
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                            {loc.category}
                          </div>

                          {loc.openingHours && (
                            <div className="text-[10px] text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1">
                              <Clock className="h-3 w-3 text-blue-500" />
                              <span>{loc.openingHours}</span>
                            </div>
                          )}

                          {loc.coordinates ? (
                            <div className="text-[10px] font-mono text-slate-400 mb-2 flex items-center gap-1">
                              <MapPin className="h-2.5 w-2.5 text-blue-500" />
                              {loc.coordinates[0].toFixed(6)}° N, {loc.coordinates[1].toFixed(6)}° E
                            </div>
                          ) : (
                            <div className="text-[10px] text-amber-600/90 dark:text-amber-400 mb-2 italic">
                              Exact GPS boundary pending survey
                            </div>
                          )}

                          {/* Facilities Preview */}
                          <div className="flex flex-wrap gap-1 mb-2">
                            {(loc.facilities || []).slice(0, 3).map((f, i) => (
                              <span
                                key={i}
                                className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                              >
                                {f}
                              </span>
                            ))}
                            {(loc.facilities?.length ?? 0) > 3 && (
                              <span className="text-[10px] px-1 text-slate-400 font-medium">
                                +{(loc.facilities?.length ?? 0) - 3} more
                              </span>
                            )}
                          </div>
                        </button>

                        {/* Quick Get Directions Button */}
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenDirectionsForLocation(loc)}
                            className="h-7 text-[11px] text-blue-600 dark:text-blue-400 hover:bg-blue-50 w-full rounded"
                          >
                            <Navigation className="h-3 w-3 mr-1" /> Get Directions
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>

        {/* Right Area: Interactive Leaflet Map */}
        <div className="flex-1 relative h-[50vh] md:h-[calc(100vh-10.5rem)]">
          <CampusMapView
            selectedLocationId={activeLocationId}
            onLocationSelect={handleLocationSelect}
            onGetDirectionsClick={handleOpenDirectionsForLocation}
            initialCenter={CAMPUS_CENTER}
            userLocation={userLocation}
            routeCoordinates={routeResult ? routeResult.coordinates : null}
            routeOrigin={isDirectionsMode ? currentOrigin : null}
            routeDestination={isDirectionsMode ? currentDest : null}
          />

          {/* Floating Campus Coordinates Badge in Bottom-Left */}
          <div className="absolute bottom-5 left-5 z-[400] hidden sm:block pointer-events-none">
            <Card className="p-2.5 px-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 shadow-md rounded-md pointer-events-auto">
              <div className="flex items-center gap-2 text-xs">
                <Compass className="h-4 w-4 text-blue-600 shrink-0" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white leading-tight">
                    ITM SLS Baroda University
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    Reference: 22.450188° N, 73.354112° E · Paldi, Vadodara
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
