import { useParams, Link } from "wouter";
import { useGetEvent, useRegisterEvent } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, ArrowLeft, CheckCircle, Loader2, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { QRCheckIn } from "@/components/domain/QRCheckIn";
import { ReviewsSection } from "@/components/domain/ReviewsSection";
import { WaitlistComponent } from "@/components/domain/WaitlistComponent";
import { AttendeeManagement } from "@/components/domain/AttendeeManagement";
import { RecommendedEvents } from "@/components/domain/RecommendedEvents";
import { CalendarExport } from "@/components/domain/CalendarExport";
import { SocialShare } from "@/components/domain/SocialShare";
import { EmailNotifications } from "@/components/domain/EmailNotifications";
import { MapView } from "@/components/domain/MapView";
import { useAuth } from "@/hooks/use-auth";

import { ALL_EVENTS } from "@/lib/eventsData";
import { CAMPUS_LOCATIONS } from "@/lib/geoJsonData";

// ─── Venue → Building coordinate lookup ──────────────────────────────────────
// Maps event venue strings to campus building IDs so each event gets its own
// real location, not a shared hardcoded coordinate.
const VENUE_TO_BUILDING_ID: Record<string, string> = {
  // Auditorium / cultural events / Amphitheatre
  "Main Auditorium": "main-auditorium",
  "Main Auditorium Annex": "main-auditorium",
  "Central Auditorium": "main-auditorium",
  "Amphitheatre, ITM Campus": "main-auditorium",
  "Amphitheatre": "main-auditorium",
  "Central Lawn & Amphitheatre": "main-auditorium",

  // Academic Block / CS labs / Seminar halls
  "Seminar Hall 1": "itm-academic",
  "Seminar Hall 2": "itm-academic",
  "Computer Lab, ITM SLS": "itm-academic",
  "Computer Lab B, Block C": "itm-academic",
  "Innovation Hub": "itm-academic",
  "Innovation Hub, Room 102": "itm-academic",
  "Innovation Hub, Room 204": "itm-academic",
  "Innovation Hub, Lab 3": "itm-academic",
  "Business School Seminar Hall": "itm-academic",
  "Engineering Block, Lab 3": "itm-academic",

  // Sports & Grounds
  "University Ground": "sports-arena",
  "University Sports Ground": "sports-arena",
  "Indoor Sports Complex": "sports-arena",
  "Sports Complex": "sports-arena",
  "Sports Complex Arena": "sports-arena",
  "Open Ground, Main Campus": "sports-arena",

  // Pharmacy school & Life Sciences
  "School of Pharmacy": "pharmacy-school",

  // ITMBU main building (Administration, Admissions Desk, Counseling Center, A Block)
  "ITMBU Main Building": "itmbu-main",
  "Main Gate": "itmbu-main",
  "Meeting at Main Gate": "itmbu-main",
  "Counseling Center, A Block": "itmbu-main",
  "Counseling Center": "itmbu-main",
  "A Block": "itmbu-main",
  "Central Library Gallery": "itmbu-main",

  // Architecture & Design / Galleries
  "Art Gallery, Main Block": "arch-design",
  "Central Exhibition Hall": "arch-design",
  "Exhibition Hall": "arch-design",
  "Exhibition Hall, Block C": "arch-design",
  "Architecture Studio B": "arch-design",
  "Architecture & Design Studio": "arch-design",

  // Canteen / Student amenities / Central Lawn
  "Campus Canteen": "campus-canteen",
  "Student Center": "campus-canteen",
  "Student Health Center": "campus-canteen",
  "The Green": "campus-canteen",
};

interface ResolvedLocation {
  coordinates: { lat: number; lng: number } | null;
  verified: boolean;
  venueName: string;
}

/**
 * Given an event's venue string, optional API-supplied coordinates, and event ID,
 * return the exact coordinates + verified flag for that event.
 */
