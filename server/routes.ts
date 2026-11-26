import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertEventSchema, insertReviewSchema, insertAttendeeSchema, insertNotificationSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

const JWT_SECRET = process.env.JWT_SECRET || "super_secret_jwt_key_123";

// Middleware to check authentication
const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: "Forbidden" });
    (req as any).user = user;
    next();
  });
};

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(cookieParser());

  // ===== AUTH API =====
  app.post("/api/auth/register", async (req, res) => {
    try {
      const schema = insertUserSchema.extend({
        password: z.string().min(6, "Password must be at least 6 characters"),
      });
      
      const validated = schema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(validated.email);
      if (existingUser) {
        return res.status(409).json({ error: "Email already exists" });
      }

      // Security rule: Never trust role directly from frontend
      // Admin accounts can NEVER be created through public self-registration
      const rawRole = (req.body.role || "attendee").toLowerCase().trim();
      if (rawRole === "admin") {
        return res.status(403).json({
          error: "Admin accounts cannot be created through public self-registration. Please contact the system administrator.",
        });
      }

      let activeRole = "attendee";
      let requestedRole: string | null = null;
      let roleStatus = "active";

      // Organizer and Approver accounts require approval from an authorized Admin
      if (rawRole === "organizer" || rawRole === "approver") {
        activeRole = "attendee"; // Defaults safely to attendee until approved by Admin
        requestedRole = rawRole;
        roleStatus = "pending";
      }

      const hashedPassword = await bcrypt.hash(validated.password, 10);
      const user = await storage.createUser({
        name: validated.name,
        email: validated.email,
        password: hashedPassword,
        role: activeRole,
        requestedRole,
        roleStatus,
        avatar: validated.avatar || null,
      });

      // Don't return password
      const { password, ...userWithoutPassword } = user;
      res.status(201).json({
        ...userWithoutPassword,
        notice: requestedRole 
          ? `Account created as Attendee. Your request for ${requestedRole.toUpperCase()} role is pending Administrator approval.` 
          : undefined,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      });

      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ message: "Logged out successfully" });
  });

  app.get("/api/auth/me", authenticateToken, async (req, res) => {
    try {
      const userId = (req as any).user.id;
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ error: "User not found" });
      
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  // ===== USERS API =====
  app.get("/api/users", authenticateToken, async (req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      // Omit passwords
      const safeUsers = allUsers.map(({ password, ...u }) => u);
      res.json(safeUsers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Admin endpoint to approve / change user roles
  app.patch("/api/users/:id/role", authenticateToken, async (req, res) => {
    try {
      const requester = (req as any).user;
      if (requester.role !== "admin") {
        return res.status(403).json({ error: "Only administrators can approve or change user roles." });
      }

      const { role, roleStatus = "active" } = req.body;
      if (!["admin", "organizer", "approver", "attendee"].includes(role)) {
        return res.status(400).json({ error: "Invalid role specified." });
      }

      const targetUser = await storage.getUser(req.params.id);
      if (!targetUser) return res.status(404).json({ error: "User not found" });

      const updated = await storage.updateUserRole(req.params.id, role, roleStatus);
      if (!updated) return res.status(404).json({ error: "User not found" });

      // Notify the user about their role change
      await storage.createNotification({
        userId: targetUser.id,
        message: `Your account role has been updated to "${role.toUpperCase()}" (${roleStatus}).`,
        type: "success",
      });

      const { password, ...userWithoutPassword } = updated;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user role" });
    }
  });

  // User's registered events with ticket and status details
  app.get("/api/users/:id/events", authenticateToken, async (req, res) => {
    try {
      const requester = (req as any).user;
      const targetUserId = req.params.id;

      // Allow users to see their own events, or admins/approvers to inspect
      if (requester.id !== targetUserId && requester.role !== "admin" && requester.role !== "approver") {
        return res.status(403).json({ error: "Unauthorized to view other users' events" });
      }

      const registrations = await storage.getUserRegistrations(targetUserId);
      const registeredEvents = [];

      for (const reg of registrations) {
        const event = await storage.getEvent(reg.eventId);
        if (event) {
          registeredEvents.push({
            ...event,
            registrationId: reg.id,
            registrationStatus: reg.status,
            ticketNumber: reg.ticketNumber,
            registeredAt: reg.createdAt,
            approvedAt: reg.approvedAt,
            rejectionReason: reg.rejectionReason,
          });
        }
      }
      res.json(registeredEvents);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user events" });
    }
  });

  // Dedicated endpoint for logged-in user to fetch their tickets
  app.get("/api/my-tickets", authenticateToken, async (req, res) => {
    try {
      const userId = (req as any).user.id;
      const registrations = await storage.getUserRegistrations(userId);
      const tickets = [];

      for (const reg of registrations) {
        const event = await storage.getEvent(reg.eventId);
        if (event) {
          tickets.push({
            id: reg.id,
            registrationId: reg.id,
            eventId: event.id,
            eventTitle: event.title,
            eventDescription: event.description,
            eventDate: event.date,
            eventLocation: event.location,
            eventLocationCoordinates: event.locationCoordinates,
            eventImage: event.image,
            eventCategory: event.category,
            ticketNumber: reg.ticketNumber,
            status: reg.status,
            createdAt: reg.createdAt,
            approvedAt: reg.approvedAt,
            rejectionReason: reg.rejectionReason,
          });
        }
      }
      res.json(tickets);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tickets" });
    }
  });

  // ===== EVENTS API =====
  app.get("/api/events", async (req, res) => {
    try {
      const status = req.query.status as string;
      if (status) {
        const eventList = await storage.getEventsByStatus(status);
        return res.json(eventList);
      }
      const allEvents = await storage.getAllEvents();
      res.json(allEvents);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    try {
      const event = await storage.getEvent(req.params.id);
      if (!event) return res.status(404).json({ error: "Event not found" });
      
      // Get attendees and reviews
      const eventAttendees = await storage.getEventAttendees(event.id);
      const eventReviews = await storage.getEventReviews(event.id);
      
      const attendeesWithUser = await Promise.all(
        eventAttendees.map(async (a) => {
          const u = await storage.getUser(a.userId);
          return {
            ...a,
            name: u ? u.name : "Anonymous",
            email: u ? u.email : "",
          };
        })
      );

      const reviewsWithUser = await Promise.all(
        eventReviews.map(async (r) => {
          const u = await storage.getUser(r.userId);
          return {
            ...r,
            userName: u ? u.name : "Anonymous",
          };
        })
      );
      
      res.json({
        ...event,
        attendeeList: attendeesWithUser.filter(a => a.status === "registered" || a.status === "approved" || a.status === "checked-in"),
        pendingList: attendeesWithUser.filter(a => a.status === "pending"),
        waitlist: attendeesWithUser.filter(a => a.status === "waitlist"),
        reviews: reviewsWithUser,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch event" });
    }
  });

  app.post("/api/events", authenticateToken, async (req, res) => {
    try {
      const validated = insertEventSchema.parse(req.body);
      const event = await storage.createEvent(validated);
      res.status(201).json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      res.status(500).json({ error: "Failed to create event" });
    }
  });

  app.patch("/api/events/:id/status", authenticateToken, async (req, res) => {
    try {
      const { status } = req.body;
      if (!["approved", "rejected", "cancelled"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      const event = await storage.updateEventStatus(req.params.id, status);
      if (!event) return res.status(404).json({ error: "Event not found" });
      res.json(event);
    } catch (error) {
      res.status(500).json({ error: "Failed to update event status" });
    }
  });

  app.get("/api/events/:id/attendees", authenticateToken, async (req, res) => {
    try {
      const attendeeList = await storage.getEventAttendees(req.params.id);
      res.json(attendeeList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch attendees" });
    }
  });

  // ===== REVIEWS API =====
  app.get("/api/events/:id/reviews", async (req, res) => {
    try {
      const eventReviews = await storage.getEventReviews(req.params.id);
      res.json(eventReviews);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  app.post("/api/events/:id/reviews", authenticateToken, async (req, res) => {
    try {
      const validated = insertReviewSchema.parse({
        ...req.body,
        eventId: req.params.id,
      });
      const review = await storage.createReview(validated);
      res.status(201).json(review);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      res.status(500).json({ error: "Failed to create review" });
    }
  });

  // ===== ATTENDEES & REGISTRATIONS API =====
  app.post("/api/events/:id/register", authenticateToken, async (req, res) => {
    try {
      const userId = (req as any).user.id;
      const eventId = req.params.id;

      const event = await storage.getEvent(eventId);
      if (!event) return res.status(404).json({ error: "Event not found" });

      if (event.status === "cancelled") {
        return res.status(400).json({ error: "This event has been cancelled." });
      }

      // Check if already registered (ignore past cancelled or rejected)
      const existing = await storage.getUserEventRegistration(eventId, userId);
      if (existing && existing.status !== "cancelled" && existing.status !== "rejected") {
        return res.status(400).json({
          error: `You are already registered for this event (Ticket #${existing.ticketNumber}, Status: ${existing.status}).`,
          existingTicket: existing.ticketNumber,
          status: existing.status,
        });
      }

      // Check event capacity against approved and checked-in attendees
      const count = await storage.getAttendeeCount(eventId);
      if (count >= event.capacity) {
        return res.status(400).json({
          error: `Event has reached maximum capacity (${event.capacity} attendees). Registration is currently closed.`,
        });
      }

      // Determine initial status:
      // If event explicitly has requiresApproval === false, auto-approve; otherwise, requires approval (pending)
      const autoConfirm = event.requiresApproval === false;
      const initialStatus = autoConfirm ? "approved" : "pending";

      const attendee = await storage.registerAttendee({
        eventId,
        userId,
        status: initialStatus,
        approvedBy: autoConfirm ? event.organizerId : null,
        approvedAt: autoConfirm ? new Date() : null,
      });

      // Log activity
      await storage.createActivity({
        userId,
        eventId,
        type: autoConfirm ? "registered" : "registration-pending",
        detail: autoConfirm
          ? `confirmed ticket #${attendee.ticketNumber} for ${event.title}`
          : `requested registration (ticket #${attendee.ticketNumber}) for ${event.title}`,
      });

      // Notify the student
      await storage.createNotification({
        userId,
        message: autoConfirm
          ? `Your ticket #${attendee.ticketNumber} for "${event.title}" is confirmed!`
          : `Your registration request for "${event.title}" (Ticket #${attendee.ticketNumber}) has been submitted and is pending organizer approval.`,
        type: autoConfirm ? "success" : "info",
      });

      // Notify the event organizer if approval is pending
      if (!autoConfirm) {
        await storage.createNotification({
          userId: event.organizerId,
          message: `New registration request for "${event.title}" (Ticket #${attendee.ticketNumber}) awaiting your approval.`,
          type: "info",
        });
      }

      res.status(201).json({
        ...attendee,
        eventTitle: event.title,
        message: autoConfirm
          ? "Registration confirmed! Your digital ticket is ready."
          : "Registration request submitted! Awaiting organizer approval.",
      });
    } catch (error) {
      console.error("Failed to register for event:", error);
      res.status(500).json({ error: "Failed to register" });
    }
  });

  // Get all registrations with filtering (Organizers see own events; Admins/Approvers see all)
  app.get("/api/registrations", authenticateToken, async (req, res) => {
    try {
      const requester = (req as any).user;

      // Security: Plain attendees cannot view general registration requests
      if (requester.role === "attendee") {
        return res.status(403).json({
          error: "Access denied. Only organizers and administrators can view event registrations.",
        });
      }

      const eventIdFilter = req.query.eventId as string | undefined;
      const statusFilter = req.query.status as string | undefined;
      const search = ((req.query.search as string) || "").toLowerCase().trim();

      // Organizers can only see registrations for events they organize
      let allowedEventIds: Set<string> | null = null;
      if (requester.role === "organizer") {
        const organizerEvents = await storage.getEventsByOrganizer(requester.id);
        allowedEventIds = new Set(organizerEvents.map(e => e.id));
      }

      const allAttendees = await storage.getAllAttendees();
      const results = [];

      for (const att of allAttendees) {
        // Enforce organizer boundary
        if (allowedEventIds && !allowedEventIds.has(att.eventId)) {
          continue;
        }

        // Apply event filter if specified
        if (eventIdFilter && eventIdFilter !== "all" && att.eventId !== eventIdFilter) {
          continue;
        }

        // Apply status filter if specified
        if (statusFilter && statusFilter !== "all" && att.status !== statusFilter) {
          continue;
        }

        const [event, user] = await Promise.all([
          storage.getEvent(att.eventId),
          storage.getUser(att.userId),
        ]);

        if (!event || !user) continue;

        // Apply search filter (match student name, student email, ticket number, or event title)
        if (search) {
          const matchName = user.name.toLowerCase().includes(search);
          const matchEmail = user.email.toLowerCase().includes(search);
          const matchTicket = (att.ticketNumber || "").toLowerCase().includes(search);
          const matchEvent = event.title.toLowerCase().includes(search);
          if (!matchName && !matchEmail && !matchTicket && !matchEvent) {
            continue;
          }
        }

        results.push({
          id: att.id,
          ticketNumber: att.ticketNumber,
          eventId: att.eventId,
          eventTitle: event.title,
          eventDate: event.date,
          eventLocation: event.location,
          eventCapacity: event.capacity,
          eventAttendees: event.attendees,
          userId: att.userId,
          userName: user.name,
          userEmail: user.email,
          userAvatar: user.avatar,
          status: att.status,
          approvedBy: att.approvedBy,
          approvedAt: att.approvedAt,
          rejectionReason: att.rejectionReason,
          createdAt: att.createdAt,
        });
      }

      res.json(results);
    } catch (error) {
      console.error("Failed to fetch registrations:", error);
      res.status(500).json({ error: "Failed to fetch registrations" });
    }
  });

  // Approve / Reject / Cancel registration
  app.patch("/api/registrations/:id/status", authenticateToken, async (req, res) => {
    try {
      const requester = (req as any).user;
      const { status, rejectionReason } = req.body;

      if (!["approved", "rejected", "cancelled"].includes(status)) {
        return res.status(400).json({ error: "Invalid status. Must be 'approved', 'rejected', or 'cancelled'." });
      }

      const attendee = await storage.getAttendee(req.params.id);
      if (!attendee) {
        return res.status(404).json({ error: "Registration record not found" });
      }

      const event = await storage.getEvent(attendee.eventId);
      if (!event) {
        return res.status(404).json({ error: "Associated event not found" });
      }

      // Authorization checks:
      // 1. Attendee can only cancel their own registration
      if (requester.role === "attendee") {
        if (attendee.userId !== requester.id) {
          return res.status(403).json({ error: "You cannot modify another attendee's registration." });
        }
        if (status !== "cancelled") {
          return res.status(403).json({ error: "Attendees cannot approve or reject registrations." });
        }
      }

      // 2. Organizer can only manage their own events
      if (requester.role === "organizer") {
        if (event.organizerId !== requester.id) {
          return res.status(403).json({ error: "You are only authorized to manage registrations for your own events." });
        }
      }

      // 3. When approving, check capacity
      if (status === "approved" && attendee.status !== "approved" && attendee.status !== "checked-in") {
        const count = await storage.getAttendeeCount(event.id);
        if (count >= event.capacity) {
          return res.status(400).json({
            error: `Cannot approve registration: Event has reached its maximum capacity (${event.capacity} attendees).`,
          });
        }
      }

      const updated = await storage.updateAttendeeStatus(
        attendee.id,
        status,
        requester.id,
        rejectionReason || null
      );

      // Send in-app notification to the student
      if (status === "approved") {
        await storage.createNotification({
          userId: attendee.userId,
          message: `Your registration for "${event.title}" has been APPROVED! Ticket #${attendee.ticketNumber} is now active.`,
          type: "success",
        });
      } else if (status === "rejected") {
        const reason = rejectionReason ? ` Reason: ${rejectionReason}` : "";
        await storage.createNotification({
          userId: attendee.userId,
          message: `Your registration for "${event.title}" (Ticket #${attendee.ticketNumber}) was rejected.${reason}`,
          type: "warning",
        });
      } else if (status === "cancelled") {
        await storage.createNotification({
          userId: attendee.userId,
          message: `Registration for "${event.title}" (Ticket #${attendee.ticketNumber}) has been cancelled.`,
          type: "info",
        });
      }

      // Log activity
      await storage.createActivity({
        userId: requester.id,
        eventId: event.id,
        type: `registration-${status}`,
        detail: `${status} registration #${attendee.ticketNumber} for ${event.title}`,
      });

      res.json(updated);
    } catch (error) {
      console.error("Failed to update registration status:", error);
      res.status(500).json({ error: "Failed to update registration status" });
    }
  });

  app.post("/api/attendees/:id/checkin", authenticateToken, async (req, res) => {
    try {
      const attendee = await storage.checkInAttendee(req.params.id);
      if (!attendee) return res.status(404).json({ error: "Attendee not found" });

      // Log activity
      await storage.createActivity({
        userId: attendee.userId,
        eventId: attendee.eventId,
        type: "checked-in",
        detail: "checked in",
      });

      res.json(attendee);
    } catch (error) {
      res.status(500).json({ error: "Failed to check in" });
    }
  });

  // ===== NOTIFICATIONS API =====
  app.get("/api/notifications/:userId", authenticateToken, async (req, res) => {
    try {
      const notificationList = await storage.getUserNotifications(req.params.userId);
      res.json(notificationList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  app.post("/api/notifications/send-bulk", authenticateToken, async (req, res) => {
    try {
      const { eventId, subject, message } = req.body;
      if (!eventId || !message) {
        return res.status(400).json({ error: "eventId and message are required" });
      }

      // Get all attendees for the event
      const attendeeList = await storage.getEventAttendees(eventId);

      // Create notification for each attendee
      for (const attendee of attendeeList) {
        await storage.createNotification({
          userId: attendee.userId,
          message,
          type: "info",
        });
      }

      res.json({ sent: attendeeList.length });
    } catch (error) {
      res.status(500).json({ error: "Failed to send notifications" });
    }
  });

  // ===== ACTIVITY FEED API =====
  app.get("/api/activities", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const recentActivities = await storage.getRecentActivities(limit);
      
      const activitiesWithUser = await Promise.all(
        recentActivities.map(async (act) => {
          const user = await storage.getUser(act.userId);
          return {
            ...act,
            userName: user ? user.name : "Anonymous",
          };
        })
      );
      
      res.json(activitiesWithUser);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  // ===== ANALYTICS API =====
  app.get("/api/analytics/events", authenticateToken, async (req, res) => {
    try {
      const allEvents = await storage.getAllEvents();
      res.json({
        total: allEvents.length,
        approved: allEvents.filter(e => e.status === "approved").length,
        pending: allEvents.filter(e => e.status === "pending").length,
        totalAttendees: allEvents.reduce((sum, e) => sum + e.attendees, 0),
        avgRating: allEvents.reduce((sum, e) => sum + e.avgRating, 0) / allEvents.length,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
