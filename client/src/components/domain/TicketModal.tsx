import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  MapPin,
  User as UserIcon,
  Ticket,
  Printer,
  ExternalLink,
  Ban,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Copy,
  Check,
  XCircle,
} from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useUpdateRegistrationStatus } from "@/lib/api";

export interface TicketData {
  id: string;
  ticketNumber: string;
  eventId: string;
  eventTitle: string;
  eventDescription?: string;
  eventDate: string | Date;
  eventLocation: string;
  eventImage?: string;
  eventCategory?: string;
  status: string;
  userName?: string;
  userEmail?: string;
  createdAt?: string | Date;
  approvedAt?: string | Date;
  rejectionReason?: string;
}

interface TicketModalProps {
  ticket: TicketData | null;
  isOpen: boolean;
  onClose: () => void;
  currentUser?: { name?: string; email?: string } | null;
}

export function TicketModal({ ticket, isOpen, onClose, currentUser }: TicketModalProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const updateStatusMutation = useUpdateRegistrationStatus();

  if (!ticket) return null;

  const dateObj =
    typeof ticket.eventDate === "string" || typeof ticket.eventDate === "number"
      ? new Date(ticket.eventDate)
      : ticket.eventDate;

  const formattedDate = dateObj
    ? dateObj.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "TBD";

  const formattedTime = dateObj
    ? dateObj.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

  const attendeeName = ticket.userName || currentUser?.name || "Student Attendee";
  const attendeeEmail = ticket.userEmail || currentUser?.email || "";

  const copyTicket = () => {
    navigator.clipboard.writeText(ticket.ticketNumber);
    setCopied(true);
    toast({ title: "Copied!", description: `Ticket #${ticket.ticketNumber} copied to clipboard.` });
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCancel = () => {
    if (!confirm("Are you sure you want to cancel your registration for this event?")) return;

    updateStatusMutation.mutate(
      { registrationId: ticket.id, status: "cancelled" },
      {
        onSuccess: () => {
          toast({
            title: "Registration Cancelled",
            description: "Your registration has been cancelled successfully.",
          });
          onClose();
        },
        onError: (err: any) => {
          toast({
            title: "Cancellation Failed",
            description: err.message || "Failed to cancel registration.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const renderStatusBadge = () => {
    const s = ticket.status.toLowerCase();
    if (s === "approved" || s === "registered" || s === "checked-in") {
      return (
        <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1 px-3 py-1 text-xs">
          <CheckCircle2 className="h-3.5 w-3.5" /> Approved Pass
        </Badge>
      );
    }
    if (s === "pending") {
      return (
        <Badge className="bg-amber-500 hover:bg-amber-600 text-white gap-1 px-3 py-1 text-xs">
          <Clock className="h-3.5 w-3.5" /> Pending Approval
        </Badge>
      );
    }
    if (s === "rejected") {
      return (
        <Badge variant="destructive" className="gap-1 px-3 py-1 text-xs">
          <XCircle className="h-3.5 w-3.5" /> Rejected
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="gap-1 px-3 py-1 text-xs">
        <Ban className="h-3.5 w-3.5" /> Cancelled
      </Badge>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden bg-card border-border/80 shadow-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Digital Event Pass: {ticket.eventTitle}</DialogTitle>
        </DialogHeader>

        {/* Digital Ticket Container */}
        <div className="relative print:m-0 print:border-none">
          {/* Ticket Header Banner */}
          <div className="bg-gradient-to-r from-primary via-primary/90 to-primary/80 text-primary-foreground p-6 relative overflow-hidden">
            <div className="absolute right-[-20px] top-[-20px] opacity-10 pointer-events-none">
              <Ticket className="w-36 h-36" />
            </div>

            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs uppercase tracking-widest font-semibold bg-white/20 px-2.5 py-0.5 rounded-full backdrop-blur-xs">
                {ticket.eventCategory || "Campus Event"}
              </span>
              {renderStatusBadge()}
            </div>

            <h2 className="text-xl font-bold tracking-tight text-white line-clamp-2 mt-1">
              {ticket.eventTitle}
            </h2>

            <p className="text-xs text-white/80 mt-1 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> {formattedDate} {formattedTime && `• ${formattedTime}`}
            </p>
          </div>

          {/* Ticket Notch Divider */}
          <div className="relative flex items-center bg-card py-2">
            <div className="w-4 h-8 bg-background border-r border-border rounded-r-full -ml-px" />
            <div className="flex-1 border-b-2 border-dashed border-border/60 mx-2" />
            <div className="w-4 h-8 bg-background border-l border-border rounded-l-full -mr-px" />
          </div>

          {/* Ticket Details Body */}
          <div className="p-6 pt-2 space-y-5 bg-card">
            {/* Ticket ID Box */}
            <div className="bg-muted/40 rounded-xl p-3.5 border border-border/60 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Ticket Number</p>
                <p className="text-lg font-mono font-bold text-foreground tracking-wide mt-0.5">
                  {ticket.ticketNumber}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={copyTicket}
                className="h-8 text-xs gap-1.5"
                title="Copy Ticket ID"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>

            {/* Grid of info */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                  <UserIcon className="h-3.5 w-3.5" /> Attendee
                </p>
                <p className="font-semibold text-foreground truncate">{attendeeName}</p>
                {attendeeEmail && (
                  <p className="text-xs text-muted-foreground truncate">{attendeeEmail}</p>
                )}
              </div>

              <div>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                  <MapPin className="h-3.5 w-3.5" /> Venue
                </p>
                <p className="font-semibold text-foreground line-clamp-2">{ticket.eventLocation}</p>
              </div>
            </div>

            {/* Approval Info Notice */}
            {ticket.status === "pending" && (
              <div className="text-xs bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 p-3 rounded-lg flex items-start gap-2">
                <Clock className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Awaiting Approval:</span> An event organizer or administrator will review your registration request. You will receive an in-app notification once confirmed.
                </div>
              </div>
            )}

            {ticket.status === "rejected" && (
              <div className="text-xs bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 p-3 rounded-lg flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Registration Declined:</span>
                  {ticket.rejectionReason
                    ? ` Reason: ${ticket.rejectionReason}`
                    : " The organizer has declined this registration request."}
                </div>
              </div>
            )}

            {/* Barcode Mock Styling */}
            <div className="pt-2 flex flex-col items-center">
              <div className="w-full h-12 bg-[repeating-linear-gradient(90deg,currentColor,currentColor_2px,transparent_2px,transparent_4px,currentColor_4px,currentColor_7px,transparent_7px,transparent_10px)] opacity-60 text-foreground" />
              <p className="text-[10px] font-mono tracking-widest text-muted-foreground mt-1.5 uppercase">
                {ticket.ticketNumber} • VERIFIED CAMPUSCONNECT PASS
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5 text-xs">
                  <Printer className="h-3.5 w-3.5" /> Print Pass
                </Button>
                <Link href={`/event/${ticket.eventId}`}>
                  <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
                    <ExternalLink className="h-3.5 w-3.5" /> Event Details
                  </Button>
                </Link>
              </div>

              {(ticket.status === "pending" || ticket.status === "approved") && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancel}
                  disabled={updateStatusMutation.isPending}
                  className="text-destructive hover:bg-destructive/10 text-xs gap-1"
                >
                  <Ban className="h-3.5 w-3.5" /> Cancel RSVP
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