function resolveEventLocation(
  venueName: string = "",
  apiCoords?: { lat: number; lng: number } | null,
  eventId?: string
): ResolvedLocation {
  const HARDCODED_CAMPUS_CENTER = { lat: 22.4501584, lng: 73.3522416 };

  // Check if API coords are the old shared generic coordinate placeholder
  const apiCoordsAreGeneric =
    apiCoords &&
    Math.abs(apiCoords.lat - HARDCODED_CAMPUS_CENTER.lat) < 0.0001 &&
    Math.abs(apiCoords.lng - HARDCODED_CAMPUS_CENTER.lng) < 0.0001;

  // 1. Use API coordinates if they are event-specific
  if (apiCoords && !apiCoordsAreGeneric && isFinite(apiCoords.lat) && isFinite(apiCoords.lng)) {
    return {
      coordinates: apiCoords,
      verified: true,
      venueName,
    };
  }

  const cleanVenue = (venueName || "").trim();

  // 2. Direct lookup in venue dictionary
  const buildingId = VENUE_TO_BUILDING_ID[cleanVenue];
  if (buildingId) {
    const building = CAMPUS_LOCATIONS.find((b) => b.id === buildingId);
    if (building && building.coordinates) {
      return {
        coordinates: { lat: building.coordinates[0], lng: building.coordinates[1] },
        verified: building.isVerified ?? true,
        venueName: cleanVenue,
      };
    }
  }

  // 3. Check if any building has this event ID listed in its events
  if (eventId) {
    const eventBuilding = CAMPUS_LOCATIONS.find((b) => b.events?.includes(eventId));
    if (eventBuilding && eventBuilding.coordinates) {
      return {
        coordinates: { lat: eventBuilding.coordinates[0], lng: eventBuilding.coordinates[1] },
        verified: eventBuilding.isVerified ?? true,
        venueName: cleanVenue || eventBuilding.name,
      };
    }
  }

  // 4. Intelligent keyword-based resolution
  const lowerVenue = cleanVenue.toLowerCase();
  let matchedBuildingId: string | null = null;

  if (
    lowerVenue.includes("counseling") ||
    lowerVenue.includes("a block") ||
    lowerVenue.includes("gate") ||
    lowerVenue.includes("admin") ||
    lowerVenue.includes("registrar")
  ) {
    matchedBuildingId = "itmbu-main";
  } else if (
    lowerVenue.includes("lab") ||
    lowerVenue.includes("seminar") ||
    lowerVenue.includes("innovation") ||
    lowerVenue.includes("academic") ||
    lowerVenue.includes("engineering") ||
    lowerVenue.includes("computer")
  ) {
    matchedBuildingId = "itm-academic";
  } else if (
    lowerVenue.includes("sport") ||
    lowerVenue.includes("ground") ||
    lowerVenue.includes("cricket") ||
    lowerVenue.includes("soccer") ||
    lowerVenue.includes("football")
  ) {
    matchedBuildingId = "sports-arena";
  } else if (
    lowerVenue.includes("auditorium") ||
    lowerVenue.includes("amphitheatre") ||
    lowerVenue.includes("concert")
  ) {
    matchedBuildingId = "main-auditorium";
  } else if (lowerVenue.includes("pharmacy")) {
    matchedBuildingId = "pharmacy-school";
  } else if (
    lowerVenue.includes("architecture") ||
    lowerVenue.includes("design") ||
    lowerVenue.includes("gallery") ||
    lowerVenue.includes("exhibition")
  ) {
    matchedBuildingId = "arch-design";
  } else if (
    lowerVenue.includes("canteen") ||
    lowerVenue.includes("green") ||
    lowerVenue.includes("student center")
  ) {
    matchedBuildingId = "campus-canteen";
  }

  if (matchedBuildingId) {
    const b = CAMPUS_LOCATIONS.find((loc) => loc.id === matchedBuildingId);
    if (b && b.coordinates) {
      return {
        coordinates: { lat: b.coordinates[0], lng: b.coordinates[1] },
        verified: b.isVerified ?? true,
        venueName: cleanVenue,
      };
    }
  }

  // 5. Fallback: ITMBU central building coordinates so a pin and zoom animation always work
  const fallbackBuilding = CAMPUS_LOCATIONS.find((b) => b.id === "itmbu-main") || CAMPUS_LOCATIONS[0];
  if (fallbackBuilding && fallbackBuilding.coordinates) {
    return {
      coordinates: { lat: fallbackBuilding.coordinates[0], lng: fallbackBuilding.coordinates[1] },
      verified: false,
      venueName: cleanVenue,
    };
  }

  return { coordinates: null, verified: false, venueName: cleanVenue };
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function EventDetails() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { data: apiEvent, isLoading } = useGetEvent(id || "");
  const registerMutation = useRegisterEvent();
  const { toast } = useToast();
  const { user } = useAuth();

  // Fallback to local event catalog when API hasn't seeded this ID
  const fallbackEvent = ALL_EVENTS.find((e) => e.id === id);

  const event = apiEvent?.id
    ? apiEvent
    : fallbackEvent
    ? {
        id: fallbackEvent.id,
        title: fallbackEvent.title,
        description: fallbackEvent.description,
        category: fallbackEvent.category,
        date: fallbackEvent.date,
        location: fallbackEvent.venue,
        // Do NOT hardcode coordinates here — resolveEventLocation handles lookup
        locationCoordinates: null,
        image: fallbackEvent.image,
        capacity: 100,
        attendees: 42,
        attendeeList: [],
        waitlist: [],
        tags: [fallbackEvent.category, fallbackEvent.department],
      }
    : null;

  if (isLoading && !fallbackEvent) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container py-24 text-center space-y-4">
        <h2 className="text-2xl font-bold">Event not found</h2>
        <p className="text-muted-foreground text-sm">The event you are looking for does not exist or has been removed.</p>
        <Link href="/events">
          <Button variant="outline" className="mt-2">Back to Events</Button>
        </Link>
      </div>
    );
  }

  // Resolve per-event location — never shows shared campus center for all events
  const { coordinates: resolvedCoords, verified: coordsVerified } =
    resolveEventLocation(
      event.location,
      event.locationCoordinates && typeof event.locationCoordinates === "object"
        ? ("lat" in event.locationCoordinates
            ? event.locationCoordinates as { lat: number; lng: number }
            : Array.isArray(event.locationCoordinates)
            ? { lat: (event.locationCoordinates as number[])[0], lng: (event.locationCoordinates as number[])[1] }
            : null)
        : null,
      event.id
    );

  const isRegistered = user && event.attendeeList?.some((a: any) => a.userId === user.id);
  const isPending = user && event.pendingList?.some((a: any) => a.userId === user.id);
  const isWaitlisted = user && event.waitlist?.some((a: any) => a.userId === user.id);

  const handleRSVP = () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to RSVP for events.",
        variant: "destructive",
      });
      return;
    }

    if (isRegistered) {
      toast({
        title: "Already Registered",
        description: "You already have an approved ticket for this event. Check 'My Event Tickets' in your dashboard.",
      });
      return;
    }

    if (isPending) {
      toast({
        title: "Approval Pending",
        description: "Your registration request is currently awaiting organizer approval.",
      });
      return;
    }

    registerMutation.mutate(
      { eventId: event.id, userId: user.id },
      {
        onSuccess: (data: any) => {
          queryClient.invalidateQueries({ queryKey: ["event", event.id] });
          queryClient.invalidateQueries({ queryKey: ["myTickets"] });
          queryClient.invalidateQueries({ queryKey: ["userEvents"] });
          toast({
            title: data?.status === "approved" ? "RSVP Confirmed!" : "Request Submitted!",
            description: data?.message || (data?.ticketNumber ? `Ticket #${data.ticketNumber} generated.` : "Successfully registered!"),
          });
        },
        onError: (err: any) => {
          toast({
            title: "Registration Notice",
            description: err.message || "Unable to complete registration.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const eventDate =
    typeof event.date === "string" || typeof event.date === "number"
      ? new Date(event.date)
      : event.date;

  const eventImage =
    event.image || "https://images.unsplash.com/photo-1504384308090-c894fdcc538d";

  return (
    <div className="bg-background min-h-screen">
      {/* Hero Header */}
      <div className="relative h-[400px] w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10" />
        <img
          src={eventImage}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-0 left-0 z-20 container pb-8">
          <Link href="/events">
            <Button variant="ghost" className="mb-4 text-white/80 hover:text-white hover:bg-white/10 pl-0">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Events
            </Button>
          </Link>
          <Badge className="mb-4">{event.category}</Badge>
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-white shadow-sm mb-2">
            {event.title}
          </h1>
          <div className="flex flex-wrap gap-4 text-white/90">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              {eventDate ? eventDate.toLocaleString() : "No Date"}
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {event.location}
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8 space-y-12">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-8">
            <div className="prose max-w-none">
              <h2 className="text-2xl font-bold mb-4">About this Event</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {event.description}
              </p>
            </div>

            {/* Tags */}
            {Array.isArray(event.tags) && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {(event.tags as any[]).map((tag: any) => (
                  <Badge key={tag} variant="secondary">{tag}</Badge>
                ))}
              </div>
            )}

            {/* Satellite Map — per-event coordinates */}
            <MapView
              location={event.location}
              coordinates={resolvedCoords}
              verified={coordsVerified}
              eventId={event.id}
            />

            {/* Reviews Section */}
            <div className="border-t pt-8">
              <ReviewsSection event={event} />
            </div>

            {/* Attendee Management (Only for organizers) */}
            {user?.role === "organizer" && (
              <div className="border-t pt-8">
                <AttendeeManagement event={event} />
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="border rounded-lg p-6 bg-card shadow-sm sticky top-24">
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span>Spots Remaining</span>
                  <span className="font-medium">
                    {event.capacity - event.attendees} / {event.capacity}
                  </span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary"
                    style={{
                      width: `${(event.attendees / event.capacity) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {event.attendees >= event.capacity && !isRegistered && !isPending ? (
                <>
                  <WaitlistComponent event={event} isFull={true} />
                </>
              ) : (
                <>
                  <Button
                    size="lg"
                    className={`w-full text-lg ${
                      isRegistered
                        ? "bg-green-600 hover:bg-green-700"
                        : isPending
                        ? "bg-amber-500 hover:bg-amber-600 text-white"
                        : ""
                    }`}
                    onClick={handleRSVP}
                    disabled={isPending}
                  >
                    {isRegistered ? (
                      <>
                        <CheckCircle className="mr-2 h-5 w-5" /> Registered (Pass Active)
                      </>
                    ) : isPending ? (
                      <>
                        <Clock className="mr-2 h-5 w-5" /> Pending Approval
                      </>
                    ) : (
                      "RSVP Now"
                    )}
                  </Button>
                </>
              )}

              <div className="flex gap-2 mt-3">
                <CalendarExport event={event} />
                <SocialShare event={event} />
              </div>

              {user?.role === "organizer" && (
                <div className="mt-3 space-y-2">
                  <QRCheckIn event={event} />
                  <EmailNotifications event={event} />
                </div>
              )}
            </div>

            <div className="border rounded-lg p-6">
              <h3 className="font-bold mb-4">Organizer</h3>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center border">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">Student Activities Board</p>
                  <p className="text-xs text-muted-foreground">Verified Organizer</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recommended Events */}
        <RecommendedEvents />
      </div>
    </div>
  );
}
