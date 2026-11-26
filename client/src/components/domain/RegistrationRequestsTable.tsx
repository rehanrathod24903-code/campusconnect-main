import { useState, useMemo } from "react";
import {
  useGetRegistrations,
  useUpdateRegistrationStatus,
} from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Search,
  Check,
  X,
  Ticket,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
  Loader2,
  Users,
  Eye,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { TicketModal, TicketData } from "./TicketModal";

interface RegistrationRequestsTableProps {
  events: Array<{ id: string; title: string; capacity?: number; attendees?: number }>;
  userRole: string;
}

export function RegistrationRequestsTable({
  events,
  userRole,
}: RegistrationRequestsTableProps) {
  const { toast } = useToast();
  const [selectedEventId, setSelectedEventId] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("pending");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Reject modal state
  const [rejectingItem, setRejectingItem] = useState<any | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>("");

  // View ticket modal state
  const [inspectTicket, setInspectTicket] = useState<TicketData | null>(null);

  const { data: registrations, isLoading } = useGetRegistrations({
    eventId: selectedEventId,
    status: selectedStatus,
    search: searchQuery,
  });

  const updateStatusMutation = useUpdateRegistrationStatus();

  const handleApprove = (reg: any) => {
    updateStatusMutation.mutate(
      { registrationId: reg.id, status: "approved" },
      {
        onSuccess: () => {
          toast({
            title: "Registration Approved",
            description: `Ticket ${reg.ticketNumber} for ${reg.userName} has been approved.`,
          });
        },
        onError: (err: any) => {
          toast({
            title: "Approval Failed",
            description: err.message || "Failed to approve registration.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleConfirmReject = () => {
    if (!rejectingItem) return;

    updateStatusMutation.mutate(
      {
        registrationId: rejectingItem.id,
        status: "rejected",
        rejectionReason: rejectionReason.trim() || undefined,
      },
      {
        onSuccess: () => {
          toast({
            title: "Registration Rejected",
            description: `Registration for ${rejectingItem.userName} has been rejected.`,
            variant: "destructive",
          });
          setRejectingItem(null);
          setRejectionReason("");
        },
        onError: (err: any) => {
          toast({
            title: "Action Failed",
            description: err.message || "Failed to reject registration.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const pendingCount = useMemo(() => {
    if (!registrations) return 0;
    return registrations.filter((r: any) => r.status === "pending").length;
  }, [registrations]);

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === "approved" || s === "registered" || s === "checked-in") {
      return (
        <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1 text-[11px]">
          <CheckCircle2 className="h-3 w-3" /> Approved
        </Badge>
      );
    }
    if (s === "pending") {
      return (
        <Badge className="bg-amber-500 hover:bg-amber-600 text-white gap-1 text-[11px]">
          <Clock className="h-3 w-3" /> Pending
        </Badge>
      );
    }
    if (s === "rejected") {
      return (
        <Badge variant="destructive" className="gap-1 text-[11px]">
          <XCircle className="h-3 w-3" /> Rejected
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="gap-1 text-[11px]">
        <Ban className="h-3 w-3" /> Cancelled
      </Badge>
    );
  };

  return (
    <Card className="shadow-xs border-border/80">
      <CardHeader className="space-y-1">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Ticket className="h-5 w-5 text-primary" />
              Event Registration Requests
            </CardTitle>
            <CardDescription>
              Review attendee registration requests, issue approved ticket IDs, and manage event capacity.
            </CardDescription>
          </div>
          {pendingCount > 0 && selectedStatus === "pending" && (
            <Badge variant="outline" className="border-amber-500 text-amber-600 dark:text-amber-400 gap-1.5 self-start sm:self-auto py-1 px-2.5">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              {pendingCount} Pending Request{pendingCount > 1 ? "s" : ""}
            </Badge>
          )}
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by student, email, ticket #..."
              className="pl-8 text-sm h-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Event Selector */}
          <Select value={selectedEventId} onValueChange={setSelectedEventId}>
            <SelectTrigger className="text-sm h-9">
              <SelectValue placeholder="All Events" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Events</SelectItem>
              {events.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status Filter */}
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="text-sm h-9">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending Approval</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center text-muted-foreground gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-sm">Loading registration requests...</p>
          </div>
        ) : !registrations || registrations.length === 0 ? (
          <div className="py-12 text-center border border-dashed rounded-xl bg-muted/20 space-y-2">
            <Ticket className="h-8 w-8 text-muted-foreground mx-auto opacity-50" />
            <p className="font-medium text-foreground">No registration requests found</p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              {selectedStatus === "pending"
                ? "There are currently no pending attendee requests awaiting approval for the selected filter."
                : "No attendee records match your current filter criteria."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {registrations.map((reg: any) => {
              const regDate = reg.createdAt ? new Date(reg.createdAt) : null;
              return (
                <div
                  key={reg.id}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border border-border/80 bg-card hover:bg-muted/30 transition-colors gap-4"
                >
                  {/* Left: Attendee & Ticket Info */}
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-foreground text-base">
                        {reg.userName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ({reg.userEmail})
                      </span>
                      {getStatusBadge(reg.status)}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground flex items-center gap-1">
                        <Ticket className="h-3.5 w-3.5 text-primary" />
                        <span className="font-mono">{reg.ticketNumber}</span>
                      </span>

                      <span>•</span>

                      <span className="truncate max-w-[240px] font-medium text-foreground/90">
                        {reg.eventTitle}
                      </span>

                      <span>•</span>

                      <span>
                        Requested: {regDate ? regDate.toLocaleDateString() : "Recently"}
                      </span>
                    </div>

                    {reg.rejectionReason && (
                      <p className="text-xs text-destructive bg-destructive/10 px-2 py-1 rounded inline-block">
                        Reason: {reg.rejectionReason}
                      </p>
                    )}
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setInspectTicket({
                          id: reg.id,
                          ticketNumber: reg.ticketNumber,
                          eventId: reg.eventId,
                          eventTitle: reg.eventTitle,
                          eventDate: reg.eventDate,
                          eventLocation: reg.eventLocation,
                          status: reg.status,
                          userName: reg.userName,
                          userEmail: reg.userEmail,
                          createdAt: reg.createdAt,
                          approvedAt: reg.approvedAt,
                          rejectionReason: reg.rejectionReason,
                        })
                      }
                      className="h-8 px-2.5 text-xs gap-1"
                    >
                      <Eye className="h-3.5 w-3.5" /> View Ticket
                    </Button>

                    {reg.status === "pending" && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleApprove(reg)}
                          disabled={updateStatusMutation.isPending}
                          className="h-8 px-3 text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setRejectingItem(reg);
                            setRejectionReason("");
                          }}
                          disabled={updateStatusMutation.isPending}
                          className="h-8 px-3 text-xs text-destructive hover:bg-destructive/10 border-destructive/30 gap-1"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      {/* Reject Reason Modal */}
      <Dialog open={!!rejectingItem} onOpenChange={(open) => !open && setRejectingItem(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Registration Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to decline the registration request for{" "}
              <strong>{rejectingItem?.userName}</strong> (Ticket #{rejectingItem?.ticketNumber})?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-2">
            <label className="text-xs font-medium text-foreground">
              Reason for rejection (Optional)
            </label>
            <Textarea
              placeholder="e.g., Event is reserved for final-year students, invalid prerequisite, etc."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setRejectingItem(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmReject}
              disabled={updateStatusMutation.isPending}
            >
              {updateStatusMutation.isPending ? "Declining..." : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Digital Ticket Modal */}
      <TicketModal
        ticket={inspectTicket}
        isOpen={!!inspectTicket}
        onClose={() => setInspectTicket(null)}
      />
    </Card>
  );
}
