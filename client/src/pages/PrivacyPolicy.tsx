import { Card, CardContent } from "@/components/ui/card";
import { Shield, Lock, Eye, FileText, CheckCircle2 } from "lucide-react";

export default function PrivacyPolicy() {
  return (
    <div className="container max-w-4xl py-12 px-4 space-y-8">
      <div className="space-y-3 border-b pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-medium bg-muted text-muted-foreground">
          <Shield className="h-3.5 w-3.5 text-primary" />
          <span>Legal &amp; Compliance</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-heading font-bold tracking-tight text-foreground">
          Privacy Policy
        </h1>
        <p className="text-sm text-muted-foreground">
          Effective Date: October 12, 2026 · ITM SLS Baroda University
        </p>
      </div>

      <div className="prose prose-slate dark:prose-invert max-w-none space-y-8 text-foreground/90 leading-relaxed text-sm md:text-base">
        <section className="space-y-3">
          <h2 className="text-xl font-heading font-semibold text-foreground flex items-center gap-2">
            <Eye className="h-5 w-5 text-primary" /> 1. Overview and Scope
          </h2>
          <p>
            ITM SLS Baroda University ("we", "us", or "the University") operates the CampusConnect Event Management and Notification Platform (the "Platform"). This Privacy Policy explains our practices regarding the collection, use, disclosure, and protection of personal data provided by university students, faculty, event organizers, and authorized guests.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-heading font-semibold text-foreground flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" /> 2. Information We Collect
          </h2>
          <p>
            In order to facilitate event discovery, seat reservation, and campus check-ins, we collect and store:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong className="text-foreground">Authentication &amp; Account Data:</strong> Institutional email address, full name, role (Student, Faculty Organizer, or Approver), and hashed password credentials.</li>
            <li><strong className="text-foreground">Event Activity Records:</strong> Registrations, RSVP status, waitlist positions, attendance verification via QR code checkpoints, and post-event survey feedback.</li>
            <li><strong className="text-foreground">System Communications:</strong> Notification records, approval status updates, and session logs necessary for platform integrity and audit compliance.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-heading font-semibold text-foreground flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-primary" /> 3. How We Use Information
          </h2>
          <p>
            All collected information is used solely for university administration and campus safety:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Managing event capacity, seating availability, and waitlist allocations.</li>
            <li>Verifying student eligibility for department-specific academic workshops and symposiums.</li>
            <li>Dispatching timely event schedule reminders and critical campus safety notices.</li>
            <li>Ensuring venue fire codes and room occupancy limits are respected.</li>
          </ul>
          <p className="font-medium text-foreground">
            We never sell, rent, commercialize, or share student data with third-party advertising networks.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-heading font-semibold text-foreground flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" /> 4. Security &amp; Data Storage
          </h2>
          <p>
            All passwords are encrypted with bcrypt prior to storage. Session tokens utilize secure, HttpOnly cookie storage mechanisms to prevent cross-site scripting (XSS) compromise. All administrative endpoints require authenticated role authorization.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-heading font-semibold text-foreground">
            5. User Rights and Data Inquiries
          </h2>
          <p>
            Students and faculty members retain the right to inspect their registration history, request correction of inaccurate profile data, or cancel event registrations at any time through their dashboard.
          </p>
          <p className="text-muted-foreground">
            For institutional data privacy inquiries, contact the Registrar Office at: <span className="font-mono text-foreground">privacy@itmuniversity.ac.in</span>
          </p>
        </section>
      </div>

      <Card className="border bg-muted/30">
        <CardContent className="p-4 text-xs text-muted-foreground">
          CampusConnect Platform adheres to applicable student data protection standards and institutional information governance guidelines.
        </CardContent>
      </Card>
    </div>
  );
}
