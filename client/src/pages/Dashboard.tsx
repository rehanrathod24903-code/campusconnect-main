import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
  useGetEvents,
  useGetAnalytics,
  useUpdateEventStatus,
  useGetUserEvents,
  useGetMyTickets,
} from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Check,
  X,
  Clock,
  Calendar,
  Users,
  Loader2,
  Ticket,
  MapPin,
  Eye,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Ban,
  Copy,
} from "lucide-react";
import { EventForm } from "@/components/domain/EventForm";
import { TicketModal, TicketData } from "@/components/domain/TicketModal";
import { RegistrationRequestsTable } from "@/components/domain/RegistrationRequestsTable";
import { UserRoleApprovalTable } from "@/components/domain/UserRoleApprovalTable";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Modal state for student digital ticket pass
  const [selectedTicket, setSelectedTicket] = useState<TicketData | null>(null);

  // Queries
  const { data: allEvents, isLoading: eventsLoading } = useGetEvents();
  const { data: analytics, isLoading: analyticsLoading } = useGetAnalytics();
  const { data: userEvents, isLoading: userEventsLoading } = useGetUserEvents(user?.id || "");
  const { data: myTickets, isLoading: ticketsLoading } = useGetMyTickets();

  // Mutations
  const updateStatusMutation = useUpdateEventStatus();

  if (!user) return <div className="p-8 text-center text-muted-foreground">Please log in.</div>;

  const isLoading = eventsLoading || analyticsLoading || userEventsLoading || ticketsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const eventsList = allEvents || [];

  const handleApproval = (id: string, approved: boolean) => {
    updateStatusMutation.mutate(
      { id, status: approved ? "approved" : "rejected" },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["events"] });
          queryClient.invalidateQueries({ queryKey: ["analytics"] });
          toast({
            title: approved ? "Event Approved" : "Event Rejected",
            description: `The event has been ${approved ? "approved" : "rejected"}.`,
            variant: approved ? "default" : "destructive",
          });
        },
        onError: (err: any) => {
          toast({
            title: "Operation Failed",
            description: err.message || "Something went wrong.",
            variant: "destructive",
          });
        },
      }
    );
  };

  // Helper for Status Badge
  const getTicketStatusBadge = (status: string) => {
    const s = (status || "").toLowerCase();
    if (s === "approved" || s === "registered" || s === "checked-in") {
      return (
        <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1 text-xs px-2.5 py-0.5">
          <CheckCircle2 className="h-3.5 w-3.5" /> Approved
        </Badge>
      );
    }
    if (s === "pending") {
      return (
        <Badge className="bg-amber-500 hover:bg-amber-600 text-white gap-1 text-xs px-2.5 py-0.5">
          <Clock className="h-3.5 w-3.5" /> Pending Approval
        </Badge>
      );
    }
    if (s === "rejected") {
      return (
        <Badge variant="destructive" className="gap-1 text-xs px-2.5 py-0.5">
          <XCircle className="h-3.5 w-3.5" /> Rejected
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="gap-1 text-xs px-2.5 py-0.5">
        <Ban className="h-3.5 w-3.5" /> Cancelled
      </Badge>
    );
  };

  // ==========================================
  // Approver / Admin View
  // ==========================================
  if (user.role === "admin" || user.role === "approver") {
    const pendingEvents = eventsList.filter((e: any) => e.status === "pending");
    const stats = [
      { name: "Total Events", value: analytics?.total || 0 },
      { name: "Pending Events", value: analytics?.pending || 0 },
      { name: "Approved Events", value: analytics?.approved || 0 },
      { name: "Total Attendees", value: analytics?.totalAttendees || 0 },
    ];

    // Compute category counts for chart dynamically from eventsList
    const categoryChartData = eventsList.reduce((acc: Array<{ name: string; attendees: number }>, event: any) => {
      if (event.status === "approved") {
        const existing = acc.find(c => c.name === event.category);
        if (existing) {
          existing.attendees += event.attendees;
        } else {
          acc.push({ name: event.category, attendees: event.attendees });
        }
      }
      return acc;
    }, [] as Array<{ name: string; attendees: number }>);

    return (
      <div className="container py-8 space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold">
              {user.role === "admin" ? "Admin Dashboard" : "Approver Dashboard"}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage campus events, review attendee ticket registrations, and monitor engagement.
            </p>
          </div>
          <EventForm onSuccess={() => queryClient.invalidateQueries({ queryKey: ["events"] })} />
        </div>

        {/* Pending Role Upgrade Requests (Admin Only) */}
        {user.role === "admin" && <UserRoleApprovalTable />}

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.name} className="shadow-xs">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.name}
                </CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Approval Queue for New Event Submissions */}
          <Card className="col-span-1 shadow-xs">
            <CardHeader>
              <CardTitle className="text-lg">Event Approval Queue</CardTitle>
              <CardDescription>
                Events submitted by organizers requiring publication review.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingEvents.length === 0 ? (
                <div className="p-6 text-center border border-dashed rounded-lg bg-muted/20">
                  <p className="text-muted-foreground text-sm">No pending event proposals.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingEvents.map((event: any) => {
                    const eventDate = typeof event.date === "string" || typeof event.date === "number"
                      ? new Date(event.date)
                      : event.date;
                    return (
                      <div key={event.id} className="flex items-center justify-between border p-3.5 rounded-lg bg-card hover:bg-muted/30 transition-colors">
                        <div className="min-w-0 pr-3">
                          <p className="font-semibold text-foreground truncate">{event.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {eventDate ? eventDate.toLocaleDateString() : "No Date"} • {event.location}
                          </p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Button size="sm" variant="outline" className="text-green-600 hover:text-green-700 hover:bg-green-50 h-8 px-2.5" onClick={() => handleApproval(event.id, true)}>
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 px-2.5" onClick={() => handleApproval(event.id, false)}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Analytics Chart */}
          <Card className="col-span-1 shadow-xs">
            <CardHeader>
              <CardTitle className="text-lg">Attendance by Category</CardTitle>
              <CardDescription>
                Live confirmed attendee distribution across categories.
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData.length > 0 ? categoryChartData : [
                  { name: 'Academic', attendees: 0 },
                  { name: 'Social', attendees: 0 },
                  { name: 'Sports', attendees: 0 },
                  { name: 'Music', attendees: 0 },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="attendees" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Event Registration Requests Section (Full Admin Approval Control) */}
        <RegistrationRequestsTable
          events={eventsList}
          userRole={user.role}
        />
      </div>
    );
  }

  // ==========================================
  // Organizer View
  // ==========================================
  if (user.role === "organizer") {
    const myEvents = eventsList.filter((e: any) => e.organizerId === user.id);
    return (
      <div className="container py-8 space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold">Organizer Dashboard</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Create and manage campus events, track capacity, and review student ticket requests.
            </p>
          </div>
          <EventForm onSuccess={() => queryClient.invalidateQueries({ queryKey: ["events"] })} />
        </div>

        <Tabs defaultValue="requests" className="space-y-6">
          <TabsList className="grid w-full sm:w-auto grid-cols-2">
            <TabsTrigger value="requests" className="gap-2">
              <Ticket className="h-4 w-4" /> Registration Requests
            </TabsTrigger>
            <TabsTrigger value="events" className="gap-2">
              <Calendar className="h-4 w-4" /> My Created Events ({myEvents.length})
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Event Registration Requests (Managed by Organizer) */}
          <TabsContent value="requests">
            <RegistrationRequestsTable
              events={myEvents}
              userRole={user.role}
            />
          </TabsContent>

          {/* Tab 2: My Created Events */}
          <TabsContent value="events" className="space-y-4">
            {myEvents.length === 0 ? (
              <div className="text-muted-foreground p-12 text-center border border-dashed rounded-xl bg-muted/20">
                <Calendar className="h-8 w-8 mx-auto text-muted-foreground/60 mb-2" />
                <p className="font-semibold">No events created yet.</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Click "+ Create Event" to host your first campus event.
                </p>
              </div>
            ) : (
              myEvents.map((event: any) => (
                <div key={event.id} className="flex flex-col sm:flex-row sm:items-center justify-between border p-4 rounded-xl bg-card hover:bg-muted/30 transition-colors gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Calendar className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground text-base">{event.title}</h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1">
                        <span className="capitalize flex items-center gap-1 font-medium">
                          {event.status === 'approved' && <Check className="h-3 w-3 text-green-500" />}
                          {event.status === 'pending' && <Clock className="h-3 w-3 text-yellow-500" />}
                          {event.status}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3"/> {event.attendees} / {event.capacity} Confirmed Attendees
                        </span>
                        <span>•</span>
                        <span>{event.location}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <Link href={`/event/${event.id}`}>
                      <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs">
                        <ExternalLink className="h-3.5 w-3.5" /> View Event
                      </Button>
                    </Link>
                  </div>
                </div>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  // ==========================================
  // Student / Attendee View
  // ==========================================
  const ticketList = myTickets || [];

  return (
    <div className="container py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold">My Student Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          View your confirmed event passes, track registration approval status, and manage your tickets.
        </p>
      </div>

      {/* SECTION: My Event Tickets */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ticket className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold tracking-tight">My Event Tickets</h2>
          </div>
          {ticketList.length > 0 && (
            <Badge variant="outline" className="text-xs">
              {ticketList.length} Total Pass{ticketList.length > 1 ? "es" : ""}
            </Badge>
          )}
        </div>

        {ticketList.length === 0 ? (
          <div className="p-12 text-center border-2 border-dashed rounded-2xl bg-muted/20 space-y-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto text-primary">
              <Ticket className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">No Event Tickets Found</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1">
                You haven't registered for any events yet. Browse our campus events catalog and RSVP to receive your unique digital ticket pass.
              </p>
            </div>
            <Link href="/events">
              <Button className="mt-2 gap-2">
                <Calendar className="h-4 w-4" /> Explore Campus Events
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {ticketList.map((t: any) => {
              const eventDate =
                typeof t.eventDate === "string" || typeof t.eventDate === "number"
                  ? new Date(t.eventDate)
                  : t.eventDate;

              const regDate = t.createdAt ? new Date(t.createdAt) : null;

              return (
                <Card
                  key={t.registrationId || t.id}
                  className="overflow-hidden border-border/80 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    {/* Card Top Banner with Ticket Pill */}
                    <div className="bg-muted/40 p-4 border-b border-border/60 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Ticket className="h-4 w-4 text-primary" />
                        <span className="font-mono font-bold text-sm text-foreground">
                          {t.ticketNumber}
                        </span>
                      </div>
                      {getTicketStatusBadge(t.status)}
                    </div>

                    <CardContent className="p-5 space-y-4">
                      {/* Event Title and Category */}
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
                          {t.eventCategory || "Campus Event"}
                        </div>
                        <Link href={`/event/${t.eventId}`}>
                          <h3 className="font-bold text-lg text-foreground hover:underline cursor-pointer line-clamp-1">
                            {t.eventTitle}
                          </h3>
                        </Link>
                      </div>

                      {/* Event Details Grid */}
                      <div className="space-y-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 text-muted-foreground/80 shrink-0" />
                          <span>
                            {eventDate ? eventDate.toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : "Date TBD"}{" "}
                            {eventDate && `• ${eventDate.toLocaleTimeString("en-US", { hour: 'numeric', minute: '2-digit' })}`}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 text-muted-foreground/80 shrink-0" />
                          <span className="truncate">{t.eventLocation || "Campus Venue"}</span>
                        </div>

                        {regDate && (
                          <div className="flex items-center gap-2 text-[11px] text-muted-foreground/70 pt-1">
                            <span>Registered on: {regDate.toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>

                      {/* Pending Notice */}
                      {t.status === "pending" && (
                        <div className="text-xs bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 p-2.5 rounded-lg flex items-start gap-2">
                          <Clock className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          <span>Awaiting organizer approval. You'll be notified once confirmed.</span>
                        </div>
                      )}

                      {/* Rejection Notice */}
                      {t.status === "rejected" && (
                        <div className="text-xs bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 p-2.5 rounded-lg flex items-start gap-2">
                          <XCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          <span>
                            Registration declined.{t.rejectionReason ? ` (${t.rejectionReason})` : ""}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </div>

                  {/* Actions Bar */}
                  <div className="p-4 pt-0 flex items-center justify-between gap-2 border-t border-border/40 mt-auto">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs h-8 gap-1.5"
                      onClick={() =>
                        setSelectedTicket({
                          id: t.registrationId || t.id,
                          ticketNumber: t.ticketNumber,
                          eventId: t.eventId,
                          eventTitle: t.eventTitle,
                          eventDescription: t.eventDescription,
                          eventDate: t.eventDate,
                          eventLocation: t.eventLocation,
                          eventCategory: t.eventCategory,
                          status: t.status,
                          userName: user.name,
                          userEmail: user.email,
                          createdAt: t.createdAt,
                          approvedAt: t.approvedAt,
                          rejectionReason: t.rejectionReason,
                        })
                      }
                    >
                      <Eye className="h-3.5 w-3.5" /> View Ticket
                    </Button>

                    <Link href={`/event/${t.eventId}`}>
                      <Button variant="ghost" size="sm" className="text-xs h-8 gap-1">
                        <ExternalLink className="h-3.5 w-3.5" /> Event Details
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Digital Ticket Pass Modal */}
      <TicketModal
        ticket={selectedTicket}
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        currentUser={user}
      />
    </div>
  );
}
